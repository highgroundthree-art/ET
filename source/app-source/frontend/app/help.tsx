import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HelpResources } from "@/src/components/HelpResources";
import { Header, space, useStyles } from "@/src/ui";

export default function Help() {
  const s = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <View style={s.screen} testID="help-screen">
      <Header title="Get help now" subtitle="Free, private, 24/7" back />
      <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: insets.bottom + space.xl }}>
        <HelpResources />
      </ScrollView>
    </View>
  );
}
