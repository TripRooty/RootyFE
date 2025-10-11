// app/(tab)/home/_layout.tsx
import { Stack } from 'expo-router';
export default function HomeStack() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
        fullScreenGestureEnabled: true, // iOS 전용: 화면 어디서든 스와이프
      }}
    />
  );
}
