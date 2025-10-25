// /app/(tab)/travel/index.tsx

import React, { useState, useCallback } from "react";
import { ScrollView, View, FlatList, Text } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Header from "../../Header";
import TripCard, { TripCardProps } from "../../../components/TripCard";

const MOCK: TripCardProps[] = [
  {
    coverUri:
      "https://storage.googleapis.com/dotdot-bucket/profiles/2fe37e4d-7804-4228-8fb5-81320d56086c",
    title: "도쿄 여행",
    startDate: "2025-08-21", // '2025.08.21' 이나 new Date(...) 혹은 타임스탬프
    endDate: "2025-08-23",
    daysText: "3 days",
    userAvatar:
      "https://storage.googleapis.com/dotdot-bucket/5612843d-1bd6-4e23-bbdd-0dcb15210046",
    userName: "닉네임",
    destinationsCount: 15,
    scraped: false,
  },
  {
    coverUri:
      "https://storage.googleapis.com/dotdot-bucket/profiles/2fe37e4d-7804-4228-8fb5-81320d56086c",
    title: "도쿄 여행",
    startDate: "2025-08-21",
    endDate: "2025-08-23",
    daysText: "3 days",
    userAvatar:
      "https://storage.googleapis.com/dotdot-bucket/5612843d-1bd6-4e23-bbdd-0dcb15210046",
    userName: "닉네임",
    destinationsCount: 15,
    scraped: false,
  },
  {
    coverUri: "",
    title: "오사카 3박4일",
    startDate: "2025-08-21",
    endDate: "2025-08-23",
    daysText: "4 days",
    userName: "고양이 귀여워",
    destinationsCount: 12,
    scraped: true,
  },
];

export default function MytravelPage() {
  const insets = useSafeAreaInsets();
  const [data, setData] = useState<TripCardProps[]>(MOCK);

  const toggleScrap = useCallback((idx: number) => {
    setData((prev) =>
      prev.map((it, i) => (i === idx ? { ...it, scraped: !it.scraped } : it))
    );
  }, []);
  return (
    <>
      {/* 내 여행은 홈과 동일 헤더(로고+검색) 사용 */}
      <Header variant="home" />

      <FlatList
        style={{ backgroundColor: "#fff" }}
        contentContainerStyle={{
          paddingTop: 15,
          paddingHorizontal: 20,
          paddingBottom: Math.max(insets.bottom, 16) + 64,
        }}
        data={data}
        keyExtractor={(_, i) => `trip-${i}`}
        ItemSeparatorComponent={() => <View className="h-2" />}
        renderItem={({ item, index }) => (
          <TripCard
            {...item}
            onPress={() => {
              // 상세 화면으로 이동 로직 (예: router.push(`/trip/${id}`))
            }}
            onToggleScrap={() => toggleScrap(index)}
          />
        )}
      />
    </>
  );
}
