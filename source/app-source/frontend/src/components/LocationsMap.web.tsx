import { ScrollView } from "react-native";
import { LocationCard, type Loc } from "@/src/components/LocationCard";
import { space } from "@/src/ui";

export default function LocationsMap({ locations }: { locations: Loc[] }) {
  return (
    <ScrollView testID="locations-list" contentContainerStyle={{ padding: space.lg, gap: space.md, maxWidth: 720, width: "100%", alignSelf: "center" }}>
      {locations.map((l) => <LocationCard key={l.id} l={l} />)}
    </ScrollView>
  );
}
