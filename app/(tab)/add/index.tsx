// /app/(tab)/add/index.tsx

import React, { useRef, useState } from "react";
import { ScrollView, FlatList, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Header from "../../Header";

import Card from "../../../components/ui/Card";
import Label from "../../../components/ui/Label";
import Input from "../../../components/ui/Input";
import DateRangePicker from "../../../components/trip/DateRangePicker";
import TripMap, { TripMapHandle } from "../../../components/trip/TripMap";
import PlaceSearchModal from "../../../components/trip/PlaceSearchModal";
import DestinationItem from "../../../components/trip/DestinationItem";

import type { Destination, TripDraft } from "../../../types/trip";

const DEBUG_MAP = true;

const MOCK_DESTS: Destination[] = [
  {
    id: "d1",
    name: "오사카 성",
    address: "Osaka Castle",
    location: { lat: 34.687315, lng: 135.525904 },
    order: 1,
  },
  {
    id: "d2",
    name: "도톤보리",
    address: "Dotonbori",
    location: { lat: 34.668722, lng: 135.501297 },
    order: 2,
  },
  {
    id: "d3",
    name: "유니버설 스튜디오 재팬",
    address: "USJ",
    location: { lat: 34.665442, lng: 135.432338 },
    order: 3,
  },
];

export default function AddPage() {
  const insets = useSafeAreaInsets();
  const mapRef = useRef<TripMapHandle>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const handleSelectDest = (id: string) => {
    setSelectedId(id);
    mapRef.current?.focusById(id, 0.05); // delta로 확대 정도 조절
  };
  const [draft, setDraft] = useState<TripDraft>({
    title: "",
    description: "",
    startDate: null,
    endDate: null,
    destinations: DEBUG_MAP ? MOCK_DESTS : [],
  });

  const [searchOpen, setSearchOpen] = useState(false);

  const canNext =
    draft.title.trim().length > 0 &&
    !!draft.startDate &&
    !!draft.endDate &&
    draft.destinations.length > 0 &&
    draft.destinations.length >= 2;

  const NextButton = (
    <Pressable
      onPress={() => {}}
      className={[
        "h-9 items-center justify-center rounded-xl px-4",
        canNext ? "bg-point" : "bg-rooty-300",
      ].join(" ")}
      disabled={!canNext}
    >
      <Text className="font-paperSemiBold text-[14px] text-white">다음</Text>
    </Pressable>
  );

  const handleRemove = (id: string) => {
    setDraft((prev) => {
      const remained = prev.destinations
        .filter((d) => d.id !== id)
        .map((d, i) => ({ ...d, order: i + 1 }));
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

      {/* TripCard 톤: 연회색 배경 */}
      <View className="flex-1 bg-main-10/25">
        <ScrollView
          className="px-5"
          contentContainerStyle={{
            paddingBottom: Math.max(insets.bottom, 16) + 64,
          }}
        >
          {/* 1) 기본 폼 */}
          <Card>
            <Label>여행 제목</Label>
            <Input
              placeholder="예 : 오사카 여름 여행"
              value={draft.title}
              onChangeText={(t: string) =>
                setDraft((p) => ({ ...p, title: t }))
              }
            />

            <Label className="mt-3">설명</Label>
            <Input
              placeholder="여행 루트에 대해 설명하세요."
              multiline
              value={draft.description}
              onChangeText={(t: string) =>
                setDraft((p) => ({ ...p, description: t }))
              }
            />

            <Label className="mt-3">여행 기간</Label>
            <DateRangePicker
              start={draft.startDate}
              end={draft.endDate}
              onChange={(start, end) =>
                setDraft((p) => ({ ...p, startDate: start, endDate: end }))
              }
            />
          </Card>

          {/* 2) 지도 */}
          <Card className="mt-5">
            <TripMap
              ref={mapRef}
              destinations={draft.destinations}
              showPolyline={false}
              selectedId={selectedId ?? undefined}
            />
          </Card>

          {/* 3) 목적지 리스트 */}
          <Card className="mt-5">
            <View className="mb-3 flex-row items-center justify-between">
              <Text className="text-base font-semibold text-rooty-900">
                목적지 ({draft.destinations.length})
              </Text>
              <Pressable
                onPress={() => setSearchOpen(true)}
                className="h-8 justify-center rounded-lg bg-point px-3"
              >
                <Text className="text-sm text-white">+ 추가</Text>
              </Pressable>
            </View>

            {draft.destinations.length === 0 ? (
              <View className="rounded-xl border border-dashed border-rooty-300 p-4">
                <Text className="text-sm text-rooty-600">
                  우측 ‘+ 추가’로 목적지를 검색해 추가하세요.
                </Text>
              </View>
            ) : (
              <FlatList
                scrollEnabled={false}
                data={draft.destinations}
                keyExtractor={(item) => item.id}
                ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
                renderItem={({ item }) => (
                  <Pressable onPress={() => handleSelectDest(item.id)}>
                    <DestinationItem item={item} onRemove={handleRemove} />
                  </Pressable>
                )}
              />
            )}
          </Card>
        </ScrollView>
      </View>

      {/* 목적지 검색 모달 */}
      <PlaceSearchModal
        visible={searchOpen}
        onClose={() => setSearchOpen(false)}
        onPick={(place) => {
          const lat =
            typeof place?.geometry?.location?.lat === "function"
              ? place.geometry.location.lat()
              : place?.geometry?.location?.lat;
          const lng =
            typeof place?.geometry?.location?.lng === "function"
              ? place.geometry.location.lng()
              : place?.geometry?.location?.lng;

          setDraft((prev) => ({
            ...prev,
            destinations: [
              ...prev.destinations,
              {
                id: place.place_id ?? String(Date.now()),
                name: place.name,
                address: place.formatted_address,
                location: { lat, lng },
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
