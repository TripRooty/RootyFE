// components/profile/FoolowListCard

// components/profile/FollowListCard.tsx
import React, { useState } from "react";
import { Pressable, Text, View, Image as RNImage } from "react-native";
import { User as UserIcon } from "lucide-react-native";
import Button from "@/components/ui/Button";
import { colors } from "@/lib/theme";

type Props = {
  /** 프로필 눌렀을 때 */
  onPress?: () => void;
  /** 닉네임 */
  name: string;
  /** 아바타 URL */
  avatar?: string;
  /** 팔로워 수 */
  followerCount?: number;
  /** ‘팔로워 n명’ 눌렀을 때 (선택) */
  onPressFollowerCount?: () => void;
  /** 현재 팔로잉 여부 */
  following?: boolean;
  /** 팔로우 토글 */
  onToggleFollow?: () => void;
  /** 바깥 여백/정렬 등 커스텀 */
  className?: string;
};

export default function FollowListCard({
  onPress,
  name,
  avatar,
  followerCount = 0,
  onPressFollowerCount,
  following = false,
  onToggleFollow,
  className = "",
}: Props) {
  const [avatarErr, setAvatarErr] = useState(false);
  const noAvatar = !avatar || avatarErr;

  const Avatar = () =>
    noAvatar ? (
      <View className="h-12 w-12 items-center justify-center rounded-full bg-main-10">
        <UserIcon size={20} color={colors.point} strokeWidth={2.6} />
      </View>
    ) : (
      <RNImage
        source={{ uri: avatar! }}
        className="h-12 w-12 rounded-full"
        onError={() => setAvatarErr(true)}
      />
    );

  const followLabel = following ? "팔로잉" : "팔로우";
  const followBtn = following
    ? { variant: "outline" as const, color: "neutral" as const } // 회색 외곽선(스크린샷 톤)
    : { color: "point" as const }; // 팔로우는 강조색

  return (
    <Pressable
      onPress={onPress}
      className={[
        "rounded-2xl border border-rooty-300 bg-white px-4 py-3",
        className,
      ].join(" ")}
    >
      <View className="flex-row items-center">
        <Avatar />

        <View className="mx-3 flex-1">
          <Text
            className="text-[16px] font-paperBold text-rooty-900"
            numberOfLines={1}
          >
            {name}
          </Text>

          <Pressable onPress={onPressFollowerCount} hitSlop={6}>
            <Text className="mt-1 text-[12px] font-paper text-rooty-600">
              팔로워 {followerCount.toLocaleString()}명
            </Text>
          </Pressable>
        </View>

        <Button
          title={followLabel}
          size="xs"
          {...followBtn}
          onPress={onToggleFollow}
        />
      </View>
    </Pressable>
  );
}
