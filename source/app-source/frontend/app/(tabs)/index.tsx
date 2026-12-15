import { useCallback, useState } from "react";
import { FlatList, RefreshControl, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import { api } from "@/src/api";
import { useAuth } from "@/src/auth";
import { usesNativeTabs } from "@/src/navigation";
import { useTheme } from "@/src/theme";
import { Button, Card, Empty, Field, Ionicons, Sheet, font, space, useStyles } from "@/src/ui";

const STARTERS = ["Why does a longer wire drop more voltage?", "Series vs. parallel loads", "Sizing a breaker", "What grounding actually does", "Battle of Midway"];

export default function TutorHome() {
  const s = useStyles();
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [sessions, setSessions] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [open, setOpen] = useState(false);
  const [topic, setTopic] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const bottomChrome = usesNativeTabs ? insets.bottom : 0;

  const load = async () => { try { setSessions(await api("/sessions")); } catch {} };
  useFocusEffect(useCallback(() => { load(); }, []));

  const start = async (t: string) => {
    if (!t.trim()) return setErr("Give the topic a few words.");
    setBusy(true); setErr("");
    try {
      const sess = await api("/sessions", { body: { topic: t } });
      setOpen(false); setTopic("");
      router.push(`/session/${sess.id}`);
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };

  return (
    <View style={s.screen}>
      <FlatList
        data={sessions}
        keyExtractor={(i) => i.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} tintColor={colors.brandPrimary} />}
        contentContainerStyle={{ padding: space.lg, paddingTop: insets.top + space.lg, paddingBottom: bottomChrome + space.xl, gap: space.md }}
        ListHeaderComponent={
          <View style={{ gap: space.lg, marginBottom: space.sm }}>
            <Text style={s.overline}>Mr. Ellis, CTE</Text>
            <Text testID="tutor-greeting" style={[s.h2, { fontSize: 28, lineHeight: 34 }]}>Morning, {user?.name?.split(" ")[0]}.{"\n"}What's puzzling you?</Text>
            <Card style={{ backgroundColor: colors.surfaceInverse, borderColor: colors.surfaceInverse, gap: space.md }}>
              <Text style={{ color: colors.onSurfaceInverse, fontSize: font.lg, lineHeight: 24 }}>
                I won't hand you answers. I'll hand you better questions, one at a time, until the answer is yours.
              </Text>
              <Button testID="start-session-button" title="Start a session" icon="add" onPress={() => setOpen(true)} />
            </Card>
            <Text style={s.h3}>Session history</Text>
          </View>
        }
        ListEmptyComponent={<Empty testID="sessions-empty" icon="construct-outline" title="Your bench is clear" body="Start a session and it will show up here." />}
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInDown.delay(index * 40)}>
            <Card testID={`session-item-${item.id}`} onPress={() => router.push(`/session/${item.id}`)}>
              <View style={s.row}>
                <View style={{ flex: 1, gap: space.xs }}>
                  <Text style={s.h3} numberOfLines={1}>{item.topic}</Text>
                  <Text style={s.muted}>{item.steps} steps · {new Date(item.updated_at).toLocaleDateString()}</Text>
                </View>
                <View style={[s.pill, item.status === "completed" && { backgroundColor: colors.surfaceTertiary }]}>
                  <Text style={[s.pillText, item.status === "completed" && { color: colors.onSurfaceTertiary }]}>{item.status === "completed" ? "Reflected" : "Active"}</Text>
                </View>
              </View>
            </Card>
          </Animated.View>
        )}
      />
      <Sheet visible={open} onClose={() => setOpen(false)} testID="new-session-sheet">
        <Text style={s.h2}>What are we working on?</Text>
        <Text style={s.muted}>Describe it in your own words. Please don't paste textbook or test questions; tell me what you're thinking instead.</Text>
        <Field testID="session-topic-input" label="Topic" value={topic} onChangeText={setTopic} placeholder="e.g. why my circuit reading seems off" maxLength={120} />
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.sm }}>
          {STARTERS.map((t) => (
            <Text key={t} testID={`starter-${t.slice(0, 10)}`} onPress={() => setTopic(t)} style={[s.pill, s.pillText, { lineHeight: 28 }]}>{t}</Text>
          ))}
        </View>
        {err ? <Text style={s.error}>{err}</Text> : null}
        <Button testID="session-create-button" title="Pull up a stool" loading={busy} onPress={() => start(topic)} icon="arrow-forward" />
      </Sheet>
    </View>
  );
}
export { Ionicons };
