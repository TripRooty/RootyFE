// components/trip/PlaceSearchModal.tsx

import React, { useEffect, useState } from "react";
import {
  FlatList,
  Modal,
  Platform,
  Text,
  TouchableOpacity,
  View,
  TouchableWithoutFeedback,
  Dimensions,
} from "react-native";
import SearchBar from "@/components/ui/SearchBar";
import { MapPin } from "lucide-react-native";
import { colors } from "@/lib/theme";
import { useSafeAreaInsets } from "react-native-safe-area-context"; // ✅ 추가
import { searchPlaceCache } from "@/services/api/travel";

export type PlaceSearchItem = {
  place_id: string;
  name: string;
  formatted_address: string;
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
};

function normalizeCacheResults(payload: unknown): PlaceSearchItem[] {
  if (!payload || typeof payload !== "object") return [];
  const src = payload as any;
  const candidates: any[] = Array.isArray(src.results)
    ? src.results
    : Array.isArray(src.places)
      ? src.places
      : [];

  return candidates
    .map((r) => ({
      place_id: String(r.place_id ?? r.id ?? ""),
      name: String(r.name ?? r.displayName?.text ?? r.displayName ?? ""),
      formatted_address: String(
        r.formatted_address ?? r.formattedAddress ?? r.vicinity ?? ""
      ),
      geometry: {
        location: {
          lat:
            typeof r?.geometry?.location?.lat === "function"
              ? r.geometry.location.lat()
              : (r?.geometry?.location?.lat ?? r?.location?.latitude),
          lng:
            typeof r?.geometry?.location?.lng === "function"
              ? r.geometry.location.lng()
              : (r?.geometry?.location?.lng ?? r?.location?.longitude),
        },
      },
    }))
    .filter(
      (item) =>
        !!item.place_id &&
        !!item.name &&
        Number.isFinite(item.geometry.location.lat) &&
        Number.isFinite(item.geometry.location.lng)
    );
}

export default function PlaceSearchModal({
  visible,
  onClose,
  onPick,
}: {
  visible: boolean;
  onClose: () => void;
  onPick: (place: PlaceSearchItem) => void;
}) {
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);

  const search = async (text: string) => {
    setQ(text);
    if (!text.trim()) return setResults([]);

    setLoading(true);
    try {
      const cache = await searchPlaceCache(text.trim());
      const parsed = JSON.parse(cache.responseJson || "{}");
      setResults(normalizeCacheResults(parsed));
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    const term = q.trim();
    if (!term) {
      setResults([]);
      return;
    }
    const id = setTimeout(() => {
      search(term); 
    }, 200); 

    return () => clearTimeout(id); 
  }, [q]);     
  const insets = useSafeAreaInsets();
  const { height: W_HEIGHT } = Dimensions.get("window");
  const SHEET_HEIGHT = Math.round(W_HEIGHT * 0.7); // 원하는 비율로 조절 (예: 65~75%)

  return (
    <Modal
      visible={visible}
      animationType="fade" // 배경은 fade로, 시트만 고정 위치
      onRequestClose={onClose}
      transparent
    >
      {/* 검은 딤 배경 */}
      <View className="flex-1" style={{ backgroundColor: "rgba(0,0,0,0.3)" }}>
        {/* 바깥 딤 탭하면 닫힘 (원치 않으면 이 블록 제거) */}
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={{ position: "absolute", inset: 0 }} />
        </TouchableWithoutFeedback>

        {/* 하단 흰 시트 */}
        <View
          className="mt-auto rounded-t-3xl bg-white p-4"
          style={{
            height: SHEET_HEIGHT, // ✅ 고정 높이
            paddingBottom: (Platform.OS !== "web" ? insets.bottom : 0) + 12,
          }}
        >
          <View className="mb-3 flex-row items-center justify-between">
            <Text className="text-lg font-paperMedium text-rooty-900">
              목적지 추가
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Text className="text-[15px] font-paper text-rooty-600">
                닫기
              </Text>
            </TouchableOpacity>
          </View>

          <SearchBar
            value={q}
            onChangeText={setQ} // ✅ 입력값만 반영
            onSubmit={(t) => search(t)} // 엔터(검색) 시 즉시 호출 유지
            placeholder="목적지를 검색하세요…"
            autoFocus
            rounded="xl"
            borderColor="#E5E7EB"
            showClear
            className="mb-3"
          />

          {loading ? (
            <Text className="text-sm font-paperMedium text-rooty-600">
              검색중…
            </Text>
          ) : (
            <FlatList
              data={results}
              keyExtractor={(item) => item.place_id}
              ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => onPick(item)}
                  className="flex-row items-start gap-3 rounded-2xl border border-rooty-300 bg-white p-3"
                >
                  <View className="h-7 w-7 items-center justify-center rounded-full bg-point/10">
                    <MapPin size={14} color={colors.point} />
                  </View>
                  <View className="flex-1">
                    <Text className="font-paperMedium text-rooty-900">
                      {item.name}
                    </Text>
                    {!!item.formatted_address && (
                      <Text className="mt-0.5 text-xs font-paper text-rooty-600">
                        {item.formatted_address}
                      </Text>
                    )}
                  </View>
                </TouchableOpacity>
              )}
              style={{ maxHeight: "75%" }}
              ListEmptyComponent={
                <Text className="text-sm font-paper text-rooty-600">
                  검색 결과가 없습니다.
                </Text>
              }
            />
          )}
        </View>
      </View>
    </Modal>
  );
}
