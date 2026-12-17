import { useCallback, useRef, useState } from "react";
import { FlatList, NativeScrollEvent, NativeSyntheticEvent, Pressable, Text, TextInput, View } from "react-native";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import Animated, { FadeIn } from "react-native-reanimated";
import { api, streamPost } from "@/src/api";
import { HelpResources } from "@/src/components/HelpResources";
import { makeStyles, useTheme } from "@/src/theme";
import { Button, Field, Header, Ionicons, Loading, Sheet, font, radius, space, useStyles } from "@/src/ui";

const LABELS = ["", "Guessing", "Leaning", "Unsure", "Fairly sure", "Certain"];

// Split a tutor reply into feedback and the one question, so students can see where the question starts.
// Replies mark the question with a [QUESTION] line; older replies fall back to the last sentence ending in "?".
export function splitReply(raw: string): [string, string] {
  const t = raw.replace(/\[QUESTI?O?N?\]?$/, "").trim();
  const parts = t.split(/\n?\s*\[QUESTION\]\s*\n?/);
  if (parts.length > 1) return [parts[0].trim(), parts.slice(1).join(" ").trim()];
  const i = t.lastIndexOf("?");
  if (i < 0) return [t, ""];
  const head = t.slice(0, i + 1);
  const k = Math.max(head.lastIndexOf(". "), head.lastIndexOf("! "), head.lastIndexOf("\n"));
  return k < 0 ? ["", t] : [t.slice(0, k + 1).trim(), t.slice(k + 1).trim()];
}
type Msg = { id: string; role: "user" | "assistant"; content: string; confidence?: number | null; asks_confidence?: boolean };

export default function SessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const s = useStyles();
  const c = useChatStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const list = useRef<FlatList>(null);
  // Scrolling rules (release blocker): never move the screen while the student is reading higher up.
  // Follow new content only while they are at the bottom. When a reply arrives, show its TOP.
  const atBottom = useRef(true);
  const replyToReveal = useRef<string | null>(null);
  const [showLatest, setShowLatest] = useState(false);
  // Only the student's own scrolling can bring up the "Latest" button; our own scroll to a new reply never does.
  const userScrolled = useRef(false);
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    const near = contentSize.height - (contentOffset.y + layoutMeasurement.height) < 48;
    atBottom.current = near;
    if (near) { userScrolled.current = false; if (showLatest) setShowLatest(false); }
  };
  const toLatest = () => { atBottom.current = true; userScrolled.current = false; setShowLatest(false); list.current?.scrollToEnd({ animated: true }); };
  const [session, setSession] = useState<any>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [err, setErr] = useState("");
  const [askConf, setAskConf] = useState(false);
  const [confOpen, setConfOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [pending, setPending] = useState("");
  const [reflectOpen, setReflectOpen] = useState(false);
  const [reflection, setReflection] = useState("");
  const [trust, setTrust] = useState(0);
  const [lastSend, setLastSend] = useState<{ text: string; confidence?: number } | null>(null);

  const load = async () => {
    const r = await api(`/sessions/${id}`);
    setSession(r.session); setMsgs(r.messages);
    const last = r.messages[r.messages.length - 1];
    setAskConf(!!last?.asks_confidence);
  };
  useFocusEffect(useCallback(() => { load().catch((e) => setErr(e.message)); }, [id]));

  const send = (body: string, confidence?: number) => {
    setErr(""); setStreaming(true); setLastSend({ text: body, confidence });
    const replyId = `a-${Date.now()}`;
    let raw = "";
    replyToReveal.current = replyId;
    atBottom.current = true; userScrolled.current = false; setShowLatest(false);
    setMsgs((m) => [...m, { id: `u-${Date.now()}`, role: "user", content: body, confidence }, { id: replyId, role: "assistant", content: "" }]);
    setText("");
    streamPost(`/sessions/${id}/message`, { text: body, confidence }, {
      onDelta: (d) => {
        raw += d; // keep the raw stream so hidden tokens are stripped from the whole reply, not delta by delta
        const shown = raw.replace(/\[PROFILE[\s\S]*$/, "").replace(/\[CONFIDENCE_CHECK\]|\[SAFETY_FLAG\]|\[CONDUCT_FLAG\]|\[CRISIS_FLAG\]/g, "");
        setMsgs((m) => m.map((x) => (x.id === replyId ? { ...x, content: shown } : x)));
      },
      onDone: (e) => {
        setMsgs((m) => m.map((x) => (x.id === replyId ? { ...x, content: e.content } : x)));
        setAskConf(!!e.asks_confidence); setStreaming(false); setLastSend(null);
        // Crisis: tutoring stops and the help lines take over the bottom of the screen.
        if (e.crisis) setSession((x: any) => ({ ...x, status: "paused" }));
      },
      onError: (m) => { setErr(m); setStreaming(false); setMsgs((all) => all.filter((x) => x.id !== replyId || x.content)); },
    });
  };

  const onSend = () => {
    const t = text.trim();
    if (!t || streaming) return;
    if (askConf) { setPending(t); setRating(0); setConfOpen(true); } else send(t);
  };
  const commitAnswer = () => {
    const t = text.trim();
    if (!t) return setErr("Type your answer first, then commit it with a confidence rating.");
    setPending(t); setRating(0); setConfOpen(true);
  };

  const complete = async () => {
    if (!reflection.trim() || !trust) return;
    await api(`/sessions/${id}/complete`, { body: { reflection, self_trust: trust } });
    setReflectOpen(false); load();
  };

  if (!session) return <View style={s.screen}><Header title="Session" back />{err ? <Text style={[s.error, { padding: space.lg }]}>{err}</Text> : <Loading />}</View>;
  const closed = session.status === "completed";
  const paused = session.status === "paused";

  return (
    <View style={s.screen} testID="tutor-session-screen">
      <Header title={session.topic} subtitle={paused ? "Tutoring paused" : closed ? "Reflected · read only" : "One step at a time"} back
        right={
          <View style={{ flexDirection: "row", gap: space.xs }}>
            <Pressable testID="session-help-button" onPress={() => router.push("/help")} style={c.wrapBtn} accessibilityLabel="Get help now">
              <Ionicons name="heart-outline" size={18} color={colors.onBrandTertiary} />
            </Pressable>
            {!closed && !paused ? <Pressable testID="session-reflect-button" onPress={() => setReflectOpen(true)} style={c.wrapBtn}><Text style={c.wrapText}>Wrap up</Text></Pressable> : null}
          </View>
        } />
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <FlatList
          ref={list}
          data={msgs}
          keyExtractor={(m) => m.id}
          onScroll={onScroll}
          onScrollBeginDrag={() => { userScrolled.current = true; }}
          scrollEventThrottle={100}
          onContentSizeChange={() => {
            const rid = replyToReveal.current;
            if (rid) {
              const idx = msgs.findIndex((m) => m.id === rid);
              if (idx >= 0 && msgs[idx].content) {
                // First text of a new reply: bring the top of that reply into view, then stop following.
                replyToReveal.current = null;
                atBottom.current = false;
                list.current?.scrollToIndex({ index: idx, viewPosition: 0, animated: true });
                return;
              }
            }
            if (atBottom.current) list.current?.scrollToEnd({ animated: false });
            else if (userScrolled.current) setShowLatest(true);
          }}
          onScrollToIndexFailed={({ index }) => setTimeout(() => list.current?.scrollToIndex({ index, viewPosition: 0, animated: true }), 120)}
          contentContainerStyle={{ padding: space.lg, gap: space.md }}
          renderItem={({ item }) => (
            <Animated.View entering={FadeIn} style={[c.bubble, item.role === "user" ? c.user : c.tutor]} testID={`chat-msg-${item.role}`}>
              {item.role === "assistant" && <Text style={c.who}>Mr. Ellis</Text>}
              {item.role === "user" || !item.content ? (
                <Text style={item.role === "user" ? c.userText : c.tutorText}>{item.content || "…thinking"}</Text>
              ) : (() => {
                const [fb, q] = splitReply(item.content);
                return (
                  <>
                    {fb ? <Text style={c.tutorText}>{fb}</Text> : null}
                    {fb && q ? (
                      <View style={c.qSep} testID="question-divider">
                        <View style={c.qLine} /><Text style={c.qLabel}>YOUR QUESTION</Text><View style={c.qLine} />
                      </View>
                    ) : null}
                    {q ? <Text style={c.qText} testID="tutor-question">{q}</Text> : null}
                  </>
                );
              })()}
              {item.confidence ? <Text style={c.conf}>Confidence {item.confidence}/5 · {LABELS[item.confidence]}</Text> : null}
            </Animated.View>
          )}
          ListFooterComponent={err ? (
            <View style={c.errBox} testID="chat-error">
              <Text style={s.error}>{err}</Text>
              {lastSend ? <Button testID="chat-retry-button" variant="secondary" title="Retry" onPress={() => { setMsgs((m) => m.slice(0, -1)); send(lastSend.text, lastSend.confidence); }} /> : null}
            </View>
          ) : undefined}
        />
        {showLatest && (
          <Pressable testID="return-to-latest-button" onPress={toLatest} style={c.latest} accessibilityRole="button">
            <Text style={c.latestText}>↓ Latest</Text>
          </Pressable>
        )}
        {paused ? (
          <View style={[c.closed, { paddingBottom: insets.bottom + space.md, maxHeight: "60%" }]} testID="crisis-help-panel">
            <FlatList data={[0]} keyExtractor={() => "help"} renderItem={() => (
              <View style={{ gap: space.md }}>
                <Text style={s.h3}>Please talk to someone now</Text>
                <HelpResources intro={false} />
                <Text style={s.muted}>Tutoring in this session is paused. When you're ready, you can start a new topic from the Tutor tab.</Text>
              </View>
            )} />
          </View>
        ) : closed ? (
          <View style={[c.closed, { paddingBottom: insets.bottom + space.md }]}>
            <Text style={s.h3}>Your reflection</Text>
            <Text style={s.body} testID="session-reflection-text">{session.reflection}</Text>
          </View>
        ) : (
          <View style={[c.bar, { paddingBottom: insets.bottom + space.sm }]}>
            {askConf && <Text testID="confidence-hint" style={c.hint}>Mr. Ellis asked for a confidence check. You'll rate 1-5 before sending.</Text>}
            <View style={s.row}>
              <TextInput testID="chat-input" value={text} onChangeText={setText} placeholder="Explain it in your own words…" placeholderTextColor={colors.muted}
                style={c.input} multiline maxLength={4000} />
              <Pressable testID="chat-send-button" onPress={onSend} disabled={streaming || !text.trim()} style={[c.send, (streaming || !text.trim()) && { opacity: 0.4 }]}>
                <Ionicons name="arrow-up" size={22} color={colors.onBrandPrimary} />
              </Pressable>
            </View>
            <Pressable testID="commit-answer-button" onPress={commitAnswer} disabled={streaming} hitSlop={6}>
              <Text style={c.commit}>Commit as my answer (rate confidence)</Text>
            </Pressable>
          </View>
        )}
      </KeyboardAvoidingView>

      <Sheet visible={confOpen} onClose={() => setConfOpen(false)} testID="confidence-sheet">
        <Text style={s.h2}>Before you commit…</Text>
        <Text style={s.muted}>How confident are you in this answer? There's no wrong rating; it helps you learn when to trust yourself.</Text>
        <View style={c.seg}>
          {[1, 2, 3, 4, 5].map((n) => (
            <Pressable key={n} testID={`confidence-option-${n}`} onPress={() => setRating(n)} style={[c.segItem, rating === n && c.segActive]}>
              <Text style={[c.segNum, rating === n && { color: colors.onBrandPrimary }]}>{n}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={[s.h3, { textAlign: "center" }]} testID="confidence-label">{rating ? LABELS[rating] : "1 Guessing · 3 Unsure · 5 Certain"}</Text>
        <Button testID="confidence-submit-button" title="Commit answer" disabled={!rating} onPress={() => { setConfOpen(false); setAskConf(false); send(pending, rating); }} />
      </Sheet>

      <Sheet visible={reflectOpen} onClose={() => setReflectOpen(false)} testID="reflect-sheet">
        <Text style={s.h2}>Wrap up and reflect</Text>
        <Field testID="reflection-input" label="What did you figure out, in your own words?" value={reflection} onChangeText={setReflection} multiline
          style={[s.input, { minHeight: 90, textAlignVertical: "top", paddingTop: space.md }]} placeholder="Tell your future self what clicked…" />
        <Text style={s.label}>How much do you trust your own reasoning now?</Text>
        <View style={c.seg}>
          {[1, 2, 3, 4, 5].map((n) => (
            <Pressable key={n} testID={`trust-option-${n}`} onPress={() => setTrust(n)} style={[c.segItem, trust === n && c.segActive]}>
              <Text style={[c.segNum, trust === n && { color: colors.onBrandPrimary }]}>{n}</Text>
            </Pressable>
          ))}
        </View>
        <Button testID="reflection-submit-button" title="Save reflection" disabled={!reflection.trim() || !trust} onPress={complete} />
      </Sheet>
    </View>
  );
}

const useChatStyles = makeStyles((co) => ({
  bubble: { maxWidth: "86%", borderRadius: radius.md, padding: space.md, gap: space.xs },
  tutor: { alignSelf: "flex-start", backgroundColor: co.surfaceSecondary, borderWidth: 1, borderColor: co.border },
  user: { alignSelf: "flex-end", backgroundColor: co.surfaceInverse },
  who: { fontSize: font.sm, fontWeight: "700", color: co.brandPrimary, letterSpacing: 0.5 },
  tutorText: { fontSize: font.lg, lineHeight: 24, color: co.onSurfaceSecondary },
  qSep: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 12, marginBottom: 8 },
  qLine: { flex: 1, height: 2, backgroundColor: co.border },
  qLabel: { fontSize: 12, fontWeight: "700", letterSpacing: 1, color: co.brandPrimary },
  qText: { fontSize: font.lg, lineHeight: 24, fontWeight: "700", color: co.onSurfaceTertiary, paddingVertical: 8, paddingHorizontal: 10,
    borderLeftWidth: 4, borderLeftColor: co.brandPrimary, backgroundColor: co.surfaceTertiary, borderRadius: 6 },
  userText: { fontSize: font.lg, lineHeight: 24, color: co.onSurfaceInverse },
  conf: { fontSize: font.sm, color: co.brandSecondary, fontWeight: "600" },
  bar: { borderTopWidth: 1, borderTopColor: co.divider, backgroundColor: co.surfaceSecondary, paddingHorizontal: space.md, paddingTop: space.sm, gap: space.sm },
  input: { flex: 1, minHeight: 44, maxHeight: 120, borderRadius: radius.md, backgroundColor: co.surfaceTertiary, paddingHorizontal: space.md, paddingTop: 12, paddingBottom: 12, fontSize: font.lg, color: co.onSurface },
  send: { width: 44, height: 44, borderRadius: radius.pill, backgroundColor: co.brandPrimary, alignItems: "center", justifyContent: "center" },
  commit: { fontSize: font.base, color: co.brandPrimary, fontWeight: "600", textAlign: "center", paddingVertical: space.xs },
  hint: { fontSize: font.sm, color: co.onBrandTertiary, backgroundColor: co.brandTertiary, padding: space.sm, borderRadius: radius.sm },
  seg: { flexDirection: "row", gap: space.sm },
  segItem: { flex: 1, height: 52, borderRadius: radius.md, borderWidth: 1, borderColor: co.borderStrong, alignItems: "center", justifyContent: "center", backgroundColor: co.surface },
  segActive: { backgroundColor: co.brandPrimary, borderColor: co.brandPrimary },
  segNum: { fontSize: font.xl, fontWeight: "700", color: co.onSurface },
  closed: { padding: space.lg, gap: space.sm, borderTopWidth: 1, borderTopColor: co.divider, backgroundColor: co.surfaceSecondary },
  // Small pill at the right edge, below the messages, so it never covers a question.
  latest: { alignSelf: "flex-end", marginRight: space.md, marginBottom: space.xs, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999,
    borderWidth: 1, borderColor: co.border, backgroundColor: co.surfaceSecondary },
  latestText: { color: co.muted, fontSize: 13, fontWeight: "600" },
  errBox: { gap: space.sm, padding: space.md, borderRadius: radius.md, backgroundColor: co.surfaceTertiary },
  wrapBtn: { paddingHorizontal: space.md, height: 36, borderRadius: radius.pill, backgroundColor: co.brandTertiary, justifyContent: "center" },
  wrapText: { color: co.onBrandTertiary, fontWeight: "600", fontSize: font.base },
}));
