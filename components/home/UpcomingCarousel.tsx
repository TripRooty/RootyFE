// components/home/UpcomingCarousel.tsx
import React from "react";
import {
  View,
  Text,
  ImageBackground,
  Dimensions,
  Pressable,
  FlatList,
  FlatListProps,
  Platform,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from "react-native";
import { colors } from "../../lib/theme";

type Card = {
  id: string;
  title: string;
  dayLabel: string;
  cover: string;
  stops: string[];
};

const H_PADDING = 20;
const ITEM_GAP = 12;
const AUTOPLAY_MS = 4000;
const LOOPS = 3; // 좌/우 1블록씩 + 가운데 1블록

export default function UpcomingCarousel({
  data,
  onPressCard,
}: {
  data: Card[];
  onPressCard?: (id: string) => void;
}) {
  const screenW = Dimensions.get("window").width;
  const IS_WEB = Platform.OS === "web";
  const WEB_MAX_CARD_W = 960;

  const baseCardW = screenW - H_PADDING * 2;
  const cardW = IS_WEB ? Math.min(baseCardW, WEB_MAX_CARD_W) : baseCardW;

  const ratio = IS_WEB ? (screenW >= 1280 ? 0.3 : 0.34) : 0.45;
  const cardH = Math.round(cardW * ratio);

  // 좌우 사이드 패딩(카드를 가운데 정렬)
  const sidePad = Math.max(H_PADDING, Math.floor((screenW - cardW) / 2));
  // 항상 동일 gap 유지 + 우측 공백 제거
  const rightPad = Math.max(0, sidePad - ITEM_GAP);

  const listRef = React.useRef<FlatList<Card & { _k: string }>>(null);

  const realLen = data.length || 0;
  const totalLen = realLen * LOOPS;
  const middleStart = realLen; // 가운데 블록의 시작 물리 인덱스

  // 무한 스크롤용 데이터(3배 복제)
  const loopData = React.useMemo(() => {
    if (!realLen) return [] as (Card & { _k: string })[];
    const arr: (Card & { _k: string })[] = [];
    for (let l = 0; l < LOOPS; l++) {
      for (let i = 0; i < realLen; i++) {
        const it = data[i];
        arr.push({ ...it, _k: `${it.id}__L${l}` });
      }
    }
    return arr;
  }, [data, realLen]);

  // 물리 오프셋/레이아웃
  const ITEM_STRIDE = cardW + ITEM_GAP;
  const getItemLayout: NonNullable<
    FlatListProps<Card & { _k: string }>["getItemLayout"]
  > = (_, i) => ({
    length: ITEM_STRIDE,
    offset: sidePad + i * ITEM_STRIDE,
    index: i,
  });

  const initialOffset = sidePad + middleStart * ITEM_STRIDE;

  // 스냅 오프셋(동일 폭이므로 interval을 쓸 수도 있지만, 웹 호환을 위해 offsets 유지)
  const SNAP_OFFSETS = React.useMemo(
    () => Array.from({ length: totalLen }, (_, i) => sidePad + i * ITEM_STRIDE),
    [totalLen, sidePad, ITEM_STRIDE]
  );

  // 현재 물리/논리 인덱스 추정
  const nearestPhysicalIndex = React.useCallback(
    (x: number) => {
      const adj = Math.max(0, x - sidePad);
      return Math.min(totalLen - 1, Math.max(0, Math.round(adj / ITEM_STRIDE)));
    },
    [ITEM_STRIDE, sidePad, totalLen]
  );

  const [physIndex, setPhysIndex] = React.useState(middleStart);
  const logicalIndex = React.useMemo(
    () => (realLen ? physIndex % realLen : 0),
    [physIndex, realLen]
  );
  // helpers: 현재 위치보다 '오른쪽'의 다음 물리 인덱스를 찾기
  const findNextPhysicalIndex = (
    currentPhys: number,
    targetLogical: number,
    realLen: number,
    totalLen: number
  ) => {
    // 각 블록(좌/가운데/우)에서의 물리 후보들
    const candidates = [
      targetLogical, // 왼쪽 블록
      targetLogical + realLen, // 가운데 블록
      targetLogical + realLen * 2, // 오른쪽 블록
    ];
    // 현재 위치보다 큰(오른쪽) 후보 중 가장 가까운 것
    let next = candidates.find((c) => c > currentPhys);
    if (next === undefined) {
      // 전부 현재보다 왼쪽이면 한 블록 더 오른쪽으로 래핑
      next = candidates[0] + realLen;
    }
    // 총 길이 넘치면 한 블록 뒤로 조정
    if (next >= totalLen) next -= realLen;
    return next;
  };

  // 초기가운데로 점프
  React.useEffect(() => {
    if (!totalLen) return;
    requestAnimationFrame(() => {
      listRef.current?.scrollToOffset({
        offset: initialOffset,
        animated: false,
      });
      setPhysIndex(middleStart);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialOffset, totalLen]);

  // 자동 재생(한 칸씩 이동, 끝에 가까우면 가운데로 재정렬)
  React.useEffect(() => {
    if (realLen <= 1) return;
    const id = setInterval(() => {
      setPhysIndex((prev) => {
        let next = prev + 1;
        listRef.current?.scrollToOffset({
          offset: sidePad + next * ITEM_STRIDE,
          animated: true,
        });
        // 오른쪽 끝 블록으로 치우치면 가운데 블록으로 무음 점프
        if (next >= realLen * 2) {
          next = next - realLen;
          // 애니메이션 한 프레임 뒤 무음 점프
          requestAnimationFrame(() => {
            listRef.current?.scrollToOffset({
              offset: sidePad + next * ITEM_STRIDE,
              animated: false,
            });
          });
        }
        return next;
      });
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [ITEM_STRIDE, sidePad, realLen]);

  // 스크롤 종료 시 가운데 블록으로 재정렬
  const onMomentumScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!realLen) return;
    const x = e.nativeEvent.contentOffset.x;
    const i = nearestPhysicalIndex(x);

    let next = i;

    // 왼쪽 끝 블록에 있으면 가운데로 점프
    if (i < realLen) {
      next = i + realLen;
      listRef.current?.scrollToOffset({
        offset: sidePad + next * ITEM_STRIDE,
        animated: false,
      });
    }
    // 오른쪽 끝 블록에 있으면 가운데로 점프
    else if (i >= realLen * 2) {
      next = i - realLen;
      listRef.current?.scrollToOffset({
        offset: sidePad + next * ITEM_STRIDE,
        animated: false,
      });
    }

    setPhysIndex(next);
  };

  // 기존 goToLogical 를 이 함수로 바꿔줘
  const goToLogicalNext = React.useCallback(
    (li: number, animated = true) => {
      if (!realLen) return;
      // li 는 논리 인덱스(0..realLen-1)
      const targetPhys = findNextPhysicalIndex(
        physIndex,
        li,
        realLen,
        totalLen
      );
      listRef.current?.scrollToOffset({
        offset: sidePad + targetPhys * ITEM_STRIDE,
        animated,
      });
      setPhysIndex(targetPhys);
    },
    [ITEM_STRIDE, physIndex, realLen, sidePad, totalLen]
  );

  const renderItem = ({
    item,
    index: itemIndex,
  }: {
    item: Card & { _k: string };
    index: number;
  }) => {
    // 현재 카드의 "논리" 인덱스(점 표시용)
    const thisLogical = realLen ? itemIndex % realLen : 0;

    return (
      <Pressable
        onPress={() => onPressCard?.(item.id)}
        style={{
          width: cardW,
          marginRight: ITEM_GAP,
        }}
      >
        <ImageBackground
          source={{ uri: item.cover }}
          style={{ width: cardW, height: cardH }}
          imageStyle={{ borderRadius: 12 }}
        >
          <View className="flex-1 rounded-xl bg-black/35 p-6">
            {/* dot 오버레이(논리 인덱스 기준) */}
            <View
              pointerEvents="box-none"
              style={{
                position: "absolute",
                right: 12,
                top: 12,
                flexDirection: "row",
                gap: 8,
                zIndex: 30,
                elevation: 2,
              }}
            >
              {/* dot 오버레이(논리 인덱스 기준) */}
              {Array.from({ length: realLen }, (_, i) => {
                const active = i === thisLogical;
                return (
                  <Pressable
                    key={`dot-${item._k}-${i}`}
                    // 기존: onPress={() => goToLogical(i)}
                    onPress={() => goToLogicalNext(i)} // ← 여기만 변경
                    hitSlop={10}
                    onPressIn={(e) => e.stopPropagation?.()}
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: active
                        ? colors.point
                        : "rgba(255,255,255,0.7)",
                      transform: [{ scale: active ? 1.25 : 1 }],
                    }}
                  />
                );
              })}
            </View>

            {/* 상단 배지 + 제목 */}
            <View className="flex-row items-center">
              <View className="rounded-full bg-white/80 px-2 py-0.5">
                <Text className="font-paperSemiBold text-[11px] text-rooty-900">
                  {item.dayLabel}
                </Text>
              </View>
              <Text className="ml-2 font-paperBold text-[15px] text-white">
                {item.title}
              </Text>
            </View>

            {/* 하단 타임라인 */}
            <View className="mt-auto">
              <View className="relative mt-2">
                <View
                  className="absolute left-0 right-0 z-20 h-[2px] bg-white/80"
                  style={{ top: 7 }}
                />
                <View className="flex-row items-start justify-between">
                  {item.stops.map((s, idx) => (
                    <View
                      key={`${item._k}-${idx}`}
                      className="items-center"
                      style={{ minWidth: 40 }}
                    >
                      <View className="z-10 h-4 w-4 rounded-full bg-white" />
                      <Text
                        className="mt-1 font-paper text-[12px] text-white/90"
                        numberOfLines={1}
                      >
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
  };

  if (!realLen) {
    return <View style={{ height: cardH }} />;
  }

  return (
    <View style={{ height: cardH }}>
      <FlatList
        ref={listRef}
        data={loopData}
        keyExtractor={(it) => it._k}
        renderItem={renderItem}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingLeft: sidePad,
          paddingRight: rightPad,
        }}
        // 초기 위치를 가운데 블록으로
        contentOffset={{ x: initialOffset, y: 0 }}
        snapToOffsets={SNAP_OFFSETS}
        getItemLayout={getItemLayout}
        disableIntervalMomentum
        decelerationRate="fast"
        onMomentumScrollEnd={onMomentumScrollEnd}
        style={{ position: "absolute", inset: 0 }}
        // 스크롤 중 논리 인덱스 추적(선택 사항)
        onScrollEndDrag={(e) => {
          const i = nearestPhysicalIndex(e.nativeEvent.contentOffset.x);
          setPhysIndex(i);
        }}
      />
    </View>
  );
}
