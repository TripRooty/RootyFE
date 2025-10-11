// app/Header.tsx
import React from 'react';
import { View, Text, Pressable, Platform } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, Link } from 'expo-router';
import { ChevronLeft, Search as SearchIcon, User as UserIcon } from 'lucide-react-native';
import { colors } from "../lib/theme";

type HeaderProps = {
  variant?: 'home' | 'title' | 'search';
  title?: string;
  showBack?: boolean;
  backHref?: string;
  right?: React.ReactNode;
  gradient?: boolean;
  placeholder?: string;
  onSearchPress?: () => void;
};

export default function Header({
  variant = 'home',
  title,
  showBack = false,
  backHref,
  right,
  placeholder = '목적지 또는 여행 루트를 검색하세요',
  onSearchPress,
}: HeaderProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const handleBack = () => (backHref ? router.replace(backHref) : router.back());

  // iOS에서는 insets.top에서 24px 정도 덜 주어 여백 축소, 최소 8px은 보장
  const topPad = Platform.select({
    ios: Math.max(2, insets.top - 90),
    android: Math.max(8, insets.top - 8),
    default: 8, // web
  });

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={{ paddingTop: topPad }}
      className="border-rooty-50 border-b bg-white">
      <View className="px-5 pb-3 pt-2">
        <View className="flex-row items-center justify-between">
          {showBack ? (
            <Pressable
              className="h-10 w-10 items-center justify-center rounded-full"
              onPress={handleBack}
              accessibilityLabel="뒤로가기">
              <ChevronLeft size={22} color={colors.rooty900} strokeWidth={2.5} />
            </Pressable>
          ) : (
            <View className="w-10" />
          )}

          <View className="flex-1 items-center">
            {variant === 'home' && (
              <Text className="font-paperBlack text-[26px] leading-[30px] text-point">
                TripRooty
              </Text>
            )}
            {variant === 'title' && (
              <Text className="font-paperSemiBold text-[18px] text-[#111827]">{title}</Text>
            )}
          </View>

          <View className="h-10 min-w-[40px] items-end justify-center">
            {right ?? (
              <Link href="/profile" asChild>
                <Pressable className="bg-main-10 h-9 w-9 items-center justify-center rounded-full">
                  <UserIcon size={18} color={colors.point} strokeWidth={2.5} />
                </Pressable>
              </Link>
            )}
          </View>
        </View>

        {(variant === 'home' || variant === 'search') && (
          <Pressable
            onPress={onSearchPress ?? (() => router.push('/search'))}
            className="mt-3 h-11 flex-row items-center gap-2 rounded-2xl border border-[#C2C2C2] bg-white px-3">
            <SearchIcon size={18} color="#999999" />
            <Text className="font-paper text-[14px] text-[#999999]">{placeholder}</Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}
