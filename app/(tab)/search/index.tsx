// app/(tab)/search/index.tsx

import React from 'react';
import { ScrollView, View, Pressable, Text } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Header from '../../Header';

export default function AddPage() {
  const insets = useSafeAreaInsets();
    return (
      <>
        <Header variant="home" />
        <ScrollView
          className="px-5"
          contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) + 64 }}>
          {/* 홈 섹션들 배치 */}
        </ScrollView>
      </>
    );
}
