import React from 'react';
import { Tabs, Stack } from 'expo-router';
import MenuBar from '@/app/MenuBar';


export default function TabLayout() {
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
