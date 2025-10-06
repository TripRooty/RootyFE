import { PropsWithChildren, useEffect } from "react";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { View } from "react-native";
import { paperlogyFonts } from "../assets/fonts/paperlogy"

SplashScreen.preventAutoHideAsync();

export default function FontProvider({ children }: PropsWithChildren) {
  const [loaded] = useFonts({ ...paperlogyFonts });

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return <View style={{ flex: 1 }} />;

  return <>{children}</>;
}
