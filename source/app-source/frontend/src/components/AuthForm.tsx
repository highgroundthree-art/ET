import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useAuth } from "@/src/auth";
import { Button, Field, space, useStyles } from "@/src/ui";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const s = useStyles();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { login } = useAuth();
  const [name, setName] = useState("");
  const [program, setProgram] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const isReg = false; // students no longer register; this form is for instructors only

  const submit = async () => {
    setErr("");
    if (!email || !password || (isReg && !name)) return setErr("Please fill in every field.");
    setBusy(true);
    try {
      await login(email.trim(), password);
      router.replace("/(tabs)");
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };

  return (
    <View style={s.screen}>
      <KeyboardAwareScrollView bottomOffset={24} keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: space.xl, paddingTop: insets.top + space.xxxl, paddingBottom: insets.bottom + space.xl, gap: space.lg }}>
        <Text style={s.overline}>Mr. Ellis, CTE</Text>
        <Text style={[s.h2, { fontSize: 30 }]} testID="auth-title">Instructor sign in</Text>
        <Text style={s.muted}>Students do not need to sign in. They just open the link.</Text>
        {isReg && <Field testID="register-name-input" label="Name" value={name} onChangeText={setName} placeholder="First and last name" />}
        {isReg && <Field testID="register-program-input" label="Program (optional)" value={program} onChangeText={setProgram} placeholder="e.g. Eastside Pre-Apprenticeship" />}
        <Field testID="auth-email-input" label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" placeholder="you@example.com" />
        <Field testID="auth-password-input" label="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder={isReg ? "At least 6 characters" : "Your password"} onSubmitEditing={submit} />
        {err ? <Text testID="auth-error" style={s.error}>{err}</Text> : null}
        <Button testID="auth-submit-button" title={isReg ? "Create account" : "Sign in"} onPress={submit} loading={busy} />
        <Button testID="auth-switch-button" variant="ghost" title="I'm a student"
          onPress={() => router.replace("/register")} />
      </KeyboardAwareScrollView>
    </View>
  );
}
export { ScrollView };
