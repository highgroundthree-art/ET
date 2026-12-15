import { useState } from "react";
import { Text, View, useWindowDimensions } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Button, Ionicons, font, makeStylesOnboarding, space } from "@/src/onboarding-styles";
import { storage } from "@/src/utils/storage";

const STEPS = [
  { icon: "chatbubble-ellipses-outline", title: "Your words first.", body: "Mr. Ellis starts from how you explain it, then builds one reasoning step at a time. No answer keys here." },
  { icon: "speedometer-outline", title: "Rate it before you commit.", body: "Before locking in an answer you'll rate your confidence 1 to 5. Over time you learn when to trust your gut." },
  { icon: "shield-checkmark-outline", title: "Your data, your call.", body: "Choose what your instructor sees, keep or erase transcripts, and turn messages on or off any time." },
];

export default function Onboarding() {
  const s = makeStylesOnboarding();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [i, setI] = useState(0);
  const step = STEPS[i];
  const finish = async () => { await storage.setItem("mrellis_onboarded", true); router.replace("/register"); };

  return (
    <View style={s.root} testID="onboarding-screen">
      <Image source={{ uri: "https://images.pexels.com/photos/32702892/pexels-photo-32702892.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940" }}
        style={{ position: "absolute", width: "100%", height }} contentFit="cover" />
      <LinearGradient colors={["rgba(41,37,36,0.1)", "rgba(41,37,36,0.75)", "rgba(41,37,36,0.97)"]} style={{ position: "absolute", width: "100%", height }} />
      <View style={[s.top, { paddingTop: insets.top + space.lg }]}>
        <Text style={s.brand}>MR. ELLIS, CTE</Text>
        <Text testID="onboarding-skip-button" onPress={finish} style={s.skip}>Skip</Text>
      </View>
      <View style={[s.bottom, { paddingBottom: insets.bottom + space.lg }]}>
        <Animated.View key={i} entering={FadeInDown.duration(400)} style={{ gap: space.md }}>
          <Ionicons name={step.icon as any} size={32} color={s.light.color as string} />
          <Text style={s.title} testID="onboarding-title">{step.title}</Text>
          <Text style={s.body}>{step.body}</Text>
        </Animated.View>
        <View style={s.dots}>{STEPS.map((_, k) => <View key={k} style={[s.dot, k === i && s.dotActive]} />)}</View>
        <Button testID="onboarding-next-button" title={i < STEPS.length - 1 ? "Next" : "Get started"}
          onPress={() => (i < STEPS.length - 1 ? setI(i + 1) : finish())} />
        <Text testID="onboarding-signin-link" style={[s.skip, { textAlign: "center", fontSize: font.base }]}
          onPress={async () => { await storage.setItem("mrellis_onboarded", true); router.replace("/login"); }}>
          I already have an account
        </Text>
      </View>
    </View>
  );
}
