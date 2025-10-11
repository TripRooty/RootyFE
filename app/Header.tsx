// app/Header.tsx
<<<<<<< HEAD
import React from "react";
import { View, Text, Pressable, Platform } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useRouter, Link, Href } from "expo-router";
import { ChevronLeft, User as UserIcon } from "lucide-react-native";
import { colors } from "@/lib/theme";
import SearchBar from "@/components/ui/SearchBar";
=======
import React from 'react';
import { View, Text, Pressable, Platform } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, Link } from 'expo-router';
import { ChevronLeft, User as UserIcon } from 'lucide-react-native';
import { colors } from '../lib/theme';
import SearchBar from '../components/SearchBar';
>>>>>>> ded85b9 (feat : 뒤로가기 및 헤더&메뉴바)

type HeaderProps = {
  variant?: "home" | "title" | "search";
  title?: string;
  /** title 색상을 고릅니다: 'brand' = 파란색(홈 로고 스타일), 'dark' = 검정 */
<<<<<<< HEAD
  titleTone?: "brand" | "dark";
=======
  titleTone?: 'brand' | 'dark';
>>>>>>> ded85b9 (feat : 뒤로가기 및 헤더&메뉴바)
  showBack?: boolean;
  backHref?: Href;
  right?: React.ReactNode;
  searchValue?: string;
  onChangeSearch?: (t: string) => void;
  onSubmitSearch?: (t: string) => void;
  placeholder?: string;
};

export default function Header({
  variant = "home",
  title,
<<<<<<< HEAD
  titleTone = "brand", // 기본은 파란색 브랜드 톤
=======
  titleTone = 'brand', // 기본은 파란색 브랜드 톤
>>>>>>> ded85b9 (feat : 뒤로가기 및 헤더&메뉴바)
  showBack = false,
  backHref,
  right,
  searchValue,
  onChangeSearch,
  onSubmitSearch,
<<<<<<< HEAD
  placeholder = "목적지 또는 여행 루트를 검색하세요",
=======
  placeholder = '목적지 또는 여행 루트를 검색하세요',
>>>>>>> ded85b9 (feat : 뒤로가기 및 헤더&메뉴바)
}: HeaderProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const handleBack = () =>
    backHref ? router.replace(backHref) : router.back();

  const topPad = Platform.select({
    ios: Math.max(2, insets.top - 90),
    android: Math.max(8, insets.top - 8),
    default: 8,
  });

  // 홈 로고와 동일한 타이틀 스타일(폰트/사이즈), 색상만 토글
  const titleClass =
    titleTone === "brand"
      ? "font-paperBold text-[24px] leading-[30px] text-point"
      : "font-paperXBold text-[24px] leading-[30px] text-rooty-900";

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={{ paddingTop: topPad }}
      className="border-b border-rooty-300 bg-white"
    >
      <View className="px-5 pb-3 pt-2">
        <View className="flex-row items-center justify-between">
          {showBack ? (
            <Pressable
              className="h-10 w-10 items-center justify-center rounded-full"
              onPress={handleBack}
              accessibilityLabel="뒤로가기"
            >
              <ChevronLeft
                size={22}
                color={colors.rooty900}
                strokeWidth={2.5}
              />
            </Pressable>
          ) : (
            <View className="w-10" />
          )}

          <View className="flex-1 items-center">
            {variant === "home" && (
              <Text className="font-paperBlack text-[26px] leading-[30px] text-point">
                TripRooty
              </Text>
            )}

            {variant === "title" && !!title && (
              <Text className={titleClass}>{title}</Text>
            )}
          </View>

          <View className="h-10 min-w-[40px] items-end justify-center">
            {right ?? (
              <Link href={{ pathname: "/(tab)/profile" }} asChild>
                <Pressable className="h-9 w-9 items-center justify-center rounded-full bg-main-10">
                  <UserIcon size={18} color={colors.point} strokeWidth={2.5} />
                </Pressable>
              </Link>
            )}
          </View>
        </View>

        {(variant === "home" || variant === "search") && (
          <SearchBar
            className="mt-3"
            rounded="xl"
            borderColor={colors.rooty300}
            value={searchValue}
            onChangeText={onChangeSearch}
            onSubmit={onSubmitSearch}
          />
        )}
      </View>
    </SafeAreaView>
  );
}
