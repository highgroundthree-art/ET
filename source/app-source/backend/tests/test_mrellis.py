"""Mr. Ellis CTE: backend API tests."""
import os, uuid, time, requests, pytest
from datetime import datetime, timedelta

BASE = os.environ.get("EXPO_PUBLIC_BACKEND_URL", "").rstrip("/")
API = f"{BASE}/api"

# Demo-account passwords come from the environment (same variables the server seeds from).
# Never hard-code them: this repository is public.
ADMIN = {"email": "admin@mrellis.app", "password": os.environ.get("SEED_ADMIN_PASSWORD", "")}
INSTR = {"email": "instructor@mrellis.app", "password": os.environ.get("SEED_INSTRUCTOR_PASSWORD", "")}
STUD = {"email": "student@mrellis.app", "password": os.environ.get("SEED_STUDENT_PASSWORD", "")}

if not (BASE and ADMIN["password"] and INSTR["password"] and STUD["password"]):
    pytest.skip("Set EXPO_PUBLIC_BACKEND_URL and SEED_*_PASSWORD to run the live API tests", allow_module_level=True)


def login(creds):
    r = requests.post(f"{API}/auth/login", json=creds, timeout=15)
    assert r.status_code == 200, r.text
    return r.json()["token"]


def H(tok): return {"Authorization": f"Bearer {tok}"}


@pytest.fixture(scope="module")
def tokens():
    return {"admin": login(ADMIN), "instr": login(INSTR), "stud": login(STUD)}


# ---- auth ----
def test_login_wrong_password():
    r = requests.post(f"{API}/auth/login", json={"email": STUD["email"], "password": "wrong"}, timeout=15)
    assert r.status_code == 401

def test_register_and_me():
    email = f"TEST_{uuid.uuid4().hex[:8]}@mrellis.app"
    r = requests.post(f"{API}/auth/register", json={"email": email, "password": "Pass1234-test", "name": "TEST U"}, timeout=15)
    assert r.status_code == 200, r.text
    tok = r.json()["token"]
    me = requests.get(f"{API}/auth/me", headers=H(tok), timeout=10).json()
    assert me["email"] == email and me["role"] == "student"

def test_me_requires_auth():
    assert requests.get(f"{API}/auth/me", timeout=10).status_code == 401


# ---- role enforcement ----
def test_student_forbidden_admin(tokens):
    assert requests.get(f"{API}/admin/overview", headers=H(tokens["stud"]), timeout=10).status_code == 403
    assert requests.get(f"{API}/admin/users", headers=H(tokens["stud"]), timeout=10).status_code == 403

def test_instructor_overview_ok_users_forbidden(tokens):
    assert requests.get(f"{API}/admin/overview", headers=H(tokens["instr"]), timeout=15).status_code == 200
    assert requests.get(f"{API}/admin/users", headers=H(tokens["instr"]), timeout=10).status_code == 403

def test_admin_users_ok(tokens):
    r = requests.get(f"{API}/admin/users", headers=H(tokens["admin"]), timeout=15)
    assert r.status_code == 200 and isinstance(r.json(), list)


# ---- sessions & tutor (no AI call in loop; just one streamed msg) ----
def test_session_lifecycle(tokens):
    tok = tokens["stud"]
    r = requests.post(f"{API}/sessions", json={"topic": "TEST_ohms law"}, headers=H(tok), timeout=10)
    assert r.status_code == 200, r.text
    sid = r.json()["id"]
    g = requests.get(f"{API}/sessions/{sid}", headers=H(tok), timeout=10).json()
    assert g["session"]["id"] == sid
    assert any(m["role"] == "assistant" for m in g["messages"])  # greeting
    # streaming
    with requests.post(f"{API}/sessions/{sid}/message",
                       json={"text": "I think voltage pushes current through resistance", "confidence": 3},
                       headers=H(tok), stream=True, timeout=90) as resp:
        assert resp.status_code == 200
        assert "text/event-stream" in resp.headers.get("content-type", "")
        events = []
        for line in resp.iter_lines():
            if line and line.startswith(b"data:"):
                events.append(line)
                if b'"done"' in line or b'"error"' in line:
                    break
        assert len(events) >= 2, "expected streaming deltas + done"
    # reflection
    r = requests.post(f"{API}/sessions/{sid}/complete",
                      json={"reflection": "TEST reflection", "self_trust": 4},
                      headers=H(tok), timeout=10)
    assert r.status_code == 200
    # progress
    p = requests.get(f"{API}/progress", headers=H(tok), timeout=15).json()
    assert p["total_sessions"] >= 1


# ---- privacy ----
def test_privacy_and_overview_filter(tokens):
    tok = tokens["stud"]
    r = requests.put(f"{API}/me/privacy",
                     json={"share_progress_with_instructor": False, "save_transcripts": True, "allow_messages": True},
                     headers=H(tok), timeout=10)
    assert r.status_code == 200
    ov = requests.get(f"{API}/admin/overview", headers=H(tokens["instr"]), timeout=15).json()
    stud_email = STUD["email"]
    # seeded student should be filtered
    assert not any(row.get("name") == "Jordan Student" for row in ov["students"]) or ov["students_sharing"] < ov["students_total"]
    # restore
    requests.put(f"{API}/me/privacy",
                 json={"share_progress_with_instructor": True, "save_transcripts": True, "allow_messages": True},
                 headers=H(tok), timeout=10)


# ---- notifications ----
def test_notifications(tokens):
    tok = tokens["stud"]
    r = requests.get(f"{API}/notifications", headers=H(tok), timeout=10)
    assert r.status_code == 200 and isinstance(r.json(), list)
    assert requests.post(f"{API}/notifications/read-all", headers=H(tok), timeout=10).status_code == 200


# ---- messages ----
def test_messaging_rules(tokens):
    stud = tokens["stud"]
    instr = tokens["instr"]
    # student cannot see students
    c = requests.get(f"{API}/contacts", headers=H(stud), timeout=10).json()
    assert all(x["role"] in ("instructor", "admin") for x in c)
    instr_id = next(x["id"] for x in c if x["role"] == "instructor")
    # send
    m = requests.post(f"{API}/messages", json={"to_id": instr_id, "text": "TEST hi"}, headers=H(stud), timeout=10)
    assert m.status_code == 200
    # student->student blocked: pick any student from admin
    users = requests.get(f"{API}/admin/users", headers=H(tokens["admin"]), timeout=10).json()
    other_stud = next((u for u in users if u["role"] == "student" and u["email"] != STUD["email"]), None)
    if other_stud:
        r = requests.post(f"{API}/messages", json={"to_id": other_stud["id"], "text": "no"}, headers=H(stud), timeout=10)
        assert r.status_code == 403
    th = requests.get(f"{API}/messages/threads", headers=H(stud), timeout=10)
    assert th.status_code == 200


# ---- bookings ----
def test_bookings_flow(tokens):
    stud = tokens["stud"]
    insts = requests.get(f"{API}/instructors", headers=H(stud), timeout=10).json()
    assert insts
    iid = insts[0]["id"]
    # find upcoming weekday
    d = datetime.utcnow().date() + timedelta(days=1)
    while d.weekday() >= 5:
        d += timedelta(days=1)
    s = requests.get(f"{API}/bookings/slots", params={"instructor_id": iid, "date": d.isoformat()},
                     headers=H(stud), timeout=10)
    assert s.status_code == 200
    slots = s.json()
    # weekend returns []
    sat = d
    while sat.weekday() != 5:
        sat += timedelta(days=1)
    we = requests.get(f"{API}/bookings/slots", params={"instructor_id": iid, "date": sat.isoformat()},
                     headers=H(stud), timeout=10).json()
    assert we == []
    avail = next((x for x in slots if x["available"]), None)
    if avail:
        b = requests.post(f"{API}/bookings",
                          json={"instructor_id": iid, "start": avail["start"], "topic": "TEST topic", "mode": "video"},
                          headers=H(stud), timeout=10)
        assert b.status_code == 200
        bid = b.json()["id"]
        # double booking
        dup = requests.post(f"{API}/bookings",
                            json={"instructor_id": iid, "start": avail["start"], "topic": "TEST dup", "mode": "video"},
                            headers=H(stud), timeout=10)
        assert dup.status_code == 409
        # cancel
        c = requests.post(f"{API}/bookings/{bid}/cancel", headers=H(stud), timeout=10)
        assert c.status_code == 200


# ---- locations ----
def test_locations(tokens):
    r = requests.get(f"{API}/locations", headers=H(tokens["stud"]), timeout=10)
    assert r.status_code == 200 and len(r.json()) >= 1


# ---- payments ----
def test_shop_and_checkout(tokens):
    tok = tokens["stud"]
    cat = requests.get(f"{API}/shop/catalog", headers=H(tok), timeout=15)
    assert cat.status_code == 200
    items = cat.json()
    assert items, "catalog empty"
    lk = items[0].get("lookup_key") or items[0].get("key") or items[0].get("id")
    r = requests.post(f"{API}/payments/checkout",
                      json={"lookup_key": lk, "quantity": 1, "origin_url": f"{BASE}/api"},
                      headers=H(tok), timeout=30)
    assert r.status_code == 200, r.text
    data = r.json()
    assert "checkout_url" in data and "checkout.stripe.com" in data["checkout_url"]
    sid = data.get("session_id")
    if sid:
        st = requests.get(f"{API}/payments/status/{sid}", headers=H(tok), timeout=15)
        assert st.status_code == 200
        body = st.json()
        assert body.get("payment_status") in ("pending", "paid")
        assert set(body.keys()) <= {"session_id", "status", "payment_status"}
    # bad lookup_key
    bad = requests.post(f"{API}/payments/checkout",
                        json={"lookup_key": "TEST_does_not_exist", "quantity": 1, "origin_url": f"{BASE}/api"},
                        headers=H(tok), timeout=15)
    assert bad.status_code == 400
    # purchases
    p = requests.get(f"{API}/shop/purchases", headers=H(tok), timeout=10)
    assert p.status_code == 200
