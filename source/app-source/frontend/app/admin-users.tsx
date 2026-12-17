import { useEffect, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api } from "@/src/api";
import { useAuth } from "@/src/auth";
import { useTheme } from "@/src/theme";
import { Card, Header, radius, space, useStyles } from "@/src/ui";

const ROLES = ["student", "instructor", "admin"] as const;

export default function AdminUsers() {
  const s = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [err, setErr] = useState("");
  const load = () => api("/admin/users").then(setUsers).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);
  const setRole = async (id: string, role: string) => {
    try { await api(`/admin/users/${id}/role`, { method: "PUT", body: { role } }); load(); } catch (e: any) { setErr(e.message); }
  };
  return (
    <View style={s.screen}>
      <Header title="Users & roles" back />
      <FlatList data={users} keyExtractor={(u) => u.id}
        contentContainerStyle={{ padding: space.lg, gap: space.md, paddingBottom: insets.bottom + space.lg }}
        ListHeaderComponent={err ? <Text style={s.error}>{err}</Text> : undefined}
        renderItem={({ item }) => (
          <Card testID={`admin-user-${item.id}`} style={{ gap: space.sm }}>
            <Text style={s.h3}>{item.name}</Text>
            <Text style={s.muted}>{item.email}</Text>
            <View style={{ flexDirection: "row", gap: space.sm }}>
              {ROLES.map((r) => {
                const active = item.role === r;
                return (
                  <Pressable key={r} testID={`role-${item.id}-${r}`} disabled={item.id === user?.id} onPress={() => setRole(item.id, r)}
                    style={{ height: 36, paddingHorizontal: space.md, borderRadius: radius.pill, justifyContent: "center", borderWidth: 1,
                      borderColor: active ? colors.brandPrimary : colors.borderStrong, backgroundColor: active ? colors.brandPrimary : colors.surfaceSecondary }}>
                    <Text style={{ color: active ? colors.onBrandPrimary : colors.onSurface, fontWeight: "600" }}>{r}</Text>
                  </Pressable>
                );
              })}
            </View>
          </Card>
        )} />
    </View>
  );
}
