// app.config.ts
import "dotenv/config";
import type { ExpoConfig, ConfigContext } from "@expo/config";
import base from "./app.json";

export default ({ config }: ConfigContext): ExpoConfig => {
  // app.json의 expo 블록을 베이스로 사용
  const expo = (base as any).expo as ExpoConfig;

  // plugins: 기존 값 보존 + secure-store 중복 방지 추가
  const basePlugins = Array.isArray(expo.plugins) ? expo.plugins : [];
  const plugins = basePlugins.includes("expo-secure-store")
    ? basePlugins
    : [...basePlugins, "expo-secure-store"];

  const ios: ExpoConfig["ios"] = {
    ...expo.ios,
    // 없을 때만 기본값 적용
    bundleIdentifier: expo.ios?.bundleIdentifier ?? "com.triprooty.app",
    config: {
      ...expo.ios?.config,
      // env가 있을 때만 덮어쓰기 (없으면 기존값 보존)
      ...(process.env.GOOGLE_MAPS_API_KEY
        ? { googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY }
        : {}),
    },
  };

  const android: ExpoConfig["android"] = {
    ...expo.android,
    // 없을 때만 기본값 적용
    package: expo.android?.package ?? "com.triprooty.app",
    config: {
      ...expo.android?.config,
      // Expo(react-native-maps) 기준: android.config.googleMaps.apiKey
      ...(process.env.ANDROID_GOOGLE_MAPS_API_KEY
        ? { googleMaps: { apiKey: process.env.ANDROID_GOOGLE_MAPS_API_KEY } }
        : {}),
    },
  };

  const extra = {
    ...expo.extra,
    // 우선순위: env > 기존값 > 디폴트
    apiBaseUrl:
      process.env.API_BASE_URL ??
      (expo.extra as any)?.apiBaseUrl ??
      "https://api.dev.triprooty.com",
  };

  return {
    ...expo,
    plugins,
    ios,
    android,
    extra,
  };
};
