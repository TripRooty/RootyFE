// app/(tab)/profile/_layout.tsx
import { Stack } from 'expo-router';

// index를 초기 화면으로 고정
export const unstable_settings = {
  initialRouteName: "index",
};

export default function ProfileStack() {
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
