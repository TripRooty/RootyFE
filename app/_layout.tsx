import "react-native-reanimated"
import { Stack } from "expo-router";
import FontProvider from "../providers/FontProvider";
import { KeyboardProvider } from "react-native-keyboard-controller";
import "../global.css"

export default function RootLayout() {
  return (
    <KeyboardProvider>
      <FontProvider>
        <Stack screenOptions={{ 
          headerShown: false,
          fullScreenGestureEnabled: true, // ios 스와이프 뒤로가기 
        }}/>
      </FontProvider>
    </KeyboardProvider>
  );
}
