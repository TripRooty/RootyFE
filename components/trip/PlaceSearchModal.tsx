// components/trip/PlaceSearchModal.tsx

import React, { useEffect, useState } from "react";
import {
  FlatList,
  Modal,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  TouchableWithoutFeedback,
  Dimensions,
} from "react-native";
import SearchBar from "@/components/ui/SearchBar";
import { MapPin } from "lucide-react-native";
import { colors } from "@/lib/theme";
import { useSafeAreaInsets } from "react-native-safe-area-context"; // ✅ 추가

const IOS_PLACES_KEY = process.env.EXPO_PUBLIC_IOS_PLACES_KEY;
const IOS_BUNDLE_ID = "com.TripRooty.app";
const GOOGLE_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY;

export default function PlaceSearchModal({
  visible,
  onClose,
  onPick,
}: {
  visible: boolean;
  onClose: () => void;
  onPick: (place: any) => void;
}) {
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);

  const search = async (text: string) => {
    setQ(text);
    if (!text.trim()) return setResults([]);

    setLoading(true);
    try {
      if (Platform.OS === "web") {
        const g = (window as any).google;
        if (!g?.maps?.places) {
          setResults([]);
          return;
        }
        const svc = new g.maps.places.PlacesService(
          document.createElement("div")
        );
        const req = { query: text, language: "ko" };
        await new Promise<void>((resolve) => {
          svc.textSearch(req, (res: any[] = [], status: string) => {
            if (status === g.maps.places.PlacesServiceStatus.OK) {
              const normalized = res.map((r: any) => ({
                place_id: r.place_id,
                name: r.name,
                formatted_address: r.formatted_address,
                geometry: {
                  location: {
                    lat:
                      typeof r?.geometry?.location?.lat === "function"
                        ? r.geometry.location.lat()
                        : r?.geometry?.location?.lat,
                    lng:
                      typeof r?.geometry?.location?.lng === "function"
                        ? r.geometry.location.lng()
                        : r?.geometry?.location?.lng,
                  },
                },
              }));
              setResults(normalized);
            } else setResults([]);
            resolve();
          });
        });
      } else if (Platform.OS === "ios") {
        if (!IOS_PLACES_KEY) {
          console.warn("iOS Places API 키가 비었습니다.");
          setResults([]);
          return;
        }
        const r = await fetch(
          "https://places.googleapis.com/v1/places:searchText",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Goog-Api-Key": IOS_PLACES_KEY,
              "X-Goog-FieldMask":
                "places.id,places.displayName,places.formattedAddress,places.location",
              "X-Ios-Bundle-Identifier": IOS_BUNDLE_ID,
            },
            body: JSON.stringify({ textQuery: text, languageCode: "ko" }),
          }
        );
        const data = await r.json();
        if (data.error) {
          console.error("Places v1 error", data.error);
          setResults([]);
          return;
        }
        const normalized = (data.places ?? []).map((p: any) => ({
          place_id: p.id,
          name: p.displayName?.text ?? p.displayName,
          formatted_address: p.formattedAddress,
          geometry: {
            location: { lat: p.location?.latitude, lng: p.location?.longitude },
          },
        }));
        setResults(normalized);
      } else {
        const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(text)}&language=ko&key=${GOOGLE_KEY}`;
        const r = await fetch(url);
        const json = await r.json();
        if (json.status === "OK") {
          const normalized = (json.results ?? []).map((r: any) => ({
            place_id: r.place_id,
            name: r.name,
            formatted_address: r.formatted_address,
            geometry: {
              location: {
                lat: r.geometry.location.lat,
                lng: r.geometry.location.lng,
              },
            },
          }));
          setResults(normalized);
        } else {
          console.error(
            "Google Places API Error:",
            json.status,
            json.error_message
          );
          setResults([]);
        }
      }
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
