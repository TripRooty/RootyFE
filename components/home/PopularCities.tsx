import React from 'react';
import { View, Text, Image, Pressable, FlatList } from 'react-native';

type City = { key: string; name: string; image: string };
const CITIES: City[] = [
  {
    key: 'osaka',
    name: '오사카',
    image: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=400',
  },
  {
    key: 'tokyo',
    name: '도쿄',
    image: 'https://images.unsplash.com/photo-1558980664-10d5f5dcb018?q=80&w=400',
  },
  {
    key: 'sydney',
    name: '시드니',
    image: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?q=80&w=400',
  },
  {
    key: 'paris',
    name: '파리',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?q=80&w=400',
  },
  {
    key: 'london',
    name: '런던',
    image: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=400',
  },
  {
    key: 'seoul',
    name: '서울',
    image: 'https://images.unsplash.com/photo-1526481280698-8fcc13fd5a68?q=80&w=400',
  },
  {
    key: 'shanghai',
    name: '상하이',
    image: 'https://images.unsplash.com/photo-1505765050516-f72dcac9c60e?q=80&w=400',
  },
  {
    key: 'newyork',
    name: '뉴욕',
    image: 'https://images.unsplash.com/photo-1468436139062-f60a71c5c892?q=80&w=400',
  },
  {
    key: 'beijing',
    name: '베이징',
    image: 'https://images.unsplash.com/photo-1562854928-41d9f9df09f7?q=80&w=400',
  },
  {
    key: 'berlin',
    name: '베를린',
    image: 'https://images.unsplash.com/photo-1491555103944-7c647fd857e6?q=80&w=400',
  },
];

export default function PopularCities({ onPressCity }: { onPressCity: (cityKey: string) => void }) {
  // 5열 x 2줄 그리드처럼 보이게 만들기 (가로 스크롤 없이)
  return (
    <View>
      <FlatList
        data={CITIES}
        numColumns={5}
        keyExtractor={(item) => item.key}
        columnWrapperStyle={{ justifyContent: 'space-between', marginBottom: 12 }}
        renderItem={({ item }) => (
          <Pressable onPress={() => onPressCity(item.key)} className="w-[17%] items-center">
            <Image source={{ uri: item.image }} className="h-14 w-14 rounded-xl" />
            <Text className="mt-1 font-paper text-[12px] text-rooty-900" numberOfLines={1}>
              {item.name}
            </Text>
          </Pressable>
        )}
        scrollEnabled={false}
      />
    </View>
  );
}
