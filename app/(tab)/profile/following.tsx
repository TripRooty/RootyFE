// app/(tab)/profile/follower.tsx
import React, { useMemo, useState, useCallback } from "react";
import { FlatList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Header from "@/app/Header";
import FollowListCard from "@/components/profile/FollowListCard";

type UserItem = {
  id: string;
  name: string;
  avatar?: string;
  followerCount: number;
  following: boolean;
};

const MOCK: UserItem[] = [
  {
    id: "u1",
    name: "어머나 세상에",
    avatar:
      "https://images.unsplash.com/photo-1543852786-1cf6624b9987?q=80&w=300&auto=format&fit=crop",
    followerCount: 400,
    following: true,
  },
  {
    id: "u2",
    name: "고양이 귀여워",
    avatar:
      "https://images.unsplash.com/photo-1559235038-1b54a7b13a54?q=80&w=300&auto=format&fit=crop",
    followerCount: 1250,
    following: false,
  },
  {
    id: "u3",
    name: "오사카여행러버",
    avatar:
      "https://images.unsplash.com/photo-1518020382113-a7e8fc38eac9?q=80&w=300&auto=format&fit=crop",
    followerCount: 87,
    following: true,
  },
];

export default function FollowingPage() {
  const insets = useSafeAreaInsets();
  const [list, setList] = useState<UserItem[]>(MOCK);

  const toggleFollow = useCallback((id: string) => {
    setList((prev) =>
      prev.map((it) =>
        it.id === id ? { ...it, following: !it.following } : it
      )
    );
  }, []);

  const contentBottom = useMemo(
    () => Math.max(insets.bottom, 16) + 64,
    [insets.bottom]
  );

  return (
    <>
      <Header variant="title" title="팔로잉" titleTone="brand" showBack right />

      <FlatList
        style={{ backgroundColor: "#fff" }}
        contentContainerStyle={{
          paddingTop: 8,
          paddingHorizontal: 16,
          paddingBottom: contentBottom,
        }}
        data={list}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={() => <View className="h-3" />}
        renderItem={({ item }) => (
          <FollowListCard
            name={item.name}
            avatar={item.avatar}
            followerCount={item.followerCount}
            following={item.following}
            onToggleFollow={() => toggleFollow(item.id)}
            // 필요 시 프로필 이동/팔로워 링크 액션 연결:
            onPress={() => {}}
            onPressFollowerCount={() => {}}
          />
        )}
      />
    </>
  );
}
