import { useCallback, useEffect, useState } from "react";
import { FlatList, Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import { api } from "@/src/api";
import { useAuth } from "@/src/auth";
import { usesNativeTabs } from "@/src/navigation";
import { useTheme } from "@/src/theme";
import { Button, Card, Empty, Field, Ionicons, Sheet, font, space, useStyles } from "@/src/ui";

// NCCER modules in course order. The backend keeps the same list (GET /api/modules).
const MODULES: { group: string; items: [string, string][] }[] = [
  { group: "Start here", items: [["Start", "Warm-up: how you read and learn"]] },
  { group: "Core Curriculum", items: [
    ["00100", "Build Your Future in Construction"], ["00101", "Basic Safety (Construction Site Safety Orientation)"],
    ["00102", "Introduction to Construction Math"], ["00103", "Introduction to Hand Tools"], ["00104", "Introduction to Power Tools"],
    ["00105", "Introduction to Construction Drawings"], ["00106", "Introduction to Basic Rigging"], ["00107", "Basic Communication Skills"],
    ["00108", "Basic Employability Skills"], ["00109", "Introduction to Material Handling"]] },
  { group: "Electrical Level 1", items: [
    ["26101", "Occupational Overview: The Electrical Industry"], ["26102", "Safety for Electricians"],
    ["26103", "Introduction to Electrical Circuits"], ["26104", "Electrical Theory"], ["26105", "Introduction to the National Electrical Code"],
    ["26106", "Outlet, Device, Pull, and Junction Boxes"], ["26107", "Hand Bending"], ["26108", "Wireways, Raceways, and Fittings"],
    ["26109", "Conductors and Cables"], ["26110", "Basic Electrical Construction Documents"], ["26111", "Residential Electrical Services"],
    ["26112", "Electrical Test Equipment"]] },
  { group: "Class discussions", items: [["Talk", "Battle of Midway"]] },
];
const ALL = MODULES.flatMap((g) => g.items);
const COURSE = MODULES.filter((g) => g.group !== "Class discussions" && g.group !== "Start here").flatMap((g) => g.items);
const label = (m: [string, string]) => (/^\d+$/.test(m[0]) ? `${m[0]} ${m[1]}` : m[1]);
// Suggest the module after the most recent one; start at 00100 for a new student.
const nextModule = (sessions: any[]) => {
  // New students start with the warm-up interview (blueprint 9.1), then 00100.
  if (!sessions.some((x) => /^warm-up/i.test(x.topic || "") && x.steps > 0) && !sessions.some((x) => /^\d{5} /.test(x.topic || ""))) return "Start";
  const recent = sessions.find((x) => /^\d{5} /.test(x.topic || ""));
  const last = recent ? COURSE.findIndex((m) => recent.topic.startsWith(m[0])) : -1;
  return COURSE[last >= 0 && last + 1 < COURSE.length ? last + 1 : 0][0];
};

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
  const [mod, setMod] = useState("00100");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [questions, setQuestions] = useState<string[]>([]);
  const bottomChrome = usesNativeTabs ? insets.bottom : 0;

  const load = async () => { try { setSessions(await api("/sessions")); } catch {} };
  useFocusEffect(useCallback(() => { load(); }, []));

  useEffect(() => {
    setQuestions([]);
    if (!open) return;
    let stale = false;
    api(`/modules/${mod}/questions`).then((r) => { if (!stale) setQuestions(r.questions); }).catch(() => {});
    return () => { stale = true; };
  }, [open, mod]);

  const start = async (focus: string) => {
    const m = ALL.find((x) => x[0] === mod) || ALL[0];
    setBusy(true); setErr("");
    try {
      const sess = await api("/sessions", { body: { topic: label(m), focus: focus.trim() || undefined } });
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
              <Button testID="start-session-button" title="Start a session" icon="add" onPress={() => { setMod(nextModule(sessions)); setOpen(true); }} />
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
        <Text style={s.h2}>Pick a module</Text>
        <Text style={s.muted}>Go in order, or jump straight to the module you're studying for.</Text>
        <ScrollView style={{ maxHeight: questions.length ? 160 : 300 }} contentContainerStyle={{ gap: space.xs }}>
          {MODULES.map((g) => (
            <View key={g.group} style={{ gap: space.xs }}>
              <Text style={[s.overline, { marginTop: space.sm }]}>{g.group}</Text>
              {g.items.map((m) => (
                <Pressable key={m[0]} testID={`module-${m[0]}`} onPress={() => setMod(m[0])}
                  style={{ flexDirection: "row", gap: space.sm, padding: space.sm, borderRadius: 10, borderWidth: 1,
                    borderColor: mod === m[0] ? colors.brandPrimary : colors.border, borderLeftWidth: mod === m[0] ? 4 : 1 }}>
                  <Text style={{ fontWeight: "700", color: colors.brandPrimary, minWidth: 48 }}>{m[0]}</Text>
                  <Text style={[s.body, { flex: 1 }]}>{m[1]}</Text>
                </Pressable>
              ))}
            </View>
          ))}
        </ScrollView>
        {questions.map((q, i) => (
          <Pressable key={q} testID={`starter-question-${i}`} disabled={busy} onPress={() => start(q)}
            style={{ padding: space.md, borderRadius: 10, borderWidth: 1, borderColor: colors.brandPrimary }}>
            <Text style={s.body}>{q}</Text>
          </Pressable>
        ))}
        <Field testID="session-topic-input" label={questions.length ? "Anything else you want to ask about this module?" : "Anything specific in this module? (optional)"} value={topic} onChangeText={setTopic} placeholder="e.g. a section you're stuck on" maxLength={120} />
        {err ? <Text style={s.error}>{err}</Text> : null}
        <Button testID="session-create-button" title="Start module" loading={busy} onPress={() => start(topic)} icon="arrow-forward" />
      </Sheet>
    </View>
  );
}
export { Ionicons };
