// app/(tab)/profile/index.tsx
import React from 'react';
import { ScrollView, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Header from '../../Header';
import { Settings } from 'lucide-react-native';
import { colors } from '../../../lib/theme';

export default function ProfilePage() {
  const insets = useSafeAreaInsets();

  const SettingsBtn = (
    <Pressable
      onPress={() => {
        /* 설정 화면으로 이동 */
      }}
      className="h-9 w-9 items-center justify-center rounded-full bg-main-10">
      <Settings size={18} color={colors.point} strokeWidth={2.5} />
    </Pressable>
  );

  return (
    <>
      <Header
        variant="title" //헤더 타입
        title="마이페이지"
        titleTone="brand" //제목 색상
        right={SettingsBtn}
        showBack={false}
      />
      <ScrollView
        className="px-5"
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) + 64 }}>
        {/* 마이페이지 내용 */}
      </ScrollView>
    </>
  );
}