import "react-native-reanimated"
import { Stack } from "expo-router";
import FontProvider from "../providers/FontProvider";
import "../global.css"

export default function RootLayout() {
  return (
    <FontProvider>
      <Stack screenOptions={{ headerShown: false }}/>
    </FontProvider>
  );
}
