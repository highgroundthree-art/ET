import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/src/auth";
import { Loading } from "@/src/ui";
import { storage } from "@/src/utils/storage";

export default function Index() {
  const { user, loading } = useAuth();
  const [seen, setSeen] = useState<boolean | null>(null);
  useEffect(() => { storage.getItem("mrellis_onboarded", false).then((v) => setSeen(!!v)); }, []);
  if (loading || seen === null) return <Loading />;
  if (user) return <Redirect href="/(tabs)" />;
  return <Redirect href={seen ? "/register" : "/onboarding"} />;
}
