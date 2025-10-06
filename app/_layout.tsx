import { Slot } from "expo-router";
import FontProvider from "../providers/FontProvider";

export default function RootLayout() {
  return (
    <FontProvider>
      <Slot />
    </FontProvider>
  );
}
