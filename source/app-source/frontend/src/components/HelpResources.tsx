import { Linking, Platform, Text, View } from "react-native";
import { useTheme } from "@/src/theme";
import { Button, Card, space, useStyles } from "@/src/ui";

// Free, confidential, 24/7 help lines, each opened the way the service asks to be contacted.
// Numbers checked December 2026 against azdhs.gov/youthmentalhealth, 988lifeline.org and crisistextline.org.
const sms = (num: string, body?: string) =>
  body ? `sms:${num}${Platform.OS === "ios" ? "&" : "?"}body=${encodeURIComponent(body)}` : `sms:${num}`;

export const HELP_LINES: { name: string; who: string; actions: { label: string; url: string; icon: string }[] }[] = [
  { name: "Emergency: 911", who: "If you or anyone else is in danger right now.",
    actions: [{ label: "Call 911", url: "tel:911", icon: "call" }] },
  { name: "988 Suicide & Crisis Lifeline", who: "Anyone who is struggling or worried about someone. Free, 24/7.",
    actions: [
      { label: "Call 988", url: "tel:988", icon: "call" },
      { label: "Text 988", url: sms("988"), icon: "chatbubble" },
      { label: "Chat online", url: "https://988lifeline.org/chat", icon: "globe-outline" },
    ] },
  { name: "Teen Lifeline (Arizona)", who: "Teens helping teens. Call or text 602-248-8336, 24/7.",
    actions: [
      { label: "Call", url: "tel:6022488336", icon: "call" },
      { label: "Text", url: sms("6022488336"), icon: "chatbubble" },
    ] },
  { name: "Crisis Text Line", who: "Text HOME to 741741 to reach a trained counselor, 24/7.",
    actions: [{ label: "Text HOME to 741741", url: sms("741741", "HOME"), icon: "chatbubble" }] },
  { name: "The Trevor Project", who: "For LGBTQ+ young people. Call 1-866-488-7386 or text 678-678, 24/7.",
    actions: [
      { label: "Call", url: "tel:18664887386", icon: "call" },
      { label: "Text", url: sms("678678"), icon: "chatbubble" },
    ] },
];

export function HelpResources({ intro = true }: { intro?: boolean }) {
  const s = useStyles();
  const { colors } = useTheme();
  return (
    <View style={{ gap: space.md }} testID="help-resources">
      {intro ? (
        <Text style={s.body}>
          The fastest help is a real person near you: tell your instructor or another adult you trust. These lines are free,
          private and open all day and night. Tap to call or text.
        </Text>
      ) : null}
      {HELP_LINES.map((h) => (
        <Card key={h.name} style={{ gap: space.sm, borderLeftWidth: 4, borderLeftColor: colors.brandPrimary }} testID={`help-line-${h.name}`}>
          <Text style={s.h3}>{h.name}</Text>
          <Text style={s.muted}>{h.who}</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.sm }}>
            {h.actions.map((a) => (
              <Button key={a.url} title={a.label} icon={a.icon} variant={a.url === "tel:911" ? "danger" : "primary"}
                onPress={() => Linking.openURL(a.url).catch(() => {})} testID={`help-action-${a.url}`} />
            ))}
          </View>
        </Card>
      ))}
    </View>
  );
}
