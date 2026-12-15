import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/src/auth";
import { Button, Field, Loading, space, useStyles } from "@/src/ui";

// No sign-up for students: opening the app starts an anonymous session on this device.
// A class code box appears only if the server asks for one.
export default function JoinScreen() {
  const s = useStyles();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { join } = useAuth();
  const [needCode, setNeedCode] = useState(false);
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(true);

  const start = async (c?: string) => {
    setErr(""); setBusy(true);
    try { await join(c); router.replace("/(tabs)"); }
    catch (e: any) {
      const codeProblem = /class code/i.test(e.message);
      if (codeProblem) setNeedCode(true);
      setErr(c || !codeProblem ? e.message : "");
      setBusy(false);
    }
  };
  useEffect(() => { start(); }, []);

  if (busy && !needCode && !err) return <View style={s.screen}><Loading /></View>;
  return (
    <View style={[s.screen, { padding: space.xl, paddingTop: insets.top + space.xxxl, gap: space.lg }]}>
      <Text style={s.overline}>Mr. Ellis, CTE</Text>
      <Text style={[s.h2, { fontSize: 30 }]} testID="join-title">Pull up a stool.</Text>
      <Text style={s.muted}>No account needed. Please don't type your name or any personal information in the chat.</Text>
      {needCode && <Field testID="join-code-input" label="Class code" value={code} onChangeText={setCode} autoCapitalize="characters" placeholder="From your instructor" onSubmitEditing={() => start(code)} />}
      {err ? <Text testID="join-error" style={s.error}>{err}</Text> : null}
      <Button testID="join-button" title="Start" onPress={() => start(needCode ? code : undefined)} loading={busy} />
      <Button testID="join-staff-link" variant="ghost" title="Instructor sign in" onPress={() => router.replace("/login")} />
    </View>
  );
}
