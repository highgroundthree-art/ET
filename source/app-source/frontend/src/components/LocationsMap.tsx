import { useState } from "react";
import { View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LocationCard, type Loc } from "@/src/components/LocationCard";
import { useTheme } from "@/src/theme";
import { space } from "@/src/ui";

export default function LocationsMap({ locations }: { locations: Loc[] }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [sel, setSel] = useState<Loc | null>(locations[0] ?? null);
  const lat = locations.reduce((a, l) => a + l.lat, 0) / (locations.length || 1);
  const lng = locations.reduce((a, l) => a + l.lng, 0) / (locations.length || 1);
  return (
    <View style={{ flex: 1 }} testID="locations-map">
      <MapView style={{ flex: 1 }} initialRegion={{ latitude: lat || 40, longitude: lng || -82, latitudeDelta: 5, longitudeDelta: 5 }}>
        {locations.map((l) => (
          <Marker key={l.id} coordinate={{ latitude: l.lat, longitude: l.lng }} title={l.name} pinColor={colors.brandPrimary} onPress={() => setSel(l)} />
        ))}
      </MapView>
      {sel && <View style={{ position: "absolute", left: space.lg, right: space.lg, bottom: insets.bottom + space.lg }}><LocationCard l={sel} /></View>}
    </View>
  );
}
