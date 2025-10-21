// // app/(tab)/add/index.tsx
// //메뉴바 표시를 위해 임시로 만듦
// import React from 'react';
// import { ScrollView, Pressable, Text } from 'react-native';
// import Header from '../../Header';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';

// export default function AddPage() {
//   const insets = useSafeAreaInsets();

//   const NextButton = (
//     <Pressable
//       onPress={() => {
//       }}
//       className="h-9 items-center justify-center rounded-xl bg-point px-4">
//       <Text className="font-paperSemiBold text-[14px] text-white">다음</Text>
//     </Pressable>
//   );

//   return (
//     <>
//       <Header
//         variant="title" //헤더 타입
//         title="여행 루트 만들기"
//         titleTone="brand" //제목 색상
//         right={NextButton}
//         showBack={false}
//       />
//       <ScrollView
//         className="px-5"
//         contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) + 64 }}>
//         {/* 폼/지도/목적지 리스트 등 */}
//       </ScrollView>
//     </>
//   );
// }
// // app/(tab)/add/index.tsx
import React, { useMemo, useRef, useState, ReactNode } from 'react';
import { ScrollView, Pressable, Text, View, TextInput, Modal, FlatList, TouchableOpacity, Platform } from 'react-native';
import Header from '../../Header';
import type { TextInputProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  MapView,
  Marker,
  Region,
  Polyline,
  PROVIDER_GOOGLE,
} from "../../../components/map/MapUnified";


import DateTimePicker from '@react-native-community/datetimepicker';


type LatLng = { lat: number; lng: number };
type Destination = { id: string; name: string; address?: string; location: LatLng; order: number; };
type TripDraft = {
  title: string;
  description: string;
  startDate?: Date | null;
  endDate?: Date | null;
  destinations: Destination[];
};

const GOOGLE_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY;

export default function AddPage() {
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState<TripDraft>({
    title: '',
    description: '',
    startDate: null,
    endDate: null,
    destinations: [],
  });

  const [searchOpen, setSearchOpen] = useState(false);

  const canNext = draft.title.trim().length > 0 && draft.startDate && draft.endDate && draft.destinations.length > 0;

  const NextButton = (
    <Pressable
      disabled={!canNext}
      onPress={() => {
        // TODO: 다음 단계 라우팅 or 저장
        // router.push('/(tab)/add/confirm') 같은 식
      }}
      className={`h-9 items-center justify-center rounded-xl px-4 ${canNext ? 'bg-point' : 'bg-muted-foreground/30'}`}>
      <Text className="font-paperSemiBold text-[14px] text-white">다음</Text>
    </Pressable>
  );

  const handleRemove = (id: string) => {
    setDraft(prev => {
      const remained = prev.destinations.filter(d => d.id !== id)
        .map((d, i) => ({ ...d, order: i + 1 })); // order 재정렬
      return { ...prev, destinations: remained };
    });
  };

  return (
    <>
      <Header
        variant="title"
        title="여행 루트 만들기"
        titleTone="brand"
        right={NextButton}
        showBack={false}
      />
      <ScrollView
        className="px-5"
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) + 64 }}>
        {/* 1) 기본 폼 */}
        <Card>
          <Label>여행 제목</Label>
          <Input
            placeholder="예 : 오사카 여름 여행"
            value={draft.title}
            onChangeText={(t: string) => setDraft((prev) => ({ ...prev, title: t }))}
          />

          <Label className="mt-3">설명</Label>
          <Input
            placeholder="여행 루트에 대해 설명하세요."
            multiline
            value={draft.description}
            onChangeText={(t: string) => setDraft((prev) => ({ ...prev, description: t }))}
          />

          <Label className="mt-3">여행 기간</Label>
          <DateRangePicker
            start={draft.startDate}
            end={draft.endDate}
            onChange={(start, end) =>
              setDraft((prev) => ({ ...prev, startDate: start, endDate: end }))
            }
          />
        </Card>

        {/* 2) 지도 */}
        <Card className="mt-5">
          <TripMap destinations={draft.destinations} />
        </Card>

        {/* 3) 목적지 리스트 */}
        <Card className="mt-5">
          <View className="mb-3 flex-row items-center justify-between">
            <Text className="text-base font-semibold">목적지 ({draft.destinations.length})</Text>
            <Pressable
              onPress={() => setSearchOpen(true)}
              className="h-8 justify-center rounded-lg bg-point px-3">
              <Text className="text-sm text-white">+ 추가</Text>
            </Pressable>
          </View>

          {draft.destinations.length === 0 ? (
            <EmptyBox text="우측 ‘+ 추가’로 목적지를 검색해 추가하세요." />
          ) : (
            <FlatList
              scrollEnabled={false}
              data={draft.destinations}
              keyExtractor={(item) => item.id}
              ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
              renderItem={({ item }) => (
                <View className="border-border/60 bg-card/60 flex-row items-center rounded-xl border p-3">
                  <View className="mr-3 h-7 w-7 items-center justify-center rounded-full bg-point/10">
                    <Text className="font-bold text-point">{item.order}</Text>
                  </View>
                  <View className="flex-1">
                    <Text className="font-medium">{item.name}</Text>
                    {!!item.address && (
                      <Text className="text-muted-foreground mt-0.5 text-xs">{item.address}</Text>
                    )}
                  </View>
                  <TouchableOpacity onPress={() => handleRemove(item.id)}>
                    <Text className="text-sm font-semibold text-red-500">삭제</Text>
                  </TouchableOpacity>
                </View>
              )}
            />
          )}
        </Card>
      </ScrollView>

      {/* 목적지 검색 모달 */}
      <PlaceSearchModal
        visible={searchOpen}
        onClose={() => setSearchOpen(false)}
        onPick={(place) => {
          setDraft((prev) => ({
            ...prev,
            destinations: [
              ...prev.destinations,
              {
                id: place.place_id ?? String(Date.now()),
                name: place.name,
                address: place.formatted_address,
                location: { lat: place.geometry.location.lat, lng: place.geometry.location.lng },
                order: prev.destinations.length + 1,
              },
            ],
          }));
          setSearchOpen(false);
        }}
      />
    </>
  );
}

/* ------------ 공용 UI(간단 버전) ------------- */
// Card
function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <View className={`rounded-2xl border border-border/60 bg-card/50 p-4 ${className}`}>
      {children}
    </View>
  );
}

// Label
function Label({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <Text className={`mb-2 text-sm font-semibold ${className}`}>{children}</Text>;
}

// Input (RN TextInput을 얇게 감싸서 className 유지)
type InputProps = TextInputProps & { className?: string };
function Input({ className = '', ...props }: InputProps) {
  return (
    <TextInput
      {...props}
      className={`rounded-xl border border-border/60 bg-background px-3 py-2 text-[14px] ${props.multiline ? 'min-h-[72px]' : ''} ${className}`}
      placeholderTextColor={'#9aa0a6'}
    />
  );
}
function EmptyBox({ text }: { text: string }) {
  return (
    <View className="rounded-xl border border-dashed border-border/60 p-4">
      <Text className="text-sm text-muted-foreground">{text}</Text>
    </View>
  );
}

/* ------------ 날짜 범위 선택 ------------- */
function DateRangePicker({
  start,
  end,
  onChange,
}: {
  start?: Date | null;
  end?: Date | null;
  onChange: (s: Date | null, e: Date | null) => void;
}) {
  const [showStart, setShowStart] = useState(false);
  const [showEnd, setShowEnd] = useState(false);

  return (
    <View className="flex-row gap-2">
      <Pressable onPress={() => setShowStart(true)} className="flex-1 rounded-xl border border-border/60 px-3 py-2">
        <Text className="text-[14px] text-foreground">
          {start ? start.toLocaleDateString() : '여행 날짜를 선택하세요.'}
        </Text>
      </Pressable>
      <Pressable onPress={() => setShowEnd(true)} className="flex-1 rounded-xl border border-border/60 px-3 py-2">
        <Text className="text-[14px] text-foreground">{end ? end.toLocaleDateString() : '마지막 날'}</Text>
      </Pressable>

      {showStart && (
        <DateTimePicker
          value={start ?? new Date()}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          onChange={(_, d) => {
            setShowStart(false);
            onChange(d ?? null, end ?? null);
          }}
        />
      )}
      {showEnd && (
        <DateTimePicker
          value={end ?? new Date()}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          onChange={(_, d) => {
            setShowEnd(false);
            onChange(start ?? null, d ?? null);
          }}
        />
      )}
    </View>
  );
}

/* ------------ 지도 섹션 ------------- */
function TripMap({ destinations }: { destinations: Destination[] }) {
  // region 계산(목적지 없으면 오사카 근처 예시)
  const region: Region = useMemo(() => {
    if (destinations.length === 0) {
      return {
        latitude: 34.6937,
        longitude: 135.5023,
        latitudeDelta: 0.15,
        longitudeDelta: 0.15,
      };
    }
    const lats = destinations.map(d => d.location.lat);
    const lngs = destinations.map(d => d.location.lng);
    const minLat = Math.min(...lats), maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
    const pad = 0.02;
    return {
      latitude: (minLat + maxLat) / 2,
      longitude: (minLng + maxLng) / 2,
      latitudeDelta: Math.max(0.05, (maxLat - minLat) + pad),
      longitudeDelta: Math.max(0.05, (maxLng - minLng) + pad),
    };
  }, [destinations]);

  return (
    <View className="h-64 overflow-hidden rounded-2xl">
      <MapView
        style={{ flex: 1 }}
        {...(Platform.OS !== "web"
          ? { provider: PROVIDER_GOOGLE }
          : { apiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY })}
        initialRegion={region}
        region={region}
      >
        {destinations.map((d) => (
          <Marker
            key={d.id}
            coordinate={{ latitude: d.location.lat, longitude: d.location.lng }}
          />
        ))}

        {/* 경로가 필요하면 */}
        <Polyline
          coordinates={destinations.map((d) => ({
            latitude: d.location.lat,
            longitude: d.location.lng,
          }))}
          strokeColor="#2563eb"
          strokeWidth={4}
        />
      </MapView>
    </View>
  );
}

/* ------------ 장소 검색 모달(Google Places Text Search) ------------- */
function PlaceSearchModal({
  visible,
  onClose,
  onPick,
}: {
  visible: boolean;
  onClose: () => void;
  onPick: (place: any) => void;
}) {
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);

  const search = async (text: string) => {
    setQ(text);
    if (!text.trim()) {
      setResults([]);
      return;
    }
    // 간단화를 위해 Text Search 사용(geometry 포함)
    try {
      setLoading(true);
      const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(
        text
      )}&language=ko&key=${GOOGLE_KEY}`;
      const res = await fetch(url);
      const json = await res.json();
      setResults(json.results ?? []);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} transparent>
      <View className="flex-1 bg-black/40">
        <View className="mt-auto rounded-t-3xl bg-background p-4" style={{ minHeight: '65%' }}>
          <View className="mb-3 flex-row items-center justify-between">
            <Text className="text-lg font-semibold">목적지 추가</Text>
            <TouchableOpacity onPress={onClose}><Text className="text-[15px] text-muted-foreground">닫기</Text></TouchableOpacity>
          </View>

          <TextInput
            value={q}
            onChangeText={search}
            placeholder="목적지를 검색하세요…"
            placeholderTextColor={'#9aa0a6'}
            className="mb-3 rounded-xl border border-border/60 bg-background px-3 py-2"
          />

          {loading ? (
            <Text className="text-sm text-muted-foreground">검색중…</Text>
          ) : (
            <FlatList
              data={results}
              keyExtractor={(item) => item.place_id}
              ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => onPick(item)}
                  className="flex-row items-start gap-3 rounded-2xl border border-border/60 bg-card/50 p-3">
                  <View className="h-7 w-7 items-center justify-center rounded-full bg-point/10">
                    <Text className="text-point">📍</Text>
                  </View>
                  <View className="flex-1">
                    <Text className="font-medium">{item.name}</Text>
                    {!!item.formatted_address && (
                      <Text className="mt-0.5 text-xs text-muted-foreground">{item.formatted_address}</Text>
                    )}
                  </View>
                </TouchableOpacity>
              )}
              ListEmptyComponent={<Text className="text-sm text-muted-foreground">검색 결과가 없습니다.</Text>}
              style={{ maxHeight: '75%' }}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}

