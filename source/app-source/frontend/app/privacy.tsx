import { useState } from "react";
import { ScrollView, Switch, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api } from "@/src/api";
import { useAuth } from "@/src/auth";
import { useTheme } from "@/src/theme";
import { Button, Card, Header, Sheet, space, useStyles } from "@/src/ui";

const ROWS = [
  { key: "share_progress_with_instructor", title: "Share progress with instructors", body: "Aggregated numbers only (sessions, steps, confidence). Never your transcripts." },
  { key: "save_transcripts", title: "Save session transcripts", body: "When off, chat text is erased when you wrap up a session. Ratings and reflection stay." },
  { key: "allow_messages", title: "Allow instructor messages", body: "Turn off to stop new messages from instructors." },
] as const;

export default function Privacy() {
  const s = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { user, refresh } = useAuth();
  const [p, setP] = useState(user!.privacy);
  const [confirm, setConfirm] = useState(false);
  const [note, setNote] = useState("");

  const toggle = async (k: keyof typeof p, v: boolean) => {
    const next = { ...p, [k]: v };
    setP(next);
    try { await api("/me/privacy", { method: "PUT", body: next }); refresh(); setNote("Saved."); } catch (e: any) { setNote(e.message); setP(p); }
  };
  const erase = async () => {
    const r = await api("/me/sessions", { method: "DELETE" });
    setConfirm(false); setNote(`Erased ${r.deleted_sessions} sessions and their ratings.`);
  };

  return (
    <View style={s.screen}>
      <Header title="Privacy controls" back />
      <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.md, paddingBottom: insets.bottom + space.xl }}>
        <Text style={s.muted}>Mr. Ellis only collects text you type. No photos, video or audio are used. Your data is never sold.</Text>
        {ROWS.map((r) => (
          <Card key={r.key}>
            <View style={s.row}>
              <View style={{ flex: 1, gap: 2 }}><Text style={s.h3}>{r.title}</Text><Text style={s.muted}>{r.body}</Text></View>
              <Switch testID={`privacy-toggle-${r.key}`} value={p[r.key]} onValueChange={(v) => toggle(r.key, v)}
                trackColor={{ true: colors.brandPrimary, false: colors.borderStrong }} thumbColor={colors.surfaceSecondary} />
            </View>
          </Card>
        ))}
        {note ? <Text testID="privacy-note" style={s.muted}>{note}</Text> : null}
        <Button testID="erase-sessions-button" variant="danger" icon="trash-outline" title="Erase my tutoring history" onPress={() => setConfirm(true)} />
      </ScrollView>
      <Sheet visible={confirm} onClose={() => setConfirm(false)} testID="erase-confirm-sheet">
        <Text style={s.h2}>Erase everything?</Text>
        <Text style={s.muted}>All sessions, transcripts, confidence ratings and reflections will be permanently deleted. This can't be undone.</Text>
        <Button testID="erase-confirm-button" variant="danger" title="Yes, erase" onPress={erase} />
        <Button testID="erase-cancel-button" variant="secondary" title="Keep my history" onPress={() => setConfirm(false)} />
      </Sheet>
    </View>
  );
}
