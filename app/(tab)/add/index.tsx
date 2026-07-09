import React, { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react-native";
import Header from "@/app/Header";
import Card from "@/components/ui/Card";
import DateRangePicker from "@/components/trip/DateRangePicker";
import Input from "@/components/ui/Input";
import PlaceSearchModal, {
  PlaceSearchItem,
} from "@/components/trip/PlaceSearchModal";
import DayItineraryMap from "@/components/trip/DayItineraryMap";
import { useToast } from "@/providers/ToastProvider";
import { BizError } from "@/services/api/dto";
import {
  addMoveItem,
  addPlaceItem,
  createTravel,
  deleteItineraryItem,
  getTravelDayItems,
  getTravelDays,
  ItineraryItemDto,
  reorderTravelDayItems,
  TransportType,
  TravelDaySummaryDto,
  TravelVisibility,
  updateMoveItem,
  updatePlaceItem,
} from "@/services/api/travel";

const VISIBILITY_OPTIONS: { value: TravelVisibility; label: string }[] = [
  { value: "PRIVATE", label: "나만" },
  { value: "FOLLOWER", label: "팔로워" },
  { value: "PUBLIC", label: "전체 공개" },
];

const TRANSPORT_OPTIONS: TransportType[] = [
  "WALK",
  "TRANSIT",
  "DRIVE",
  "BICYCLE",
];

function formatDate(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function dayDiff(start: Date | null, end: Date | null) {
  if (!start || !end) return 0;
  const s = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime();
  const e = new Date(end.getFullYear(), end.getMonth(), end.getDate()).getTime();
  const diff = Math.floor((e - s) / 86_400_000) + 1;
  return diff > 0 ? diff : 0;
}

function getTransportLabel(t: TransportType) {
  if (t === "WALK") return "도보";
  if (t === "TRANSIT") return "대중교통";
  if (t === "DRIVE") return "차량";
  return "자전거";
}

export default function AddPage() {
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [visibility, setVisibility] = useState<TravelVisibility>("PUBLIC");

  const [travelId, setTravelId] = useState<string | null>(null);
  const [days, setDays] = useState<TravelDaySummaryDto[]>([]);
  const [selectedDayId, setSelectedDayId] = useState<string | null>(null);
  const [itemsByDay, setItemsByDay] = useState<Record<string, ItineraryItemDto[]>>({});

  const [placeSearchOpen, setPlaceSearchOpen] = useState(false);
  const [placeMemo, setPlaceMemo] = useState("");
  const [stayMinutes, setStayMinutes] = useState("60");
  const [moveMemo, setMoveMemo] = useState("");
  const [transportType, setTransportType] = useState<TransportType>("TRANSIT");
  const [fromLocationId, setFromLocationId] = useState<string | null>(null);
  const [toLocationId, setToLocationId] = useState<string | null>(null);

  const [creatingTravel, setCreatingTravel] = useState(false);
  const [loadingDayItems, setLoadingDayItems] = useState(false);
  const [savingItem, setSavingItem] = useState(false);

  const totalDays = dayDiff(startDate, endDate);
  const selectedItems = useMemo(
    () => (selectedDayId ? itemsByDay[selectedDayId] ?? [] : []),
    [itemsByDay, selectedDayId]
  );

  const placeItems = useMemo(
    () => selectedItems.filter((item) => item.itemType === "PLACE" && item.placeVisit),
    [selectedItems]
  );

  useEffect(() => {
    setFromLocationId(null);
    setToLocationId(null);
  }, [selectedDayId]);

  const canCreateTravel =
    title.trim().length > 0 &&
    !!startDate &&
    !!endDate &&
    totalDays > 0 &&
    !creatingTravel;

  const loadDayItems = async (travelDayId: string) => {
    try {
      setLoadingDayItems(true);
      const items = await getTravelDayItems(travelDayId);
      setItemsByDay((prev) => ({ ...prev, [travelDayId]: items }));
    } catch (e) {
      const error = e as BizError;
      showToast({
        message: error.message || "일정을 불러오지 못했습니다.",
        type: "error",
      });
    } finally {
      setLoadingDayItems(false);
    }
  };

  const bootstrapAfterCreate = async (nextTravelId: string) => {
    const dayList = await getTravelDays(nextTravelId);
    setDays(dayList);
    if (!dayList.length) return;

    const firstDayId = dayList[0].travelDayId;
    setSelectedDayId(firstDayId);
    await loadDayItems(firstDayId);
  };

  const handleCreateTravel = async () => {
    if (!canCreateTravel || !startDate || !endDate) return;

    if (endDate < startDate) {
      showToast({ message: "종료일은 시작일보다 빠를 수 없습니다.", type: "error" });
      return;
    }

    try {
      setCreatingTravel(true);
      const created = await createTravel({
        title: title.trim(),
        description: description.trim() || undefined,
        startDate: formatDate(startDate),
        endDate: formatDate(endDate),
        visibility,
      });
      setTravelId(created.travelId);
      await bootstrapAfterCreate(created.travelId);
      showToast({ message: "여행이 생성되었습니다. Day별 일정을 추가해 보세요.", type: "success" });
    } catch (e) {
      const error = e as BizError;
      showToast({ message: error.message || "여행 생성에 실패했습니다.", type: "error" });
    } finally {
      setCreatingTravel(false);
    }
  };

  const handleSelectDay = async (dayId: string) => {
    setSelectedDayId(dayId);
    if (!itemsByDay[dayId]) {
      await loadDayItems(dayId);
    }
  };

  const handleAddPlace = async (place: PlaceSearchItem) => {
    if (!selectedDayId || savingItem) return;

    const lat = Number(place.geometry?.location?.lat);
    const lng = Number(place.geometry?.location?.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      showToast({ message: "장소 좌표를 확인할 수 없습니다.", type: "error" });
      return;
    }

    try {
      setSavingItem(true);
      await addPlaceItem(selectedDayId, {
        orderNo: selectedItems.length + 1,
        memo: placeMemo.trim() || undefined,
        googlePlaceId: place.place_id,
        name: place.name,
        address: place.formatted_address,
        latitude: lat,
        longitude: lng,
        stayMinutes: Math.max(1, Number(stayMinutes) || 60),
      });
      setPlaceSearchOpen(false);
      setPlaceMemo("");
      await loadDayItems(selectedDayId);
      showToast({ message: "장소를 추가했습니다.", type: "success" });
    } catch (e) {
      const error = e as BizError;
      showToast({ message: error.message || "장소 추가에 실패했습니다.", type: "error" });
    } finally {
      setSavingItem(false);
    }
  };

  const handleAddMove = async () => {
    if (!selectedDayId || !fromLocationId || !toLocationId || savingItem) return;
    if (fromLocationId === toLocationId) {
      showToast({ message: "출발지와 도착지는 달라야 합니다.", type: "error" });
      return;
    }

    try {
      setSavingItem(true);
      await addMoveItem(selectedDayId, {
        orderNo: selectedItems.length + 1,
        memo: moveMemo.trim() || undefined,
        fromLocationId,
        toLocationId,
        transportType,
      });
      setMoveMemo("");
      await loadDayItems(selectedDayId);
      showToast({ message: "이동 구간을 추가했습니다.", type: "success" });
    } catch (e) {
      const error = e as BizError;
      showToast({ message: error.message || "이동 구간 추가에 실패했습니다.", type: "error" });
    } finally {
      setSavingItem(false);
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!selectedDayId || savingItem) return;
    try {
      setSavingItem(true);
      await deleteItineraryItem(itemId);
      await loadDayItems(selectedDayId);
      showToast({ message: "아이템을 삭제했습니다.", type: "success" });
    } catch (e) {
      const error = e as BizError;
      showToast({ message: error.message || "삭제에 실패했습니다.", type: "error" });
    } finally {
      setSavingItem(false);
    }
  };

  const handleMoveItemOrder = async (index: number, direction: -1 | 1) => {
    if (!selectedDayId || savingItem) return;
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= selectedItems.length) return;

    const reordered = [...selectedItems];
    const current = reordered[index];
    reordered[index] = reordered[nextIndex];
    reordered[nextIndex] = current;

    try {
      setSavingItem(true);
      await reorderTravelDayItems(selectedDayId, {
        itemIds: reordered.map((item) => item.itemId),
      });
      await loadDayItems(selectedDayId);
    } catch (e) {
      const error = e as BizError;
      showToast({ message: error.message || "순서 변경에 실패했습니다.", type: "error" });
    } finally {
      setSavingItem(false);
    }
  };

  const handlePlaceStayExtend = async (item: ItineraryItemDto) => {
    if (!selectedDayId || !item.placeVisit || savingItem) return;
    try {
      setSavingItem(true);
      await updatePlaceItem(item.itemId, {
        stayMinutes: item.placeVisit.stayMinutes + 30,
      });
      await loadDayItems(selectedDayId);
    } catch (e) {
      const error = e as BizError;
      showToast({ message: error.message || "장소 정보 수정에 실패했습니다.", type: "error" });
    } finally {
      setSavingItem(false);
    }
  };

  const handleMoveTransportCycle = async (item: ItineraryItemDto) => {
    if (!selectedDayId || !item.moveSegment || savingItem) return;
    const current = item.moveSegment.transportType;
    const next = TRANSPORT_OPTIONS[(TRANSPORT_OPTIONS.indexOf(current) + 1) % TRANSPORT_OPTIONS.length];

    try {
      setSavingItem(true);
      await updateMoveItem(item.itemId, { transportType: next });
      await loadDayItems(selectedDayId);
    } catch (e) {
      const error = e as BizError;
      showToast({ message: error.message || "이동 정보 수정에 실패했습니다.", type: "error" });
    } finally {
      setSavingItem(false);
    }
  };

  return (
    <>
      <Header
        variant="title"
        title="여행 루트 만들기"
        titleTone="brand"
        showBack
        right={
          travelId ? (
            <Pressable
              onPress={() =>
                router.push({ pathname: "/(tab)/mytravel/[travelId]", params: { travelId } })
              }
              className="h-9 items-center justify-center rounded-xl bg-point px-4"
            >
              <Text className="font-paperSemiBold text-[14px] text-white">생성 완료</Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={handleCreateTravel}
              className={[
                "h-9 items-center justify-center rounded-xl px-4",
                canCreateTravel ? "bg-point" : "bg-rooty-300",
              ].join(" ")}
              disabled={!canCreateTravel}
            >
              <Text className="font-paperSemiBold text-[14px] text-white">
                {creatingTravel ? "생성 중..." : "여행 생성"}
              </Text>
            </Pressable>
          )
        }
      />

      <View className="flex-1 bg-back-10">
        <ScrollView
          className="px-5"
          contentContainerStyle={{
            paddingBottom: Math.max(insets.bottom, 16) + 72,
          }}
        >
          <Card>
            <Text className="mb-2 text-[13px] font-paper text-rooty-600">기본 정보</Text>
            <Input placeholder="여행 제목" value={title} onChangeText={setTitle} />

            <Text className="mb-2 mt-3 text-[13px] font-paper text-rooty-600">설명 (선택)</Text>
            <Input
              placeholder="여행 설명"
              value={description}
              onChangeText={setDescription}
              multiline
            />

            <Text className="mb-2 mt-3 text-[13px] font-paper text-rooty-600">여행 기간</Text>
            <DateRangePicker
              start={startDate}
              end={endDate}
              onChange={(s, e) => {
                setStartDate(s);
                setEndDate(e);
              }}
            />

            <Text className="mb-2 mt-3 text-[13px] font-paper text-rooty-600">공개 범위</Text>
            <View className="flex-row gap-2">
              {VISIBILITY_OPTIONS.map((option) => {
                const active = option.value === visibility;
                return (
                  <Pressable
                    key={option.value}
                    onPress={() => setVisibility(option.value)}
                    className={[
                      "rounded-xl border px-3 py-2",
                      active ? "border-point bg-point/10" : "border-rooty-300 bg-white",
                    ].join(" ")}
                  >
                    <Text className={active ? "font-paperSemiBold text-point" : "font-paper text-rooty-600"}>
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View className="mt-4 rounded-xl bg-main-10 p-3">
              <Text className="font-paperSemiBold text-rooty-900">
                {totalDays > 0 ? `${Math.max(totalDays - 1, 0)}박 ${totalDays}일` : "여행 기간을 선택하세요"}
              </Text>
              {totalDays > 0 && (
                <View className="mt-2 flex-row flex-wrap gap-2">
                  {Array.from({ length: totalDays }).map((_, idx) => (
                    <View key={idx} className="rounded-full bg-white px-3 py-1">
                      <Text className="text-xs font-paper text-rooty-600">Day {idx + 1}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {!!travelId && (
              <Text className="mt-3 text-xs font-paper text-point">생성된 여행 ID: {travelId}</Text>
            )}
          </Card>

          {!!travelId && (
            <>
              <Card>
                <Text className="mb-3 text-[13px] font-paper text-rooty-600">Day 선택</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View className="flex-row gap-2">
                    {days.map((day) => {
                      const active = day.travelDayId === selectedDayId;
                      return (
                        <Pressable
                          key={day.travelDayId}
                          onPress={() => handleSelectDay(day.travelDayId)}
                          className={[
                            "rounded-full border px-4 py-2",
                            active ? "border-point bg-point" : "border-rooty-300 bg-white",
                          ].join(" ")}
                        >
                          <Text
                            className={
                              active ? "font-paperSemiBold text-white" : "font-paper text-rooty-600"
                            }
                          >
                            Day {day.orderNo}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </ScrollView>
              </Card>

              {!!selectedDayId && (
                <>
                  <Card>
                    <Text className="mb-2 text-[13px] font-paper text-rooty-600">장소 추가</Text>
                    <Input
                      placeholder="장소 메모 (선택)"
                      value={placeMemo}
                      onChangeText={setPlaceMemo}
                    />
                    <Text className="mb-2 mt-3 text-[13px] font-paper text-rooty-600">체류 시간(분)</Text>
                    <Input
                      placeholder="60"
                      keyboardType="numeric"
                      value={stayMinutes}
                      onChangeText={setStayMinutes}
                    />
                    <Pressable
                      onPress={() => setPlaceSearchOpen(true)}
                      className="mt-3 flex-row items-center justify-center rounded-xl bg-point py-3"
                      disabled={savingItem}
                    >
                      <Plus size={16} color="#fff" />
                      <Text className="ml-1 font-paperSemiBold text-white">장소 검색 후 추가</Text>
                    </Pressable>
                  </Card>

                  <Card>
                    <Text className="mb-2 text-[13px] font-paper text-rooty-600">이동 구간 추가</Text>
                    <Text className="mb-2 text-xs font-paper text-rooty-600">출발지</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      <View className="flex-row gap-2">
                        {placeItems.map((item) => {
                          const locationId = item.placeVisit!.location.locationId;
                          const active = locationId === fromLocationId;
                          return (
                            <Pressable
                              key={`from-${item.itemId}`}
                              onPress={() => setFromLocationId(locationId)}
                              className={[
                                "rounded-full border px-3 py-1",
                                active ? "border-point bg-point/10" : "border-rooty-300 bg-white",
                              ].join(" ")}
                            >
                              <Text className={active ? "text-point" : "text-rooty-600"}>
                                {item.placeVisit?.location.name}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    </ScrollView>

                    <Text className="mb-2 mt-3 text-xs font-paper text-rooty-600">도착지</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      <View className="flex-row gap-2">
                        {placeItems.map((item) => {
                          const locationId = item.placeVisit!.location.locationId;
                          const active = locationId === toLocationId;
                          return (
                            <Pressable
                              key={`to-${item.itemId}`}
                              onPress={() => setToLocationId(locationId)}
                              className={[
                                "rounded-full border px-3 py-1",
                                active ? "border-point bg-point/10" : "border-rooty-300 bg-white",
                              ].join(" ")}
                            >
                              <Text className={active ? "text-point" : "text-rooty-600"}>
                                {item.placeVisit?.location.name}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    </ScrollView>

                    <Text className="mb-2 mt-3 text-xs font-paper text-rooty-600">이동 수단</Text>
                    <View className="flex-row flex-wrap gap-2">
                      {TRANSPORT_OPTIONS.map((option) => {
                        const active = option === transportType;
                        return (
                          <Pressable
                            key={option}
                            onPress={() => setTransportType(option)}
                            className={[
                              "rounded-full border px-3 py-1",
                              active ? "border-point bg-point" : "border-rooty-300 bg-white",
                            ].join(" ")}
                          >
                            <Text className={active ? "text-white" : "text-rooty-600"}>{getTransportLabel(option)}</Text>
                          </Pressable>
                        );
                      })}
                    </View>

                    <Text className="mb-2 mt-3 text-[13px] font-paper text-rooty-600">이동 메모 (선택)</Text>
                    <Input placeholder="이동" value={moveMemo} onChangeText={setMoveMemo} />

                    <Pressable
                      onPress={handleAddMove}
                      className={[
                        "mt-3 rounded-xl py-3",
                        fromLocationId && toLocationId ? "bg-main-100" : "bg-rooty-300",
                      ].join(" ")}
                      disabled={!fromLocationId || !toLocationId || savingItem}
                    >
                      <Text className="text-center font-paperSemiBold text-white">이동 구간 추가</Text>
                    </Pressable>
                  </Card>

                  <Card>
                    <Text className="mb-2 text-[13px] font-paper text-rooty-600">현재 Day 일정</Text>
                    {loadingDayItems ? (
                      <Text className="text-sm font-paper text-rooty-600">불러오는 중...</Text>
                    ) : selectedItems.length === 0 ? (
                      <Text className="text-sm font-paper text-rooty-600">
                        아직 일정이 없습니다. 장소를 먼저 추가해 보세요.
                      </Text>
                    ) : (
                      <FlatList
                        scrollEnabled={false}
                        data={selectedItems}
                        keyExtractor={(item) => item.itemId}
                        ItemSeparatorComponent={() => <View className="h-2" />}
                        renderItem={({ item, index }) => (
                          <View className="rounded-xl border border-rooty-300 bg-white p-3">
                            <View className="flex-row items-center justify-between">
                              <Text className="font-paperSemiBold text-rooty-900">
                                {item.orderNo}. {item.itemType === "PLACE" ? "PLACE" : "MOVE"}
                              </Text>
                              <View className="flex-row items-center gap-3">
                                <Pressable onPress={() => handleMoveItemOrder(index, -1)}>
                                  <ChevronUp size={16} color="#666" />
                                </Pressable>
                                <Pressable onPress={() => handleMoveItemOrder(index, 1)}>
                                  <ChevronDown size={16} color="#666" />
                                </Pressable>
                                <Pressable onPress={() => handleDeleteItem(item.itemId)}>
                                  <Trash2 size={15} color="#ef4444" />
                                </Pressable>
                              </View>
                            </View>

                            {item.itemType === "PLACE" && item.placeVisit && (
                              <>
                                <Text className="mt-2 font-paperSemiBold text-rooty-900">
                                  {item.placeVisit.location.name}
                                </Text>
                                <Text className="mt-1 text-xs font-paper text-rooty-600">
                                  {item.placeVisit.location.address}
                                </Text>
                                <Text className="mt-1 text-xs font-paper text-rooty-600">
                                  체류 {item.placeVisit.stayMinutes}분
                                </Text>
                                {!!item.memo && (
                                  <Text className="mt-1 text-xs font-paper text-rooty-600">메모: {item.memo}</Text>
                                )}
                                <Pressable
                                  onPress={() => handlePlaceStayExtend(item)}
                                  className="mt-2 self-start rounded-full bg-main-10 px-3 py-1"
                                >
                                  <Text className="text-xs font-paperSemiBold text-main-100">+30분 수정</Text>
                                </Pressable>
                              </>
                            )}

                            {item.itemType === "MOVE" && item.moveSegment && (
                              <>
                                <Text className="mt-2 text-sm font-paper text-rooty-600">
                                  이동수단: {getTransportLabel(item.moveSegment.transportType)}
                                </Text>
                                <Text className="mt-1 text-xs font-paper text-rooty-600">
                                  거리 {item.moveSegment.distanceMeters ?? "-"}m / {" "}
                                  {item.moveSegment.durationSeconds
                                    ? `${Math.round(item.moveSegment.durationSeconds / 60)}분`
                                    : "-"}
                                </Text>
                                {!!item.memo && (
                                  <Text className="mt-1 text-xs font-paper text-rooty-600">메모: {item.memo}</Text>
                                )}
                                <Pressable
                                  onPress={() => handleMoveTransportCycle(item)}
                                  className="mt-2 self-start rounded-full bg-main-10 px-3 py-1"
                                >
                                  <Text className="text-xs font-paperSemiBold text-main-100">이동수단 변경</Text>
                                </Pressable>
                              </>
                            )}
                          </View>
                        )}
                      />
                    )}
                  </Card>

                  <Card>
                    <Text className="mb-2 text-[13px] font-paper text-rooty-600">지도</Text>
                    <DayItineraryMap items={selectedItems} />
                  </Card>
                </>
              )}
            </>
          )}
        </ScrollView>
      </View>

      <PlaceSearchModal
        visible={placeSearchOpen}
        onClose={() => setPlaceSearchOpen(false)}
        onPick={handleAddPlace}
      />
    </>
  );
}
