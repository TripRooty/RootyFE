import { router } from "expo-router";
import React from "react";
import { View, Text, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import FontProvider from "../providers/FontProvider";
import "../global.css";
export default function StartScreen() {
  const insets = useSafeAreaInsets();

  return (
    <FontProvider>
      <SafeAreaView style={{ flex: 1 }}>
        {/* 상단 그라디언트 */}
        <LinearGradient
          colors={['#EAF2FF', '#FFFFFF']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 220 }}
        />

        {/* 전체 영역 분리: 위쪽은 로고 중앙, 아래는 버튼 */}
        <View className="flex-1 justify-between">
          {/* 로고 섹션 (세로 중앙 정렬) */}
          <View className="flex-1 items-center justify-center px-8">
            <Text className="text-foreground text-center font-paper text-[18px] leading-[26px]">
              편리한 여행 계획은
            </Text>
            <Text className="mt-1 text-center font-paperBlack text-[42px] leading-[48px] text-point">
              TripRooty
            </Text>
          </View>

          {/* 하단 버튼들 */}
          <View className="w-full gap-4 px-8" style={{ paddingBottom: insets.bottom + 16 }}>
            <Pressable
              className="h-12 items-center justify-center rounded-2xl bg-point shadow"
              onPress={() => {router.push("/(tab)/home")}} 
            >
              <Text className="font-paperSemiBold text-[16px] text-white">시작하기</Text>
            </Pressable>

            <Pressable
              className="h-12 items-center justify-center rounded-2xl border border-point"
              onPress={() => {}}>
              <Text className="font-paperSemiBold text-[16px] text-point">로그인 하기</Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </FontProvider>
  );
}
