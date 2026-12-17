import React from "react";
import { ActivityIndicator, Modal, Pressable, StyleProp, Text, TextInput, TextInputProps, View, ViewStyle } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Ionicons from "@react-native-vector-icons/ionicons";
import { makeStyles, useTheme } from "@/src/theme";

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 };
export const radius = { sm: 6, md: 12, lg: 20, pill: 999 };
export const font = { sm: 12, base: 14, lg: 16, xl: 20, xxl: 24, display: 32 };
export { Ionicons };

export function Button({ title, onPress, variant = "primary", loading, disabled, icon, testID, style }: {
  title: string; onPress?: () => void; variant?: "primary" | "secondary" | "ghost" | "danger"; loading?: boolean;
  disabled?: boolean; icon?: any; testID?: string; style?: StyleProp<ViewStyle>;
}) {
  const s = useStyles();
  const { colors } = useTheme();
  const bg = { primary: colors.brandPrimary, secondary: colors.surfaceTertiary, ghost: "transparent", danger: colors.error }[variant];
  const fg = { primary: colors.onBrandPrimary, secondary: colors.onSurfaceTertiary, ghost: colors.brandPrimary, danger: colors.onError }[variant];
  return (
    <Pressable testID={testID} onPress={onPress} disabled={disabled || loading}
      style={({ pressed }) => [s.btn, { backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }, style]}>
      {loading ? <ActivityIndicator color={fg} /> : (
        <View style={s.row}>
          {icon ? <Ionicons name={icon} size={18} color={fg} /> : null}
          <Text style={[s.btnText, { color: fg }]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

export function Card({ children, style, onPress, testID }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; testID?: string }) {
  const s = useStyles();
  if (onPress) return <Pressable testID={testID} onPress={onPress} style={({ pressed }) => [s.card, { opacity: pressed ? 0.9 : 1 }, style]}>{children}</Pressable>;
  return <View testID={testID} style={[s.card, style]}>{children}</View>;
}

export function Field({ label, testID, ...props }: TextInputProps & { label: string; testID?: string }) {
  const s = useStyles();
  const { colors } = useTheme();
  return (
    <View style={{ gap: space.xs }}>
      <Text style={s.label}>{label}</Text>
      <TextInput testID={testID} placeholderTextColor={colors.muted} style={s.input} {...props} />
    </View>
  );
}

export function Header({ title, subtitle, back, right }: { title: string; subtitle?: string; back?: boolean; right?: React.ReactNode }) {
  const s = useStyles();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  return (
    <View style={[s.header, { paddingTop: insets.top + space.sm }]}>
      <View style={s.row}>
        {back ? (
          <Pressable testID="header-back-button" onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} style={s.iconBtn} hitSlop={8}>
            <Ionicons name="chevron-back" size={24} color={colors.onSurface} />
          </Pressable>
        ) : null}
        <View style={{ flex: 1 }}>
          <Text style={s.headerTitle} numberOfLines={1}>{title}</Text>
          {subtitle ? <Text style={s.muted} numberOfLines={1}>{subtitle}</Text> : null}
        </View>
        {right}
      </View>
    </View>
  );
}

export function Empty({ icon, title, body, testID }: { icon: any; title: string; body?: string; testID?: string }) {
  const s = useStyles();
  const { colors } = useTheme();
  return (
    <View testID={testID} style={s.empty}>
      <Ionicons name={icon} size={36} color={colors.muted} />
      <Text style={s.emptyTitle}>{title}</Text>
      {body ? <Text style={[s.muted, { textAlign: "center" }]}>{body}</Text> : null}
    </View>
  );
}

export function Sheet({ visible, onClose, children, testID }: { visible: boolean; onClose: () => void; children: React.ReactNode; testID?: string }) {
  const s = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={s.backdrop} onPress={onClose} testID={`${testID}-backdrop`} />
      <View testID={testID} style={[s.sheet, { paddingBottom: insets.bottom + space.lg }]}>
        <View style={s.grabber} />
        {children}
      </View>
    </Modal>
  );
}

export function Loading() {
  const { colors } = useTheme();
  return <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: space.xl }}><ActivityIndicator color={colors.brandPrimary} /></View>;
}

export const useStyles = makeStyles((c) => ({
  screen: { flex: 1, backgroundColor: c.surface },
  row: { flexDirection: "row", alignItems: "center", gap: space.sm },
  btn: { minHeight: 50, borderRadius: radius.md, paddingHorizontal: space.lg, alignItems: "center", justifyContent: "center" },
  btnText: { fontSize: font.lg, fontWeight: "600" },
  card: { backgroundColor: c.surfaceSecondary, borderRadius: radius.md, padding: space.lg, borderWidth: 1, borderColor: c.border,
    shadowColor: c.onSurface, shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1 },
  label: { fontSize: font.base, fontWeight: "600", color: c.onSurfaceSecondary },
  input: { minHeight: 50, borderRadius: radius.md, borderWidth: 1, borderColor: c.borderStrong, backgroundColor: c.surfaceSecondary,
    paddingHorizontal: space.md, fontSize: font.lg, color: c.onSurface },
  header: { backgroundColor: c.surface, paddingHorizontal: space.lg, paddingBottom: space.md, borderBottomWidth: 1, borderBottomColor: c.divider },
  headerTitle: { fontSize: font.xl, fontWeight: "700", color: c.onSurface, letterSpacing: -0.3 },
  iconBtn: { width: 44, height: 44, alignItems: "center", justifyContent: "center", marginLeft: -space.sm },
  muted: { fontSize: font.base, color: c.muted, lineHeight: 20 },
  body: { fontSize: font.lg, color: c.onSurface, lineHeight: 24 },
  h2: { fontSize: font.xl, fontWeight: "700", color: c.onSurface, letterSpacing: -0.3 },
  h3: { fontSize: font.lg, fontWeight: "600", color: c.onSurface },
  overline: { fontSize: font.sm, fontWeight: "700", color: c.brandPrimary, letterSpacing: 1.2, textTransform: "uppercase" },
  empty: { alignItems: "center", gap: space.sm, padding: space.xxl },
  emptyTitle: { fontSize: font.lg, fontWeight: "600", color: c.onSurface },
  backdrop: { flex: 1, backgroundColor: "rgba(28,25,23,0.45)" },
  sheet: { backgroundColor: c.surfaceSecondary, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: space.xl, gap: space.lg },
  grabber: { alignSelf: "center", width: 40, height: 4, borderRadius: 2, backgroundColor: c.borderStrong, marginTop: -space.sm },
  error: { fontSize: font.base, color: c.error },
  pill: { paddingHorizontal: space.md, height: 28, borderRadius: radius.pill, backgroundColor: c.brandTertiary, alignItems: "center", justifyContent: "center", alignSelf: "flex-start" },
  pillText: { fontSize: font.sm, fontWeight: "600", color: c.onBrandTertiary },
}));
