import { Stack } from "expo-router";

export default function AddLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false, // Header는 직접 커스텀하니까 숨김
      }}
    />
  );
}
