// components/TripCard.tsx

import React from "react";
import { View, Text, Image as RNImage, Pressable } from "react-native";
import {
  CalendarDays,
  MapPin,
  Bookmark,
  BookmarkCheck,
  Image as ImageIcon,
  User as UserIcon,
} from "lucide-react-native";
import { colors } from "../lib/theme";

type MaybeDate = Date | string | number;

export type TripCardProps = {
  coverUri?: string;
  title: string;

  /** ✨ 변경: 기간은 start/end로 받기 */
  startDate?: MaybeDate;
  endDate?: MaybeDate;

  /** (호환용) 문자열이 넘어오면 우선 사용 */
  periodText?: string;

  daysText?: string;
  userAvatar?: string;
  userName: string;
  destinationsCount: number;
  scraped?: boolean;
  onPress?: () => void;
  onToggleScrap?: () => void;
  coverPlaceholder?: React.ReactNode;
  updatedAt?: number;
  scrapCount?: number;
};

function formatYMD(d?: MaybeDate) {
  if (d == null) return "";
  // 문자열이 '2025.08.21' 처럼 들어와도 Date가 파싱되도록 하이픈으로 치환
  const date =
    typeof d === "string" && d.includes(".")
      ? new Date(d.replaceAll(".", "-"))
      : new Date(d);
  if (isNaN(date.getTime())) return "";
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}.${mm}.${dd}`;
}

export default function TripCard(props: TripCardProps) {
  const {
    coverUri,
    title,
    startDate,
    endDate,
    periodText,
    daysText,
    userAvatar,
    userName,
    destinationsCount,
    scraped,
    onPress,
    onToggleScrap,
    coverPlaceholder,
  } = props;

  const [thumbErr, setThumbErr] = React.useState(false);
  const [avatarErr, setAvatarErr] = React.useState(false);

  // 최종 표기될 기간 문자열 (periodText 우선 → start/end 포맷)
  const period =
    periodText ??
    [formatYMD(startDate), formatYMD(endDate)].filter(Boolean).join(" ~ ");

  const noThumb =
    !coverUri || coverUri === "basic" || coverUri === "" || thumbErr;
  const Thumb = () =>
    noThumb ? (
      (coverPlaceholder ?? (
        <View className="h-24 w-24 items-center justify-center rounded-xl border border-rooty-100 bg-rooty-50">
          <ImageIcon size={20} color={colors.rooty300} />
        </View>
      ))
    ) : (
      <RNImage
        source={{ uri: coverUri! }}
        className="h-24 w-24 rounded-xl"
        onError={() => setThumbErr(true)}
        resizeMode="cover"
      />
    );

  const noAvatar = !userAvatar || userAvatar === "" || avatarErr;
  const Avatar = () =>
    noAvatar ? (
      <View className="h-6 w-6 items-center justify-center rounded-full bg-main-10">
        <UserIcon size={14} color={colors.point} strokeWidth={2.5} />
      </View>
    ) : (
      <RNImage
        source={{ uri: userAvatar! }}
        className="h-6 w-6 rounded-full"
        onError={() => setAvatarErr(true)}
      />
    );

  return (
    <Pressable
      onPress={onPress}
      className="mb-2 rounded-2xl border border-rooty-300 bg-white px-3 py-4"
    >
      {daysText ? (
        <View className="bg-blue-10 absolute right-3 top-3 rounded-full px-2 py-0.5">
          <Text className="font-paper text-[11px] text-point">{daysText}</Text>
        </View>
      ) : null}

      <View className="flex-row gap-4">
        <Thumb />
        <View className="flex-1">
          <Text
            className="mb-2 font-paperSemiBold text-[14px] text-rooty-900"
            numberOfLines={1}
          >
            {title}
          </Text>

          <View className="mb-2 flex-row items-center gap-1">
            <CalendarDays size={14} color={colors.rooty600} />
            <Text className="font-paper text-[12px] text-rooty-600">
              {period}
            </Text>
          </View>

          <View className="flex-row items-start justify-between">
            <View className="flex-1">
              <View className="mb-1 flex-row items-center gap-2">
                <Avatar />
                <Text
                  className="text-rooty-700 font-paper text-[12px]"
                  numberOfLines={1}
                >
                  {userName}
                </Text>
              </View>
              <View className="flex-row items-center gap-1">
                <MapPin size={14} color={colors.rooty600} />
                <Text className="font-paper text-[12px] text-rooty-600">
                  {destinationsCount} destinations
                </Text>
              </View>
            </View>

            <Pressable
              onPress={onToggleScrap}
              hitSlop={8}
              className="mt-1 self-end p-1"
            >
              {scraped ? (
                <BookmarkCheck size={18} color={colors.scrap100} />
              ) : (
                <Bookmark size={18} color={colors.rooty500} />
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Pressable>
  );
}
