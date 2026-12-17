import { useCallback, useState } from "react";
import { FlatList, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api } from "@/src/api";
import { useTheme } from "@/src/theme";
import { Card, Empty, Header, Ionicons, space, useStyles } from "@/src/ui";

const ICONS: Record<string, string> = { message: "chatbubble-outline", booking: "calendar-outline", payment: "card-outline", progress: "trending-up-outline", welcome: "hand-left-outline" };

export default function Notifications() {
  const s = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState<any[]>([]);
  const load = async () => { try { setItems(await api("/notifications")); } catch {} };
  useFocusEffect(useCallback(() => { load(); }, []));
  const readAll = async () => { await api("/notifications/read-all", { method: "POST" }); load(); };
  const readOne = async (id: string) => { await api(`/notifications/${id}/read`, { method: "POST" }); load(); };

  return (
    <View style={s.screen}>
      <Header title="Notifications" back right={<Text testID="notifications-read-all" onPress={readAll} style={[s.label, { color: colors.brandPrimary, padding: space.sm }]}>Mark all read</Text>} />
      <FlatList data={items} keyExtractor={(n) => n.id}
        contentContainerStyle={{ padding: space.lg, gap: space.md, paddingBottom: insets.bottom + space.lg }}
        ListEmptyComponent={<Empty testID="notifications-empty" icon="notifications-off-outline" title="All quiet on the bench" />}
        renderItem={({ item }) => (
          <Card testID={`notification-${item.id}`} onPress={() => readOne(item.id)} style={!item.read ? { borderColor: colors.brandSecondary } : undefined}>
            <View style={[s.row, { alignItems: "flex-start" }]}>
              <Ionicons name={(ICONS[item.kind] ?? "information-circle-outline") as any} size={20} color={colors.brandPrimary} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={s.h3}>{item.title}</Text>
                <Text style={s.muted}>{item.body}</Text>
                <Text style={[s.muted, { fontSize: 12 }]}>{new Date(item.created_at).toLocaleString()}</Text>
              </View>
              {!item.read && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.brandPrimary, marginTop: 6 }} />}
            </View>
          </Card>
        )} />
    </View>
  );
}
