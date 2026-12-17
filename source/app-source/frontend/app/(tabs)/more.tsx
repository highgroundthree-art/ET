import { ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/src/auth";
import { usesNativeTabs } from "@/src/navigation";
import { useTheme } from "@/src/theme";
import { Button, Card, Ionicons, space, useStyles } from "@/src/ui";

// Bookings, locations and the shop are hidden for the classroom pilot (screens kept for later).
const LINKS = [
  { href: "/help", icon: "heart-outline", title: "Get help now", body: "Talk to someone: 988, Teen Lifeline, 911. Tap to call or text." },
  { href: "/privacy", icon: "shield-checkmark-outline", title: "Privacy controls", body: "What's saved, and erase your history" },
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
          <Text style={s.h2}>{user?.role === "student" ? "Anonymous student" : user?.name}</Text>
          {user?.email ? <Text style={s.muted}>{user.email}</Text> : <Text style={s.muted}>No name or email is stored.</Text>}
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
        {user?.role === "student"
          ? <Button testID="staff-signin-button" variant="ghost" icon="key-outline" title="Instructor sign in" onPress={() => router.push("/login")} />
          : <Button testID="logout-button" variant="secondary" icon="log-out-outline" title="Sign out" onPress={async () => { await logout(); router.replace("/register"); }} />}
      </ScrollView>
    </View>
  );
}
