import { ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/src/auth";
import { usesNativeTabs } from "@/src/navigation";
import { useTheme } from "@/src/theme";
import { Button, Card, Ionicons, space, useStyles } from "@/src/ui";

const LINKS = [
  { href: "/bookings", icon: "calendar-outline", title: "Book instructor support", body: "Schedule a 1-hour session" },
  { href: "/locations", icon: "location-outline", title: "Program locations", body: "Approved training sites" },
  { href: "/shop", icon: "bag-outline", title: "Shop & plans", body: "Subscriptions and support blocks" },
  { href: "/privacy", icon: "shield-checkmark-outline", title: "Privacy controls", body: "What's shared and saved" },
];

export default function More() {
  const s = useStyles();
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  return (
    <View style={s.screen}>
      <ScrollView contentContainerStyle={{ padding: space.lg, paddingTop: insets.top + space.lg, paddingBottom: (usesNativeTabs ? insets.bottom : 0) + space.xl, gap: space.md }}>
        <Card style={{ gap: space.xs }} testID="profile-card">
          <Text style={s.h2}>{user?.name}</Text>
          <Text style={s.muted}>{user?.email}</Text>
          <View style={[s.pill, { marginTop: space.sm }]}><Text style={s.pillText} testID="profile-role">{user?.role}</Text></View>
        </Card>
        {LINKS.map((l) => (
          <Card key={l.href} testID={`more-link-${l.href.slice(1)}`} onPress={() => router.push(l.href as any)}>
            <View style={s.row}>
              <Ionicons name={l.icon as any} size={22} color={colors.brandPrimary} />
              <View style={{ flex: 1 }}><Text style={s.h3}>{l.title}</Text><Text style={s.muted}>{l.body}</Text></View>
              <Ionicons name="chevron-forward" size={18} color={colors.muted} />
            </View>
          </Card>
        ))}
        <Button testID="logout-button" variant="secondary" icon="log-out-outline" title="Sign out" onPress={async () => { await logout(); router.replace("/login"); }} />
      </ScrollView>
    </View>
  );
}
