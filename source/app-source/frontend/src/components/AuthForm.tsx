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
  const { login, register } = useAuth();
  const [name, setName] = useState("");
  const [program, setProgram] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const isReg = mode === "register";

  const submit = async () => {
    setErr("");
    if (!email || !password || (isReg && !name)) return setErr("Please fill in every field.");
    setBusy(true);
    try {
      if (isReg) await register(name.trim(), email.trim(), password, program.trim() || undefined);
      else await login(email.trim(), password);
      router.replace("/(tabs)");
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };

  return (
    <View style={s.screen}>
      <KeyboardAwareScrollView bottomOffset={24} keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: space.xl, paddingTop: insets.top + space.xxxl, paddingBottom: insets.bottom + space.xl, gap: space.lg }}>
        <Text style={s.overline}>Mr. Ellis, CTE</Text>
        <Text style={[s.h2, { fontSize: 30 }]} testID="auth-title">{isReg ? "Make yourself a bench." : "Welcome back to the shop."}</Text>
        <Text style={s.muted}>{isReg ? "Student accounts are free. Instructors are added by your program admin." : "Sign in to pick up where your reasoning left off."}</Text>
        {isReg && <Field testID="register-name-input" label="Name" value={name} onChangeText={setName} placeholder="First and last name" />}
        {isReg && <Field testID="register-program-input" label="Program (optional)" value={program} onChangeText={setProgram} placeholder="e.g. Eastside Pre-Apprenticeship" />}
        <Field testID="auth-email-input" label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" placeholder="you@example.com" />
        <Field testID="auth-password-input" label="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder={isReg ? "At least 6 characters" : "Your password"} onSubmitEditing={submit} />
        {err ? <Text testID="auth-error" style={s.error}>{err}</Text> : null}
        <Button testID="auth-submit-button" title={isReg ? "Create account" : "Sign in"} onPress={submit} loading={busy} />
        <Button testID="auth-switch-button" variant="ghost" title={isReg ? "I already have an account" : "New here? Create a student account"}
          onPress={() => router.replace(isReg ? "/login" : "/register")} />
      </KeyboardAwareScrollView>
    </View>
  );
}
export { ScrollView };
