// /app/(tab)/home/index.tsx
import React, { useMemo } from 'react';
import { View, ScrollView, Text } from 'react-native';
import Header from '../../Header';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PopularCities from '../../../components/home/PopularCities';
import UpcomingCarousel from '../../../components/home/UpcomingCarousel';
import TripCard, { TripCardProps } from '../../../components/TripCard';
import { router } from 'expo-router';

const UPCOMING_MOCK = [
  {
    id: 't1',
    title: '파리 여행',
    dayLabel: '1일차',
    cover: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?q=80&w=1200',
    stops: ['숙소', '에펠탑', '에펠탑', '에펠탑', '에펠탑', '펍'],
  },
  {
    id: 't2',
    title: '파리 여행',
    dayLabel: '2일차',
    cover: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?q=80&w=1200',
    stops: ['에펠탑', '콩코르드', '루브르', '마레지구'],
  },
  {
    id: 't3',
    title: '파리 여행',
    dayLabel: '3일차',
    cover: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?q=80&w=1200',
    stops: ['에펠탑', '콩코르드', '루브르', '마레지구'],
  },
];

const RECENT_MOCK: TripCardProps[] = [
  {
    coverUri: 'https://images.unsplash.com/photo-1558980664-10d5f5dcb018?q=80&w=800',
    title: '도쿄 여행',
    startDate: '2025-08-21',
    endDate: '2025-08-23',
    daysText: '3 days',
    userName: '닉네임',
    destinationsCount: 15,
    scraped: false,
  },
  {
    coverUri: 'https://images.unsplash.com/photo-1558980664-10d5f5dcb018?q=80&w=800',
    title: '도쿄 여행',
    startDate: '2025-08-21',
    endDate: '2025-08-23',
    daysText: '3 days',
    userName: '닉네임',
    destinationsCount: 15,
    scraped: false,
  },
  {
    coverUri: '',
    title: '오사카 3박4일',
    startDate: '2025-08-21',
    endDate: '2025-08-23',
    daysText: '4 days',
    userName: '고양이 귀여워',
    destinationsCount: 12,
    scraped: true,
  },
  // ...더미 3~8개 정도
];

// const recent = useMemo(() => RECENT_MOCK.slice(0, 5), []);


export default function HomePage() {
  const insets = useSafeAreaInsets();
  const recent = useMemo(() => RECENT_MOCK.slice(0, 8), []);

  return (
    <>
      <Header variant="home" />
      <ScrollView
        style={{ backgroundColor: "#fff" }}
        contentContainerStyle={{
          paddingBottom: Math.max(insets.bottom, 16) + 64,
        }}
      >
        {/* 섹션 1: 인기 도시 */}
        <View className="px-5 pt-4">
          <PopularCities
            //도시 검색으로 이동?
            onPressCity={(city) =>
              router.push({ pathname: "/(tab)/search", params: { city } })
            }
          />
        </View>

        {/* 섹션 2: 다가오는 여행 */}
        <View className="px-5 pt-6">
          <Text className="mb-3 font-paperBold text-[16px] text-rooty-900">
            다가오는 여행
          </Text>
          <UpcomingCarousel
            data={UPCOMING_MOCK}
            onPressCard={(id) => {
              /* router.push(`/trip/${id}`) */
            }}
          />
        </View>

        {/* 섹션 3: 최근 여행 루트 */}
        <View className="px-5 pt-6">
          <Text className="mb-3 font-paperBold text-[16px] text-rooty-900">
            최근 여행 루트
          </Text>
          <View>
            {recent.slice(0, 5).map((item, idx) => (
              <TripCard
                key={`recent-${idx}`}
                {...item}
                onPress={() => {}}
                onToggleScrap={() => {}}
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </>
  );
}
