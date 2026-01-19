import "react-native-reanimated"
import { Slot } from "expo-router";
import FontProvider from "@/providers/FontProvider";
import { KeyboardProvider } from "react-native-keyboard-controller";
import "@/global.css"
import TRQueryProvider from "@/providers/TRQueryProvider";
import { AuthProvider } from "@/providers/AuthProvider";
import { ToastProvider } from "@/providers/ToastProvider";

export default function RootLayout() {
  return (
    <AuthProvider>
      <ToastProvider>
        <TRQueryProvider>
          <KeyboardProvider>
            <FontProvider>
              <ToastProvider>
                <Slot/>
              </ToastProvider>
            </FontProvider>
          </KeyboardProvider>
        </TRQueryProvider>
      </ToastProvider>
    </AuthProvider>
  );
}
