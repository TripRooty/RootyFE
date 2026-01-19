import { useEffect } from "react";
import { useRouter } from "expo-router";
import { useAuth } from "@/providers/AuthProvider";

export default function AppIndexRedirect() {
  const router = useRouter();
  const { status } = useAuth();

  useEffect(() => {
    if (status === "loading") return;
    if (status === "signedIn") router.replace("/(tab)/home");
    else router.replace("/auth");
  }, [status, router]);

  return null;
}
