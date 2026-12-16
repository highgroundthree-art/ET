import { Platform } from "react-native";
import { Redirect, Tabs } from "expo-router";
import { NativeTabs } from "expo-router/unstable-native-tabs";
import { useAuth } from "@/src/auth";
import { usesNativeTabs } from "@/src/navigation";
import { useTheme } from "@/src/theme";
import { Ionicons } from "@/src/ui";

export default function TabsLayout() {
  const { user, loading } = useAuth();
  const { colors } = useTheme();
  if (!loading && !user) return <Redirect href="/login" />;
  const staff = user?.role !== "student";

  if (usesNativeTabs) {
    return (
      <NativeTabs tintColor={colors.brandPrimary}>
        <NativeTabs.Trigger name="index"><NativeTabs.Trigger.Icon sf="bolt.fill" /><NativeTabs.Trigger.Label>Tutor</NativeTabs.Trigger.Label></NativeTabs.Trigger>
        <NativeTabs.Trigger name="progress"><NativeTabs.Trigger.Icon sf="chart.bar.fill" /><NativeTabs.Trigger.Label>{staff ? "Dashboard" : "Progress"}</NativeTabs.Trigger.Label></NativeTabs.Trigger>
        {staff && <NativeTabs.Trigger name="inbox"><NativeTabs.Trigger.Icon sf="tray.fill" /><NativeTabs.Trigger.Label>Inbox</NativeTabs.Trigger.Label></NativeTabs.Trigger>}
        <NativeTabs.Trigger name="more"><NativeTabs.Trigger.Icon sf="ellipsis.circle.fill" /><NativeTabs.Trigger.Label>More</NativeTabs.Trigger.Label></NativeTabs.Trigger>
      </NativeTabs>
    );
  }

  const icon = (name: string) => ({ color, focused }: { color: string; focused: boolean }) =>
    <Ionicons name={(focused ? name : `${name}-outline`) as any} size={22} color={color} />;
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.onSurface,
      tabBarInactiveTintColor: colors.muted,
      tabBarStyle: { backgroundColor: colors.surfaceSecondary, borderTopColor: colors.border, ...(Platform.OS === "web" ? { height: 64 } : {}) },
      tabBarItemStyle: { alignSelf: "center" },
      tabBarLabelStyle: { fontSize: 12, fontWeight: "600" },
    }}>
      <Tabs.Screen name="index" options={{ title: "Tutor", tabBarIcon: icon("flash"), tabBarButtonTestID: "tab-tutor" } as any} />
      <Tabs.Screen name="progress" options={{ title: staff ? "Dashboard" : "Progress", tabBarIcon: icon("bar-chart"), tabBarButtonTestID: "tab-progress" } as any} />
      <Tabs.Screen name="inbox" options={{ title: "Inbox", href: staff ? undefined : null, tabBarIcon: icon("file-tray"), tabBarButtonTestID: "tab-inbox" } as any} />
      <Tabs.Screen name="more" options={{ title: "More", tabBarIcon: icon("ellipsis-horizontal-circle"), tabBarButtonTestID: "tab-more" } as any} />
    </Tabs>
  );
}
