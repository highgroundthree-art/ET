import { Linking, Platform, Text } from "react-native";
import { Button, Card, space, useStyles } from "@/src/ui";

export type Loc = { id: string; name: string; address: string; lat: number; lng: number; hours: string };

function openDirections(l: Loc) {
  const q = encodeURIComponent(l.address);
  Linking.openURL(Platform.OS === "ios" ? `http://maps.apple.com/?q=${q}` : `https://www.google.com/maps/search/?api=1&query=${q}`);
}

export function LocationCard({ l }: { l: Loc }) {
  const s = useStyles();
  return (
    <Card testID={`location-${l.id}`} style={{ gap: space.xs }}>
      <Text style={s.h3}>{l.name}</Text>
      <Text style={s.muted}>{l.address}</Text>
      <Text style={s.muted}>{l.hours}</Text>
      <Button testID={`location-directions-${l.id}`} variant="secondary" icon="navigate-outline" title="Directions" onPress={() => openDirections(l)} style={{ marginTop: space.sm }} />
    </Card>
  );
}
