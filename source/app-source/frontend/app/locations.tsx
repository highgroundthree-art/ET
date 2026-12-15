import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { api } from "@/src/api";
import LocationsMap from "@/src/components/LocationsMap";
import type { Loc } from "@/src/components/LocationCard";
import { Header, Loading, space, useStyles } from "@/src/ui";

export default function Locations() {
  const s = useStyles();
  const [locs, setLocs] = useState<Loc[] | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => { api("/locations").then(setLocs).catch((e) => setErr(e.message)); }, []);
  return (
    <View style={s.screen}>
      <Header title="Program locations" subtitle="Approved pre-apprenticeship sites" back />
      {err ? <Text style={[s.error, { padding: space.lg }]}>{err}</Text> : !locs ? <Loading /> : <LocationsMap locations={locs} />}
    </View>
  );
}
