import { useCallback, useRef, useState } from "react";
import { FlatList, Pressable, Text, TextInput, View } from "react-native";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { api } from "@/src/api";
import { useAuth } from "@/src/auth";
import { makeStyles, useTheme } from "@/src/theme";
import { Empty, Header, Ionicons, font, radius, space, useStyles } from "@/src/ui";

export default function Thread() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = useStyles();
  const t = useThreadStyles();
  const { colors } = useTheme();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const list = useRef<FlatList>(null);
  const [other, setOther] = useState<any>(null);
  const [msgs, setMsgs] = useState<any[]>([]);
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const load = async () => { const r = await api(`/messages/${id}`); setOther(r.other); setMsgs(r.messages); };
  useFocusEffect(useCallback(() => { load().catch(() => {}); const iv = setInterval(() => load().catch(() => {}), 8000); return () => clearInterval(iv); }, [id]));

  const send = async () => {
    const body = text.trim();
    if (!body) return;
    setErr("");
    try { await api("/messages", { body: { to_id: id, text: body } }); setText(""); load(); } catch (e: any) { setErr(e.message); }
  };

  return (
    <View style={s.screen} testID="thread-screen">
      <Header title={other?.name ?? "Conversation"} subtitle="Private · only you two can see this" back />
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <FlatList ref={list} data={msgs} keyExtractor={(m) => m.id}
          onContentSizeChange={() => list.current?.scrollToEnd({ animated: false })}
          contentContainerStyle={{ padding: space.lg, gap: space.sm, flexGrow: 1 }}
          ListEmptyComponent={<Empty icon="lock-closed-outline" title="Start the conversation" body="Ask about scheduling, a concept, or how you're doing." />}
          renderItem={({ item }) => {
            const mine = item.from_id === user?.id;
            return (
              <View style={[t.bubble, mine ? t.mine : t.theirs]} testID="thread-message">
                <Text style={mine ? t.mineText : t.theirText}>{item.text}</Text>
                <Text style={[t.time, mine && { color: colors.onSurfaceInverse }]}>{new Date(item.created_at).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</Text>
              </View>
            );
          }} />
        {err ? <Text style={[s.error, { paddingHorizontal: space.lg }]} testID="thread-error">{err}</Text> : null}
        <View style={[t.bar, { paddingBottom: insets.bottom + space.sm }]}>
          <TextInput testID="thread-input" value={text} onChangeText={setText} placeholder="Write a message" placeholderTextColor={colors.muted} style={t.input} multiline maxLength={2000} />
          <Pressable testID="thread-send-button" onPress={send} style={[t.send, !text.trim() && { opacity: 0.4 }]}>
            <Ionicons name="send" size={18} color={colors.onBrandPrimary} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const useThreadStyles = makeStyles((c) => ({
  bubble: { maxWidth: "80%", padding: space.md, borderRadius: radius.md, gap: 2 },
  mine: { alignSelf: "flex-end", backgroundColor: c.surfaceInverse },
  theirs: { alignSelf: "flex-start", backgroundColor: c.surfaceSecondary, borderWidth: 1, borderColor: c.border },
  mineText: { color: c.onSurfaceInverse, fontSize: font.lg, lineHeight: 22 },
  theirText: { color: c.onSurfaceSecondary, fontSize: font.lg, lineHeight: 22 },
  time: { fontSize: 11, color: c.muted, opacity: 0.8 },
  bar: { flexDirection: "row", alignItems: "flex-end", gap: space.sm, paddingHorizontal: space.md, paddingTop: space.sm, borderTopWidth: 1, borderTopColor: c.divider, backgroundColor: c.surfaceSecondary },
  input: { flex: 1, minHeight: 44, maxHeight: 120, borderRadius: radius.md, backgroundColor: c.surfaceTertiary, paddingHorizontal: space.md, paddingVertical: 12, fontSize: font.lg, color: c.onSurface },
  send: { width: 44, height: 44, borderRadius: radius.pill, backgroundColor: c.brandPrimary, alignItems: "center", justifyContent: "center" },
}));
