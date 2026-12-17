import json
import logging
import os
from datetime import datetime, timezone
from urllib.parse import urlparse

import stripe
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, Field
from starlette.concurrency import run_in_threadpool

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api")
db = None  # injected by server.py
current_user = None  # injected by server.py
notify = None  # injected by server.py

TAX_MODE = "full"
PAID = ("paid", "no_payment_required")
OPEN = ["pending", "failed", "expired"]
CATALOG = [
    {"emergent_product_id": "apprentice_plus", "name": "Apprentice Plus", "tax_code": "txcd_10103001",
     "description": "Unlimited tutoring sessions, full confidence reports and priority instructor booking.",
     "prices": [{"lookup_key": "apprentice_plus_monthly", "amount": 900, "currency": "usd", "interval": "month"}]},
    {"emergent_product_id": "journey_pro", "name": "Journey Pro", "tax_code": "txcd_10103001",
     "description": "Everything in Plus, plus two monthly 1:1 instructor support blocks.",
     "prices": [{"lookup_key": "journey_pro_monthly", "amount": 1900, "currency": "usd", "interval": "month"}]},
    {"emergent_product_id": "support_block", "name": "Instructor Support Block", "tax_code": "txcd_10000000",
     "description": "One extra 1-hour instructor support session (one-time).",
     "prices": [{"lookup_key": "support_block_once", "amount": 2500, "currency": "usd"}]},
]
CATALOG_IDS = {e["emergent_product_id"] for e in CATALOG}


def stripe_ready() -> None:
    key = os.environ.get("STRIPE_SECRET_KEY")
    if not key:
        raise HTTPException(503, "Payments are not configured yet")
    stripe.api_key = key


def now():
    return datetime.now(timezone.utc)


def sync_catalog() -> None:
    products = {p.to_dict().get("metadata", {}).get("emergent_product_id"): p
                for p in stripe.Product.list(active=True).auto_paging_iter()}
    for entry in CATALOG:
        product = products.get(entry["emergent_product_id"]) or stripe.Product.create(
            name=entry["name"], tax_code=entry["tax_code"],
            metadata={"managed_by": "emergent", "emergent_product_id": entry["emergent_product_id"]})
        for p in entry["prices"]:
            found = stripe.Price.list(lookup_keys=[p["lookup_key"]], active=True, limit=1).data
            if found and found[0].product != product.id:
                logger.error("lookup_key %s held by another product", p["lookup_key"])
                continue
            if found and (found[0].unit_amount != p["amount"] or found[0].currency != p["currency"]):
                stripe.Price.modify(found[0].id, active=False)
                found = []
            if not found:
                kw = dict(product=product.id, unit_amount=p["amount"], currency=p["currency"],
                          lookup_key=p["lookup_key"], transfer_lookup_key=True)
                if p.get("interval"):
                    kw["recurring"] = {"interval": p["interval"]}
                stripe.Price.create(**kw)


async def sync_catalog_on_startup():
    if os.environ.get("STRIPE_MODE") == "live" or not os.environ.get("STRIPE_SECRET_KEY"):
        return
    stripe_ready()
    try:
        await run_in_threadpool(sync_catalog)
    except stripe.StripeError as e:
        logger.error("Stripe catalog sync failed: %s", e)


def create_session(kwargs: dict):
    if TAX_MODE == "full":
        try:
            return stripe.checkout.Session.create(**kwargs, managed_payments={"enabled": True})
        except stripe.InvalidRequestError as e:
            if "managed payments" not in str(e).lower() and "ineligible" not in str(e).lower():
                raise
    if TAX_MODE != "diy":
        if stripe.tax.Settings.retrieve().status == "active":
            return stripe.checkout.Session.create(**kwargs, automatic_tax={"enabled": True},
                                                  billing_address_collection="required")
        logger.warning("Stripe Tax is not set up; no tax charged")
    return stripe.checkout.Session.create(**kwargs)


class CheckoutRequest(BaseModel):
    lookup_key: str
    quantity: int = Field(1, ge=1, le=100)
    origin_url: str


async def mark_paid(s: dict) -> None:
    res = await db.payment_transactions.update_one(
        {"session_id": s["id"], "payment_status": {"$in": OPEN}},
        {"$set": {"status": "completed", "payment_status": "paid", "stripe_customer_id": s.get("customer"),
                  "stripe_subscription_id": s.get("subscription"),
                  "subscription_status": "active" if s.get("subscription") else None,
                  "stripe_payment_intent_id": s.get("payment_intent"), "updated_at": now()}})
    if res.modified_count:
        rec = await db.payment_transactions.find_one({"session_id": s["id"]}, {"_id": 0})
        await notify(rec["user_id"], "Payment received", f"Thanks! {rec.get('product_name', 'Your purchase')} is active.", "payment")


def register_routes():
    @router.get("/shop/catalog")
    async def catalog():
        return [{"id": e["emergent_product_id"], "name": e["name"], "description": e["description"],
                 **{k: e["prices"][0][k] for k in ("lookup_key", "amount", "currency")},
                 "interval": e["prices"][0].get("interval")} for e in CATALOG]

    @router.get("/shop/purchases")
    async def purchases(user=Depends(current_user)):
        return await db.payment_transactions.find({"user_id": user["id"], "payment_status": "paid"},
                                                  {"_id": 0}).sort("created_at", -1).to_list(100)

    @router.post("/payments/checkout")
    async def checkout(req: CheckoutRequest, request: Request, user=Depends(current_user)):
        if urlparse(req.origin_url).hostname != request.url.hostname:
            raise HTTPException(400, "Invalid origin_url")
        stripe_ready()
        prices = (await run_in_threadpool(stripe.Price.list, lookup_keys=[req.lookup_key], active=True, limit=1,
                                          expand=["data.product"])).data
        if not prices or prices[0].product.metadata.get("emergent_product_id") not in CATALOG_IDS:
            raise HTTPException(400, "Unknown product")
        price = prices[0]
        session = await run_in_threadpool(create_session, dict(
            line_items=[{"price": price.id, "quantity": req.quantity}],
            mode="subscription" if price.recurring else "payment",
            success_url=f"{req.origin_url}/payment/success?session_id={{CHECKOUT_SESSION_ID}}",
            cancel_url=f"{req.origin_url}/payment/cancel",
            metadata={"user_id": user["id"], "lookup_key": req.lookup_key}))
        await db.payment_transactions.insert_one({
            "session_id": session.id, "user_id": user["id"], "lookup_key": req.lookup_key,
            "product_name": price.product.name,
            "amount_cents": (price.unit_amount or 0) * req.quantity, "currency": price.currency,
            "status": "initiated", "payment_status": "pending", "created_at": now(), "updated_at": now()})
        return {"checkout_url": session.url, "session_id": session.id}

    @router.get("/payments/status/{session_id}")
    async def payment_status(session_id: str):
        record = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
        if not record:
            raise HTTPException(404, "Payment not found")
        if record["payment_status"] in OPEN:
            stripe_ready()
            try:
                s = await run_in_threadpool(stripe.checkout.Session.retrieve, session_id)
                if s.payment_status in PAID:
                    await mark_paid(s.to_dict())
                    record = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
            except stripe.StripeError:
                pass
        return {k: record[k] for k in ("session_id", "status", "payment_status")}

    @router.get("/payment/success", response_class=HTMLResponse)
    @router.get("/payment/cancel", response_class=HTMLResponse)
    async def payment_return():
        return "<html><body style='font-family:sans-serif;text-align:center;padding:48px'>" \
               "<p>You can close this window and return to Mr. Ellis, CTE.</p></body></html>"

    @router.post("/stripe/webhook")
    async def stripe_webhook(request: Request):
        stripe_ready()
        payload, secret = await request.body(), os.environ.get("STRIPE_WEBHOOK_SECRET")
        try:
            if secret:
                event = stripe.Webhook.construct_event(payload, request.headers.get("stripe-signature", ""), secret)
            else:
                event = await run_in_threadpool(stripe.Event.retrieve, json.loads(payload)["id"])
        except (ValueError, KeyError, TypeError, stripe.SignatureVerificationError, stripe.InvalidRequestError):
            raise HTTPException(400, "Invalid event")
        event = event.to_dict()
        obj, t = event["data"]["object"], event["type"]
        if t in ("checkout.session.completed", "checkout.session.async_payment_succeeded"):
            if obj.get("payment_status") in PAID:
                await mark_paid(obj)
        elif t in ("checkout.session.async_payment_failed", "checkout.session.expired"):
            state = "failed" if t.endswith("failed") else "expired"
            await db.payment_transactions.update_one(
                {"session_id": obj["id"], "payment_status": {"$ne": "paid"}},
                {"$set": {"status": state, "payment_status": state, "updated_at": now()}})
        elif t in ("customer.subscription.updated", "customer.subscription.deleted"):
            await db.payment_transactions.update_many(
                {"stripe_subscription_id": obj["id"]}, {"$set": {"subscription_status": obj["status"], "updated_at": now()}})
        elif t == "charge.refunded":
            state = "refunded" if obj.get("refunded") else "partially_refunded"
            await db.payment_transactions.update_one(
                {"stripe_payment_intent_id": obj.get("payment_intent")},
                {"$set": {"status": state, "payment_status": state, "updated_at": now()}})
        return {"received": True}
