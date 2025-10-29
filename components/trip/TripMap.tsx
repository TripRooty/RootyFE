// components/trip/TripMap.tsx

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  forwardRef,
  useImperativeHandle,
} from "react";
import { Platform, View } from "react-native";
import {
  MapView,
  Marker,
  Polyline,
  PROVIDER_GOOGLE,
  Region,
} from "@/components/map/MapUnified";
import type { Destination } from "@/types/trip";
import { colors } from "@/lib/theme";

export type TripMapHandle = {
  /** 좌표 중심으로 애니메이션 */
  focus: (coord: { lat: number; lng: number }, delta?: number) => void;
  /** 목적지 id로 포커스 */
  focusById: (id: string, delta?: number) => void;
  /** 전부 보기 */
  fitAll: () => void;
};

export default forwardRef<
  TripMapHandle,
  {
    destinations: Destination[];
    showPolyline?: boolean; // 추가: 선 보이기/숨기기
    selectedId?: string; // 선택 핀 강조(선택사항)
  }
>(function TripMap({ destinations, showPolyline = true, selectedId }, ref) {
  const computeRegion = (items: Destination[]): Region => {
    if (items.length === 0) {
      return {
        latitude: 34.6937,
        longitude: 135.5023,
        latitudeDelta: 0.15,
        longitudeDelta: 0.15,
      };
    }
    const lats = items.map((d) => d.location.lat);
    const lngs = items.map((d) => d.location.lng);
    const minLat = Math.min(...lats),
      maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs),
      maxLng = Math.max(...lngs);
    const pad = 0.02;
    return {
      latitude: (minLat + maxLat) / 2,
      longitude: (minLng + maxLng) / 2,
      latitudeDelta: Math.max(0.05, maxLat - minLat + pad),
      longitudeDelta: Math.max(0.05, maxLng - minLng + pad),
    };
  };

  const initial = useMemo(() => computeRegion(destinations), [destinations]);
  const [region, setRegion] = useState<Region>(initial);
  useEffect(() => {
    setRegion(computeRegion(destinations));
  }, [destinations]);

  const mapRef = useRef<any>(null);

  const animateTo = (r: Region) => {
    // MapUnified가 react-native-maps를 래핑한다고 가정
    if (mapRef.current?.animateToRegion) {
      mapRef.current.animateToRegion(r, 450);
    } else {
      // 웹 등 fallback
      setRegion(r);
    }
  };

  useImperativeHandle(
    ref,
    () => ({
      focus: (coord, delta = 0.06) => {
        animateTo({
          latitude: coord.lat,
          longitude: coord.lng,
          latitudeDelta: delta,
          longitudeDelta: delta,
        });
      },
      focusById: (id, delta = 0.06) => {
        const t = destinations.find((d) => d.id === id);
        if (t) {
          animateTo({
            latitude: t.location.lat,
            longitude: t.location.lng,
            latitudeDelta: delta,
            longitudeDelta: delta,
          });
        }
      },
      fitAll: () => animateTo(computeRegion(destinations)),
    }),
    [destinations]
  );

  return (
    <View className="h-64 overflow-hidden rounded-2xl">
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        {...(Platform.OS !== "web"
          ? { provider: PROVIDER_GOOGLE }
          : { apiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY })}
        initialRegion={initial}
        region={region}
      >

        {destinations.map((d) => {
          const isSelected = selectedId === d.id;
          return (
            <Marker
              key={d.id}
              coordinate={{
                latitude: d.location.lat,
                longitude: d.location.lng,
              }}
              pinColor={isSelected ? colors.red200 : colors.point}
              zIndex={isSelected ? 2 : 1}
            />
          );
        })}

        {/* 페이지에서 끄고 켤 수 있음 */}
        {showPolyline && (
          <Polyline
            coordinates={destinations.map((d) => ({
              latitude: d.location.lat,
              longitude: d.location.lng,
            }))}
            strokeColor="#2563eb"
            strokeWidth={4}
          />
        )}
      </MapView>
    </View>
  );
});
