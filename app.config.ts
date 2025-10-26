// app.config.ts
import "dotenv/config";
import type { ExpoConfig, ConfigContext } from "@expo/config";
import base from "./app.json";

export default ({ config }: ConfigContext): ExpoConfig => {
  // app.json의 expo 블록을 베이스로 가져오고, iOS 지도 키만 env로 덮어쓰기
  const expo = (base as any).expo as ExpoConfig;

  return {
    ...expo,
    ios: {
      ...expo.ios,
      // app.json의 bundleIdentifier를 그대로 사용(없다면 기본값)
      bundleIdentifier: expo.ios?.bundleIdentifier ?? "com.TripRooty.app",
      config: {
        ...expo.ios?.config,
        // ✅ 빌드타임에 실제 키를 주입 (문자열 "process.env..." 아님)
        googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY ?? "",
      },
    },
  };
};
