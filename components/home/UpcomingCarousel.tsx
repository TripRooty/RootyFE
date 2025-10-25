// components/home/UpcomingCarousel.tsx
import React from 'react';
import {
  View,
  Text,
  ImageBackground,
  Dimensions,
  Pressable,
  FlatList,
  FlatListProps,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import { colors } from '../../lib/theme';

type Card = {
  id: string;
  title: string;
  dayLabel: string; // '1일차'
  cover: string;
  stops: string[]; // 일차별 목적지
};

const H_PADDING = 20; // 좌우 패딩
const ITEM_GAP = 12; // 카드 간격
const AUTOPLAY_MS = 8000; // 8초

export default function UpcomingCarousel({
  data,
  onPressCard,
}: {
  data: Card[];
  onPressCard?: (id: string) => void;
}) {
  const screenW = Dimensions.get('window').width;
  const cardW = screenW - H_PADDING * 2; 
  const cardH = Math.round(cardW * 0.45);

  const listRef = React.useRef<FlatList<Card>>(null);
  const [index, setIndex] = React.useState(0);

  const onMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = e.nativeEvent.contentOffset.x;
    const adjusted = Math.max(0, x - H_PADDING);
    const i = Math.round(adjusted / (cardW + ITEM_GAP));
    setIndex(Math.min(Math.max(i, 0), data.length - 1));
    
  };

  React.useEffect(() => {
    if (data.length <= 1) return;
    const id = setInterval(() => {
      setIndex((prev) => {
        const next = (prev + 1) % data.length;
        listRef.current?.scrollToIndex({
          index: next,
          animated: true,
        });
        return next;
      });
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [data.length]);

  const getItemLayout: NonNullable<FlatListProps<Card>['getItemLayout']> = (_data, i) => ({
    length: cardW + ITEM_GAP,
    offset: H_PADDING + i * (cardW + ITEM_GAP),
    index: i,
  });

  const OFFSETS = React.useMemo(
    () => data.map((_, i) => H_PADDING + i * (cardW + ITEM_GAP)), // 현재 너비/패딩 방식 유지 시
    [data.length, cardW]
  );

  const goTo = React.useCallback(
    (i: number, animated = true) => {
      const clamped = Math.min(Math.max(i, 0), data.length - 1);
      listRef.current?.scrollToOffset({ offset: OFFSETS[clamped], animated });
      setIndex(clamped);
    },
    [OFFSETS, data.length]
  );

  
  const nearestIndex = (x: number) => {
    // 좌측 padding 보정
    const adj = Math.max(0, x - H_PADDING);
    return Math.min(data.length - 1, Math.max(0, Math.round(adj / (cardW + ITEM_GAP))));
  };

  React.useEffect(() => {
    requestAnimationFrame(() =>
      listRef.current?.scrollToOffset({ offset: OFFSETS[0] ?? H_PADDING, animated: false })
    );
  }, [OFFSETS]);


  const renderItem = ({ item }: { item: Card }) => (
    <Pressable
      onPress={() => onPressCard?.(item.id)}
      style={{ width: cardW, marginRight: ITEM_GAP }}>
      <ImageBackground
        source={{ uri: item.cover }}
        style={{ width: cardW, height: cardH }}
        imageStyle={{ borderRadius: 12 }}>
        <View className="flex-1 rounded-xl bg-black/35 p-6">
          {/* 상단 배지 + 제목 */}
          <View className="flex-row items-center">
            <View className="rounded-full bg-white/80 px-2 py-0.5">
              <Text className="font-paperSemiBold text-[11px] text-rooty-900">{item.dayLabel}</Text>
            </View>
            <Text className="ml-2 font-paperBold text-[15px] text-white">{item.title}</Text>
          </View>

          {/* 하단 라인 + 점 + 라벨 (라인이 점 '위'를 지나가도록) */}
          <View className="mt-auto">
            <View className="relative mt-2">
              {/* 라인: 점 중앙 y에 맞춰 절대 배치 */}
              <View
                className="absolute left-0 right-0 z-20 h-[2px] bg-white/80"
                style={{ top: 7 /* 점(16px)의 중앙 */ }}
              />
              <View className="flex-row items-start justify-between">
                {item.stops.map((s, idx) => (
                  <View key={`${item.id}-${idx}`} className="items-center" style={{ minWidth: 40 }}>
                    <View className="z-10 h-4 w-4 rounded-full bg-white" />
                    <Text className="mt-1 font-paper text-[12px] text-white/90" numberOfLines={1}>
                      {s}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </View>
      </ImageBackground>
    </Pressable>
  );

  return (
    // 카드 높이만큼의 래퍼: 안에 FlatList와 Dots를 겹쳐서 배치
    <View style={{ height: cardH }}>
      <FlatList
        ref={listRef}
        data={data}
        keyExtractor={(it) => it.id}
        renderItem={renderItem}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingLeft: H_PADDING, paddingRight: H_PADDING }}
        contentOffset={{ x: H_PADDING, y: 0 }} // ✅ 초기 오프셋 맞추기
        snapToOffsets={OFFSETS}
        disableIntervalMomentum
        decelerationRate="fast"
        onMomentumScrollEnd={(e) => {
          const i = nearestIndex(e.nativeEvent.contentOffset.x);
          setIndex(i);
          requestAnimationFrame(() =>
            listRef.current?.scrollToOffset({ offset: OFFSETS[i], animated: true })
          );
        }}
        style={{ position: 'absolute', inset: 0 }}
      />

      {/* 페이지 Dots (오버레이) */}
      <View
        style={{
          position: 'absolute',
          right: H_PADDING,
          top: 12,
          flexDirection: 'row',
          gap: 8,
        }}>
        {data.map((_, i) => {
          const active = i === index;
          return (
            <Pressable
              key={`dot-${i}`}
              onPress={() => goTo(i)}
              hitSlop={10}
              style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: active ? colors.point : 'rgba(255,255,255,0.7)',
                transform: [{ scale: active ? 1.25 : 1 }],
                // 클릭 영역 확대용(시각적 변화 없음)
                alignItems: 'center',
                justifyContent: 'center',
              }}
            />
          );
        })}
      </View>
    </View>
  );
}
