import { useCallback, useState } from "react";
import { FlatList, Pressable, RefreshControl, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api } from "@/src/api";
import { usesNativeTabs } from "@/src/navigation";
import { useTheme } from "@/src/theme";
import { Card, Empty, Ionicons, Sheet, radius, space, useStyles } from "@/src/ui";

export default function Inbox() {
  const s = useStyles();
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [threads, setThreads] = useState<any[]>([]);
  const [unreadNotes, setUnreadNotes] = useState(0);
  const [contacts, setContacts] = useState<any[]>([]);
  const [picker, setPicker] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const load = async () => {
    try {
      const [t, n] = await Promise.all([api("/messages/threads"), api("/notifications")]);
      setThreads(t); setUnreadNotes(n.filter((x: any) => !x.read).length);
    } catch {}
  };
  useFocusEffect(useCallback(() => { load(); }, []));
  const openPicker = async () => { setContacts(await api("/contacts")); setPicker(true); };

  return (
    <View style={s.screen}>
      <FlatList
        data={threads}
        keyExtractor={(t) => t.other_id}
        refreshControl={<RefreshControl refreshing={refreshing} tintColor={colors.brandPrimary} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
        contentContainerStyle={{ padding: space.lg, paddingTop: insets.top + space.lg, paddingBottom: (usesNativeTabs ? insets.bottom : 0) + space.xl, gap: space.md }}
        ListHeaderComponent={
          <View style={{ gap: space.lg, marginBottom: space.sm }}>
            <View style={s.row}>
              <Text style={[s.h2, { flex: 1, fontSize: 24 }]}>Inbox</Text>
              <Pressable testID="new-message-button" onPress={openPicker} style={{ width: 44, height: 44, borderRadius: radius.pill, backgroundColor: colors.brandPrimary, alignItems: "center", justifyContent: "center" }}>
                <Ionicons name="create-outline" size={20} color={colors.onBrandPrimary} />
              </Pressable>
            </View>
            <Card testID="notifications-link" onPress={() => router.push("/notifications")}>
              <View style={s.row}>
                <Ionicons name="notifications-outline" size={22} color={colors.brandPrimary} />
                <Text style={[s.h3, { flex: 1 }]}>Notifications</Text>
                {unreadNotes ? <View style={s.pill}><Text style={s.pillText} testID="notifications-unread-count">{unreadNotes} new</Text></View> : null}
                <Ionicons name="chevron-forward" size={18} color={colors.muted} />
              </View>
            </Card>
            <View style={s.row}><Ionicons name="lock-closed-outline" size={14} color={colors.muted} /><Text style={s.muted}>Private messages between you and your instructors.</Text></View>
          </View>
        }
        ListEmptyComponent={<Empty testID="threads-empty" icon="chatbubbles-outline" title="No conversations yet" body="Tap the pencil to message an instructor." />}
        renderItem={({ item }) => (
          <Card testID={`thread-${item.other_id}`} onPress={() => router.push(`/thread/${item.other_id}`)}>
            <View style={s.row}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={s.h3}>{item.other_name} <Text style={s.muted}>· {item.other_role}</Text></Text>
                <Text style={s.muted} numberOfLines={1}>{item.last_text}</Text>
              </View>
              {item.unread ? <View style={s.pill}><Text style={s.pillText}>{item.unread}</Text></View> : null}
            </View>
          </Card>
        )}
      />
      <Sheet visible={picker} onClose={() => setPicker(false)} testID="contact-picker-sheet">
        <Text style={s.h2}>New message</Text>
        {contacts.length ? contacts.map((c) => (
          <Card key={c.id} testID={`contact-${c.id}`} onPress={() => { setPicker(false); router.push(`/thread/${c.id}`); }}>
            <Text style={s.h3}>{c.name} <Text style={s.muted}>· {c.role}</Text></Text>
          </Card>
        )) : <Text style={s.muted}>No contacts available.</Text>}
      </Sheet>
    </View>
  );
}
