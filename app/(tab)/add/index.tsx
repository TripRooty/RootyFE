// app/(tab)/add/index.tsx
//메뉴바 표시를 위해 임시로 만듦
import React from 'react';
import { ScrollView, Pressable, Text } from 'react-native';
import Header from '../../Header';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function AddPage() {
  const insets = useSafeAreaInsets();

  const NextButton = (
    <Pressable
      onPress={() => {
      }}
      className="h-9 items-center justify-center rounded-xl bg-point px-4">
      <Text className="font-paperSemiBold text-[14px] text-white">다음</Text>
    </Pressable>
  );

  return (
    <>
      <Header
        variant="title" //헤더 타입
        title="여행 루트 만들기"
        titleTone="brand" //제목 색상
        right={NextButton}
        showBack={false}
      />
      <ScrollView
        className="px-5"
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) + 64 }}>
        {/* 폼/지도/목적지 리스트 등 */}
      </ScrollView>
    </>
  );
}
