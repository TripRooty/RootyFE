import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ 
        headerShown: false,
        fullScreenGestureEnabled: true, // ios 스와이프 뒤로가기 
      }}/>
  )
}