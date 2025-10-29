// app/(tab)/profile/index.tsx
import React, { useMemo } from "react";
import {
  ScrollView,
  Pressable,
  View,
  Text,
  Image as RNImage,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Header from "@/app/Header";
import {
  Settings,
  MapPin,
  Bookmark,
  Users,
  User as UserIcon,
} from "lucide-react-native";
import Card from "@/components/ui/Card";
import { colors } from "@/lib/theme";
import TripCard, { TripCardProps } from "@/components/TripCard";
import { router } from "expo-router";
import Button from "@/components/ui/Button";

export default function ProfilePage() {
  const insets = useSafeAreaInsets();

  const PROFILE = {
    avatar: "",
    nickname: "고양이 귀여워",
    email: "travle@example.com",
    following: 200,
    follower: 234,
  };

  const STATS = { routes: 10, scraps: 8, followers: 200 };

  const RECENT_MOCK: TripCardProps[] = useMemo(
    () => [
      {
        coverUri:
          "https://images.unsplash.com/photo-1558980664-10d5f5dcb018?q=80&w=800",
        title: "도쿄 여행",
        startDate: "2025-08-21",
        endDate: "2025-08-23",
        daysText: "3 days",
        userName: "닉네임",
        destinationsCount: 15,
        scraped: false,
      },
      {
        coverUri:
          "https://images.unsplash.com/photo-1558980664-10d5f5dcb018?q=80&w=800",
        title: "도쿄 여행",
        startDate: "2025-08-21",
        endDate: "2025-08-23",
        daysText: "3 days",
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
    ],
    []
  );

  const SettingsBtn = (
    <Pressable
      onPress={() => {}}
      className="h-9 w-9 items-center justify-center rounded-full bg-main-10"
    >
      <Settings size={18} color={colors.point} strokeWidth={2.5} />
    </Pressable>
  );

  const Avatar = () =>
    PROFILE.avatar ? (
      <RNImage
        source={{ uri: PROFILE.avatar }}
        className="h-16 w-16 rounded-full"
      />
    ) : (
      // 헤더의 프로필 플레이스홀더와 같은 톤/아이콘
      <View className="h-16 w-16 items-center justify-center rounded-full bg-main-10">
        <UserIcon size={30} color={colors.point} strokeWidth={2.5} />
      </View>
    );

  const StatBox = ({
    icon,
    value,
    label,
    onPress,
  }: {
    icon: React.ReactNode;
    value: number | string;
    label: string;
    onPress?: () => void;
  }) => (
    <Card
      onPress={onPress}
      containerClassName="flex-1" // ✅ 균등폭
      className="mt-0 items-center justify-center py-4"
    >
      <View className="mb-2">{icon}</View>
      <Text className="font-paperSemiBold text-[18px] text-rooty-900">
        {value}
      </Text>
      <Text className="mt-1 font-paper text-[12px] text-rooty-600">
        {label}
      </Text>
    </Card>
  );

  return (
    <>
      <Header
        variant="title"
        title="마이페이지"
        titleTone="brand"
        right={SettingsBtn}
        showBack={false}
      />

      <ScrollView
        className="bg-back-10 px-5"
        contentContainerStyle={{
          paddingBottom: 0,
        }}
      >
        {/* 프로필 영역: 위 여백 + 하단 풀-블리드 구분선 */}
        <View className="-mx-5 border-b bg-white border-rooty-300">
          <View className="px-5 pt-5 pb-4">
            <View className="flex-row items-center gap-4">
              <Avatar />
              <View className="flex-1">
                <Text
                  className="font-paperSemiBold text-[16px] text-rooty-900"
                  numberOfLines={1}
                >
                  {PROFILE.nickname}
                </Text>
                <Text
                  className="mt-1 font-paper text-[12px] text-rooty-600"
                  numberOfLines={1}
                >
                  {PROFILE.email}
                </Text>

                {/* 🔽 팔로잉 / 팔로워 : 탭 가능 */}
                <View className="mt-2 flex-row gap-4">
                  <Pressable
                    onPress={() => {
                      router.push("/(tab)/profile/following");
                    }}
                    hitSlop={8}
                    android_ripple={{
                      color: "rgba(0,0,0,0.06)",
                      borderless: false,
                    }}
                    className="flex-row items-end gap-1 rounded-md px-1 py-0.5 active:opacity-70"
                    accessibilityRole="button"
                    accessibilityLabel="팔로잉 목록 보기"
                  >
                    <Text className="font-paperSemiBold text-[12px] text-rooty-900">
                      {PROFILE.following}
                    </Text>
                    <Text className="font-paper text-[11px] text-rooty-600">
                      팔로잉
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => {
                      router.push("/(tab)/profile/follower");
                    }}
                    hitSlop={8}
                    android_ripple={{
                      color: "rgba(0,0,0,0.06)",
                      borderless: false,
                    }}
                    className="flex-row items-end gap-1 rounded-md px-1 py-0.5 active:opacity-70"
                    accessibilityRole="button"
                    accessibilityLabel="팔로워 목록 보기"
                  >
                    <Text className="font-paperSemiBold text-[12px] text-rooty-900">
                      {PROFILE.follower}
                    </Text>
                    <Text className="font-paper text-[11px] text-rooty-600">
                      팔로워
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>

            <Button
              className="mt-4"
              title="프로필 수정"
              color="point"
              size="sm"
              onPress={() => {}}
            />
          </View>
        </View>

        {/* 2) 회색 배경 섹션: 통계 카드 + 최근 활동 */}
        <View className="-mx-5">
          <View
            className="px-5 py-5"
            style={{ paddingBottom: Math.max(insets.bottom, 16) + 64 }}
          >
            {/* 통계 카드 3개 */}
            <View className="flex-row gap-3">
              <StatBox
                icon={<MapPin size={22} color={colors.rooty600} />}
                value={STATS.routes}
                label="여행 루트"
                onPress={() => {}}
              />
              <StatBox
                icon={<Bookmark size={22} color={colors.rooty600} />}
                value={STATS.scraps}
                label="나의 스크랩"
                onPress={() => {
                  router.push("/(tab)/profile/scrap");
                }}
              />
              <StatBox
                icon={<Users size={22} color={colors.rooty600} />}
                value={STATS.followers}
                label="팔로워"
                onPress={() => {
                  router.push("/(tab)/profile/follower");
                }}
              />
            </View>

            {/* 최근 여행(활동) 리스트 */}
            <View className="mt-6">
              <Text className="mb-3 font-paperBold text-[16px] text-rooty-900">
                최근 여행
              </Text>
              <View>
                {RECENT_MOCK.map((item, idx) => (
                  <TripCard
                    key={`recent-${idx}`}
                    {...item}
                    onPress={() => {}}
                    onToggleScrap={() => {}}
                  />
                ))}
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </>
  );
}
