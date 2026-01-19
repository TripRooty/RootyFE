import React, { useEffect, useCallback } from 'react';
import { BackHandler } from 'react-native';
import { Tabs, usePathname, useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import MenuBar from '@/app/MenuBar';
import { useAuth } from '@/providers/AuthProvider';


export default function TabLayout() {
  const { status } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === "signedOut") {
      router.replace("/");
    }
  }, [status, router]);

  return (
      <Tabs screenOptions={{ headerShown: false }} tabBar={(p) => <MenuBar {...p} />}>
        <Tabs.Screen name="home" options={{ title: '홈' }} />
        <Tabs.Screen name="search" options={{ title: '탐색' }} />
        <Tabs.Screen name="add" options={{ title: '추가' }} />
        <Tabs.Screen name="mytravel" options={{ title: '내 여행' }} />
        <Tabs.Screen name="profile" options={{ title: '마이페이지' }} />
      </Tabs>
  );
}
