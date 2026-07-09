import React, { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import Header from "@/app/Header";
import Card from "@/components/ui/Card";
import DayItineraryMap from "@/components/trip/DayItineraryMap";
import { useToast } from "@/providers/ToastProvider";
import { BizError } from "@/services/api/dto";
import { getTravelDetail, ItineraryItemDto, TravelDetailDto } from "@/services/api/travel";

export default function TravelDetailPage() {
  const { travelId } = useLocalSearchParams<{ travelId: string }>();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(false);
  const [travel, setTravel] = useState<TravelDetailDto | null>(null);
  const [selectedDayId, setSelectedDayId] = useState<string | null>(null);

  useEffect(() => {
    if (!travelId) return;

    (async () => {
      try {
        setLoading(true);
        const data = await getTravelDetail(travelId);
        setTravel(data);
        setSelectedDayId(data.days?.[0]?.travelDayId ?? null);
      } catch (e) {
        const error = e as BizError;
        showToast({ message: error.message || "여행 상세를 불러오지 못했습니다.", type: "error" });
      } finally {
        setLoading(false);
      }
    })();
  }, [travelId, showToast]);

  const selectedItems = useMemo<ItineraryItemDto[]>(() => {
    if (!travel || !selectedDayId) return [];
    const day = travel.days.find((d) => d.travelDayId === selectedDayId);
    return day?.items ?? [];
  }, [travel, selectedDayId]);

  return (
    <>
      <Header variant="title" title="여행 상세" titleTone="dark" showBack />
      <View className="flex-1 bg-back-10">
        <ScrollView className="px-5" contentContainerStyle={{ paddingBottom: 96 }}>
          {loading ? (
            <Card>
              <Text className="font-paper text-rooty-600">불러오는 중...</Text>
            </Card>
          ) : !travel ? (
            <Card>
              <Text className="font-paper text-rooty-600">여행 정보를 찾을 수 없습니다.</Text>
            </Card>
          ) : (
            <>
              <Card>
                <Text className="text-xl font-paperSemiBold text-rooty-900">{travel.title}</Text>
                <Text className="mt-1 text-sm font-paper text-rooty-600">
                  {travel.startDate} ~ {travel.endDate}
                </Text>
                {!!travel.description && (
                  <Text className="mt-2 text-sm font-paper text-rooty-600">{travel.description}</Text>
                )}
              </Card>

              <Card>
                <Text className="mb-3 text-[13px] font-paper text-rooty-600">Day 일정</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View className="flex-row gap-2">
                    {travel.days.map((day) => {
                      const active = day.travelDayId === selectedDayId;
                      return (
                        <Pressable
                          key={day.travelDayId}
                          onPress={() => setSelectedDayId(day.travelDayId)}
                          className={[
                            "rounded-full border px-4 py-2",
                            active ? "border-point bg-point" : "border-rooty-300 bg-white",
                          ].join(" ")}
                        >
                          <Text className={active ? "font-paperSemiBold text-white" : "font-paper text-rooty-600"}>
                            Day {day.orderNo}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </ScrollView>
              </Card>

              <Card>
                <Text className="mb-2 text-[13px] font-paper text-rooty-600">지도</Text>
                <DayItineraryMap items={selectedItems} />
              </Card>

              <Card>
                <Text className="mb-2 text-[13px] font-paper text-rooty-600">Itinerary</Text>
                {selectedItems.length === 0 ? (
                  <Text className="text-sm font-paper text-rooty-600">해당 Day 일정이 없습니다.</Text>
                ) : (
                  <View className="gap-2">
                    {selectedItems.map((item) => (
                      <View key={item.itemId} className="rounded-xl border border-rooty-300 bg-white p-3">
                        <Text className="font-paperSemiBold text-rooty-900">
                          {item.orderNo}. {item.itemType}
                        </Text>
                        {item.itemType === "PLACE" && item.placeVisit && (
                          <>
                            <Text className="mt-1 font-paperSemiBold text-rooty-900">
                              {item.placeVisit.location.name}
                            </Text>
                            <Text className="mt-1 text-xs font-paper text-rooty-600">
                              체류 {item.placeVisit.stayMinutes}분
                            </Text>
                          </>
                        )}
                        {item.itemType === "MOVE" && item.moveSegment && (
                          <Text className="mt-1 text-xs font-paper text-rooty-600">
                            이동수단: {item.moveSegment.transportType}
                          </Text>
                        )}
                      </View>
                    ))}
                  </View>
                )}
              </Card>
            </>
          )}
        </ScrollView>
      </View>
    </>
  );
}
