import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Platform, ScrollView, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BACKEND, api, authHeaders } from "@/src/api";
import { useTheme } from "@/src/theme";
import { Button, Card, Header, space, useStyles } from "@/src/ui";

export default function Shop() {
  const s = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [catalog, setCatalog] = useState<any[]>([]);
  const [purchases, setPurchases] = useState<any[]>([]);
  const [busy, setBusy] = useState("");
  const [state, setState] = useState("");
  const session = useRef<string | null>(null);

  const load = async () => { const [c, p] = await Promise.all([api("/shop/catalog"), api("/shop/purchases")]); setCatalog(c); setPurchases(p); };
  useFocusEffect(useCallback(() => { load().catch(() => {}); }, []));

  const check = async () => {
    if (!session.current) return;
    setState("checking");
    for (let i = 0; i < 5; i++) {
      try {
        const st = await (await fetch(`${BACKEND}/api/payments/status/${session.current}`)).json();
        if (st.payment_status === "paid" || ["failed", "expired"].includes(st.payment_status)) {
          session.current = null; setState(st.payment_status); load(); return;
        }
      } catch {}
      await new Promise((r) => setTimeout(r, 2000));
    }
    setState("pending");
  };
  useEffect(() => { const sub = AppState.addEventListener("change", (a) => a === "active" && check()); return () => sub.remove(); }, []);

  const buy = async (lookup: string) => {
    setBusy(lookup); setState("");
    try {
      const res = await fetch(`${BACKEND}/api/payments/checkout`, {
        method: "POST", headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ lookup_key: lookup, quantity: 1, origin_url: `${BACKEND}/api` }),
      });
      if (!res.ok) { setState("failed"); return; }
      const { checkout_url, session_id } = await res.json();
      session.current = session_id;
      if (Platform.OS === "web") { window.open(checkout_url, "_blank"); setState("pending"); }
      else { await WebBrowser.openBrowserAsync(checkout_url); await check(); }
    } finally { setBusy(""); }
  };

  const msg: Record<string, string> = { checking: "Checking your payment…", paid: "Payment complete. Thank you!", pending: "Payment still processing.", failed: "Payment didn't go through.", expired: "Checkout expired." };

  return (
    <View style={s.screen}>
      <Header title="Shop & plans" subtitle="Secure checkout by Stripe (test mode)" back />
      <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg, paddingBottom: insets.bottom + space.xl }}>
        <Text style={s.muted}>The core tutor stays free during the pilot. Plans below support future features and extra instructor time.</Text>
        {state ? (
          <Card testID="payment-status" style={{ gap: space.sm, borderColor: state === "paid" ? colors.success : colors.borderStrong }}>
            <Text style={[s.h3, state === "paid" && { color: colors.success }]}>{msg[state]}</Text>
            {state === "pending" && <Button testID="payment-check-button" variant="secondary" title="Check payment" onPress={check} />}
          </Card>
        ) : null}
        {catalog.map((p) => (
          <Card key={p.id} testID={`plan-${p.id}`} style={{ gap: space.sm }}>
            <Text style={s.overline}>{p.interval ? "Subscription" : "One-time"}</Text>
            <Text style={s.h2}>{p.name}</Text>
            <Text style={s.muted}>{p.description}</Text>
            <Text style={[s.h2, { color: colors.brandPrimary }]}>${(p.amount / 100).toFixed(2)}<Text style={s.muted}>{p.interval ? ` / ${p.interval}` : ""}</Text></Text>
            <Button testID={`buy-${p.id}`} title={p.interval ? "Subscribe" : "Buy"} loading={busy === p.lookup_key} onPress={() => buy(p.lookup_key)} />
          </Card>
        ))}
        <Text style={s.h3}>Your purchases</Text>
        {purchases.length ? purchases.map((p) => (
          <Card key={p.session_id} testID={`purchase-${p.session_id}`}>
            <Text style={s.h3}>{p.product_name}</Text>
            <Text style={s.muted}>${(p.amount_cents / 100).toFixed(2)} · {p.subscription_status ?? p.payment_status}</Text>
          </Card>
        )) : <Text style={s.muted} testID="purchases-empty">Nothing yet.</Text>}
      </ScrollView>
    </View>
  );
}
