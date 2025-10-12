// app/(tab)/search/index.tsx

import React, { useState, useCallback, useMemo } from 'react';
import { View, FlatList, Text, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Header from '../../Header';
import TripCard, { TripCardProps } from '../../../components/TripCard';

const MOCK: TripCardProps[] = [
  {
    coverUri:
      'https://storage.googleapis.com/dotdot-bucket/profiles/2fe37e4d-7804-4228-8fb5-81320d56086c',
    title: '도쿄 여행',
    startDate: '2025-08-21',
    endDate: '2025-08-23',
    daysText: '3 days',
    userAvatar: 'https://storage.googleapis.com/dotdot-bucket/5612843d-1bd6-4e23-bbdd-0dcb15210046',
    userName: '닉네임1',
    destinationsCount: 15,
    scrapCount: 12,
    scraped: false,
  },
  {
    coverUri:
      'https://storage.googleapis.com/dotdot-bucket/profiles/2fe37e4d-7804-4228-8fb5-81320d56086c',
    title: '도쿄 여행',
    startDate: '2025-08-21',
    endDate: '2025-08-23',
    daysText: '3 days',
    userAvatar: 'https://storage.googleapis.com/dotdot-bucket/5612843d-1bd6-4e23-bbdd-0dcb15210046',
    userName: '닉네임2',
    scrapCount: 10,
    destinationsCount: 15,
    scraped: false,
  },
  {
    coverUri: '',
    title: '오사카 3박4일',
    periodText: '2025.09.12 ~ 2025.09.15',
    daysText: '4 days',
    userName: '고양이 귀여워',
    destinationsCount: 12,
    scrapCount: 30,
    scraped: true,
  },
];

type SortKey = 'recent' | 'scraped';

export default function SearchPage() {
  const insets = useSafeAreaInsets();
  const [data, setData] = useState<TripCardProps[]>(MOCK);
  const [sortKey, setSortKey] = useState<SortKey>('recent');

  const toggleScrap = useCallback((idx: number) => {
    setData((prev) => prev.map((it, i) => (i === idx ? { ...it, scraped: !it.scraped } : it)));
  }, []);

  // 정렬 규칙
  const sorted = useMemo(() => {
    const arr = [...data];

    if (sortKey === 'scraped') {
      // 백엔드가 내려주는 scrapCount가 있으면 그걸로 내림차순 정렬
      // 둘 다 없으면 원래 순서 유지(안정 정렬)
      return arr.sort((a, b) => {
        const sa = a.scrapCount ?? -Infinity;
        const sb = b.scrapCount ?? -Infinity;
        if (sa === sb) return 0;
        return sb - sa; // 큰 값(스크랩 많이) 먼저
      });
    }

    // recent: updatedAt이 있으면 최신순, 없으면 기존 순서 유지
    return arr.sort((a, b) => {
      const ua = a.updatedAt ?? -Infinity;
      const ub = b.updatedAt ?? -Infinity;
      if (ua === ub) return 0;
      return ub - ua; // 더 최근이 위로
    });
  }, [data, sortKey]);

  // 상단 오른쪽 정렬 토글 UI
  const ListHeader = () => (
    <View className="px-1 pb-2 pt-1">
      <View className="items-end">
        <View className="flex-row gap-5">
          {(['recent', 'scraped'] as SortKey[]).map((k) => {
            const active = sortKey === k;
            const label = k === 'recent' ? '최근순' : '스크랩순';
            return (
              <Pressable
                key={k}
                onPress={() => setSortKey(k)}
                hitSlop={8}
                >
                <Text
                  className={`font-paperMedium text-[15px] ${
                    active ? 'text-rooty-900' : 'text-rooty-300'
                  }`}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );

  return (
    <>
      <Header variant="home" />
      <FlatList
        style={{ backgroundColor: '#fff' }}
        contentContainerStyle={{
          paddingTop: 8,
          paddingHorizontal: 20,
          paddingBottom: Math.max(insets.bottom, 16) + 64,
        }}
        data={sorted}
        keyExtractor={(_, i) => `trip-${i}`}
        ListHeaderComponent={ListHeader}
        ItemSeparatorComponent={() => <View className="h-2" />}
        renderItem={({ item, index }) => (
          <TripCard {...item} onToggleScrap={() => toggleScrap(index)} />
        )}
      />
    </>
  );
}
