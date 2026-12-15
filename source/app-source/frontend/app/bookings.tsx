import { useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api } from "@/src/api";
import { useAuth } from "@/src/auth";
import { useTheme } from "@/src/theme";
import { Button, Card, Field, Header, radius, space, useStyles } from "@/src/ui";

const nextDays = () => {
  const out: Date[] = [];
  const d = new Date();
  while (out.length < 10) { d.setDate(d.getDate() + 1); if (d.getDay() % 6 !== 0) out.push(new Date(d)); }
  return out;
};
const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const MODES = [["video", "Video"], ["in_person", "In person"], ["phone", "Phone"]] as const;

export default function Bookings() {
  const s = useStyles();
  const { colors } = useTheme();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const days = nextDays();
  const [bookings, setBookings] = useState<any[]>([]);
  const [instructors, setInstructors] = useState<any[]>([]);
  const [inst, setInst] = useState("");
  const [day, setDay] = useState(ymd(days[0]));
  const [slots, setSlots] = useState<any[]>([]);
  const [slot, setSlot] = useState("");
  const [mode, setMode] = useState<string>("video");
  const [topic, setTopic] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const [b, i] = await Promise.all([api("/bookings"), api("/instructors")]);
    setBookings(b); setInstructors(i); if (!inst && i[0]) setInst(i[0].id);
  };
  useFocusEffect(useCallback(() => { load().catch(() => {}); }, []));
  useEffect(() => { if (inst) api(`/bookings/slots?instructor_id=${inst}&date=${day}`).then(setSlots).catch(() => setSlots([])); setSlot(""); }, [inst, day]);

  const book = async () => {
    if (!slot || !topic.trim()) return setMsg("Pick a time and add a short topic.");
    setBusy(true); setMsg("");
    try {
      await api("/bookings", { body: { instructor_id: inst, start: slot, topic, mode } });
      setMsg("Booked! You'll find it below and in notifications."); setTopic(""); setSlot("");
      load(); setSlots(await api(`/bookings/slots?instructor_id=${inst}&date=${day}`));
    } catch (e: any) { setMsg(e.message); } finally { setBusy(false); }
  };
  const cancel = async (id: string) => { await api(`/bookings/${id}/cancel`, { method: "POST" }); load(); };
  const chip = (active: boolean) => [{ height: 36, paddingHorizontal: space.md, borderRadius: radius.pill, justifyContent: "center" as const, flexShrink: 0, borderWidth: 1,
    borderColor: active ? colors.brandPrimary : colors.borderStrong, backgroundColor: active ? colors.brandPrimary : colors.surfaceSecondary }];
  const chipText = (active: boolean) => ({ color: active ? colors.onBrandPrimary : colors.onSurface, fontWeight: "600" as const });
  const upcoming = bookings.filter((b) => b.status === "confirmed");

  return (
    <View style={s.screen}>
      <Header title="Instructor support" subtitle="1-hour sessions, weekdays" back />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: space.lg, gap: space.lg, paddingBottom: insets.bottom + space.xl }}>
        {user?.role === "student" && (
          <Card style={{ gap: space.md }}>
            <Text style={s.h3}>Instructor</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
              {instructors.map((i) => <Pressable key={i.id} testID={`booking-instructor-${i.id}`} onPress={() => setInst(i.id)} style={chip(inst === i.id)}><Text style={chipText(inst === i.id)}>{i.name}</Text></Pressable>)}
            </ScrollView>
            <Text style={s.h3}>Day</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
              {days.map((d) => { const k = ymd(d); return (
                <Pressable key={k} testID={`booking-day-${k}`} onPress={() => setDay(k)} style={chip(day === k)}>
                  <Text style={chipText(day === k)}>{d.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })}</Text>
                </Pressable>); })}
            </ScrollView>
            <Text style={s.h3}>Time</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.sm }}>
              {slots.length ? slots.map((sl) => (
                <Pressable key={sl.start} testID={`booking-slot-${sl.start.slice(11, 13)}`} disabled={!sl.available} onPress={() => setSlot(sl.start)} style={[chip(slot === sl.start), !sl.available && { opacity: 0.35 }]}>
                  <Text style={chipText(slot === sl.start)}>{Number(sl.start.slice(11, 13)) % 12 || 12}:00 {Number(sl.start.slice(11, 13)) < 12 ? "AM" : "PM"}</Text>
                </Pressable>)) : <Text style={s.muted}>No open times this day.</Text>}
            </View>
            <View style={{ flexDirection: "row", gap: space.sm }}>
              {MODES.map(([k, l]) => <Pressable key={k} testID={`booking-mode-${k}`} onPress={() => setMode(k)} style={chip(mode === k)}><Text style={chipText(mode === k)}>{l}</Text></Pressable>)}
            </View>
            <Field testID="booking-topic-input" label="What do you want help with?" value={topic} onChangeText={setTopic} placeholder="e.g. talking through my reasoning on loads" maxLength={200} />
            {msg ? <Text testID="booking-message" style={s.muted}>{msg}</Text> : null}
            <Button testID="booking-submit-button" title="Confirm booking" loading={busy} onPress={book} />
          </Card>
        )}
        <Text style={s.h3}>Upcoming</Text>
        {upcoming.length ? upcoming.map((b) => (
          <Card key={b.id} testID={`booking-${b.id}`} style={{ gap: space.xs }}>
            <Text style={s.h3}>{new Date(b.start).toLocaleString([], { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</Text>
            <Text style={s.muted}>{user?.role === "student" ? b.instructor_name : b.student_name} · {b.mode.replace("_", " ")} · {b.topic}</Text>
            <Button testID={`booking-cancel-${b.id}`} variant="ghost" title="Cancel booking" onPress={() => cancel(b.id)} style={{ alignSelf: "flex-start", paddingHorizontal: 0 }} />
          </Card>
        )) : <Text style={s.muted} testID="bookings-empty">No upcoming bookings.</Text>}
      </ScrollView>
    </View>
  );
}
