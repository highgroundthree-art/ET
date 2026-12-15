import { useCallback, useState } from "react";
import { RefreshControl, ScrollView, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api } from "@/src/api";
import { useAuth } from "@/src/auth";
import { usesNativeTabs } from "@/src/navigation";
import { useTheme } from "@/src/theme";
import { Button, Card, Empty, Loading, font, radius, space, useStyles } from "@/src/ui";

function Stat({ label, value, testID }: { label: string; value: any; testID: string }) {
  const s = useStyles();
  return (
    <Card style={{ flex: 1, minWidth: 140, gap: space.xs }} testID={testID}>
      <Text style={[s.h2, { fontSize: 26 }]}>{value ?? "—"}</Text>
      <Text style={s.muted}>{label}</Text>
    </Card>
  );
}

function Bars({ data }: { data: number[] }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 4, height: 90 }} testID="confidence-trend-chart">
      {data.map((v, i) => (
        <View key={i} style={{ flex: 1, height: `${v * 20}%`, borderRadius: radius.sm, backgroundColor: v >= 4 ? colors.brandPrimary : v === 3 ? colors.brandSecondary : colors.borderStrong }} />
      ))}
    </View>
  );
}

function StudentReport({ p }: { p: any }) {
  const s = useStyles();
  const { colors } = useTheme();
  const maxDist = Math.max(1, ...Object.values(p.confidence_distribution as Record<string, number>));
  return (
    <>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.md }}>
        <Stat testID="stat-sessions" label="Sessions" value={p.total_sessions} />
        <Stat testID="stat-steps" label="Reasoning steps" value={p.reasoning_steps} />
        <Stat testID="stat-avg-confidence" label="Avg. confidence" value={p.avg_confidence} />
        <Stat testID="stat-self-trust" label="Self-trust" value={p.avg_self_trust} />
      </View>
      <Card style={{ gap: space.md }}>
        <Text style={s.h3}>Confidence trend</Text>
        {p.confidence_trend.length ? <Bars data={p.confidence_trend.map((x: any) => x.rating)} /> : <Text style={s.muted}>Commit an answer with a rating to see your trend.</Text>}
      </Card>
      <Card style={{ gap: space.sm }}>
        <Text style={s.h3}>How you rate yourself</Text>
        {["1", "2", "3", "4", "5"].map((k) => (
          <View key={k} style={[s.row, { gap: space.md }]}>
            <Text style={[s.muted, { width: 16 }]}>{k}</Text>
            <View style={{ flex: 1, height: 10, borderRadius: radius.pill, backgroundColor: colors.surfaceTertiary, overflow: "hidden" }}>
              <View style={{ width: `${(p.confidence_distribution[k] / maxDist) * 100}%`, height: "100%", backgroundColor: colors.brandPrimary }} />
            </View>
            <Text style={[s.muted, { width: 24, textAlign: "right" }]}>{p.confidence_distribution[k]}</Text>
          </View>
        ))}
      </Card>
      <Card style={{ gap: space.md }}>
        <Text style={s.h3}>Recent reflections · {p.streak_days} day streak</Text>
        {p.recent_reflections.length ? p.recent_reflections.map((r: any, i: number) => (
          <View key={i} style={{ gap: 2 }}>
            <Text style={[s.label, { color: colors.brandPrimary }]}>{r.topic}</Text>
            <Text style={s.body}>"{r.reflection}"</Text>
          </View>
        )) : <Text style={s.muted}>Wrap up a session to save your first reflection.</Text>}
      </Card>
    </>
  );
}

function StaffDashboard({ d }: { d: any }) {
  const s = useStyles();
  const router = useRouter();
  return (
    <>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.md }}>
        <Stat testID="admin-stat-students" label={`Students (${d.students_sharing} sharing)`} value={d.students_total} />
        <Stat testID="admin-stat-sessions" label={`Sessions · ${d.sessions_this_week} this week`} value={d.sessions_total} />
        <Stat testID="admin-stat-confidence" label="Avg. confidence" value={d.avg_confidence} />
        <Stat testID="admin-stat-bookings" label="Upcoming bookings" value={d.bookings_upcoming} />
      </View>
      <Text style={s.muted}>Aggregated reasoning metrics only. Transcripts stay private, and students who opt out are excluded.</Text>
      {d.students.length ? d.students.map((st: any) => (
        <Card key={st.id} testID={`admin-student-${st.id}`} style={{ gap: space.xs }} onPress={() => router.push(`/thread/${st.id}`)}>
          <Text style={s.h3}>{st.name}</Text>
          <Text style={s.muted}>{st.sessions} sessions · {st.steps} steps · conf {st.avg_confidence ?? "—"} · trust {st.avg_self_trust ?? "—"} · streak {st.streak}</Text>
        </Card>
      )) : <Empty icon="people-outline" title="No student data yet" />}
    </>
  );
}

export default function ProgressTab() {
  const s = useStyles();
  const { colors } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const staff = user?.role !== "student";
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const load = async () => {
    try { setErr(""); setData(await api(staff ? "/admin/overview" : "/progress")); } catch (e: any) { setErr(e.message); }
  };
  useFocusEffect(useCallback(() => { load(); }, [staff]));

  return (
    <View style={s.screen}>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} tintColor={colors.brandPrimary} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
        contentContainerStyle={{ padding: space.lg, paddingTop: insets.top + space.lg, paddingBottom: (usesNativeTabs ? insets.bottom : 0) + space.xl, gap: space.lg }}>
        <Text style={s.overline}>{staff ? "Instructor dashboard" : "Progress & confidence"}</Text>
        <Text style={[s.h2, { fontSize: font.xxl }]} testID="progress-title">{staff ? "How the shop is reasoning" : "Your reasoning, over time"}</Text>
        {user?.role === "admin" && <Button testID="admin-users-button" variant="secondary" icon="people-outline" title="Manage users & roles" onPress={() => router.push("/admin-users")} />}
        {err ? <View style={{ gap: space.sm }}><Text style={s.error}>{err}</Text><Button testID="progress-retry" variant="secondary" title="Retry" onPress={load} /></View>
          : !data ? <Loading /> : staff ? <StaffDashboard d={data} /> : <StudentReport p={data} />}
      </ScrollView>
    </View>
  );
}
