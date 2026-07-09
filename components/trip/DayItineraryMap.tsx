import React, { useMemo, useState } from "react";
import { Platform, View } from "react-native";
import {
  MapView,
  Marker,
  Polyline,
  PROVIDER_GOOGLE,
  Region,
} from "@/components/map/MapUnified";
import { ItineraryItemDto } from "@/services/api/travel";
import { mapConfig } from "@/lib/map";

type Props = {
  items: ItineraryItemDto[];
};

type LatLng = { latitude: number; longitude: number };

function parsePolyline(polyline: string | null): LatLng[] | null {
  if (!polyline) return null;
  try {
    const parsed = JSON.parse(polyline);
    if (!Array.isArray(parsed)) return null;
    const coords = parsed
      .map((p) => ({
        latitude: Number(p.latitude ?? p.lat),
        longitude: Number(p.longitude ?? p.lng),
      }))
      .filter((p) => Number.isFinite(p.latitude) && Number.isFinite(p.longitude));
    return coords.length > 1 ? coords : null;
  } catch {
    return null;
  }
}

function computeRegion(coords: LatLng[]): Region {
  if (!coords.length) {
    return {
      latitude: 37.5665,
      longitude: 126.978,
      latitudeDelta: 0.15,
      longitudeDelta: 0.15,
    };
  }

  const lats = coords.map((c) => c.latitude);
  const lngs = coords.map((c) => c.longitude);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);

  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLng + maxLng) / 2,
    latitudeDelta: Math.max(0.05, maxLat - minLat + 0.02),
    longitudeDelta: Math.max(0.05, maxLng - minLng + 0.02),
  };
}

export default function DayItineraryMap({ items }: Props) {
  const placePoints = useMemo(
    () =>
      items
        .filter((item) => item.itemType === "PLACE" && item.placeVisit)
        .map((item) => ({
          key: item.itemId,
          locationId: item.placeVisit!.location.locationId,
          name: item.placeVisit!.location.name,
          coordinate: {
            latitude: item.placeVisit!.location.latitude,
            longitude: item.placeVisit!.location.longitude,
          },
        })),
    [items]
  );

  const polylines = useMemo(() => {
    const locationMap = new Map(placePoints.map((p) => [p.locationId, p.coordinate]));

    return items
      .filter((item) => item.itemType === "MOVE" && item.moveSegment)
      .map((item) => {
        const move = item.moveSegment!;
        const from = locationMap.get(move.fromLocationId);
        const to = locationMap.get(move.toLocationId);
        const decoded = parsePolyline(move.polyline);

        if (decoded) {
          return { key: item.itemId, coordinates: decoded };
        }

        if (from && to) {
          return { key: item.itemId, coordinates: [from, to] };
        }

        return null;
      })
      .filter((line): line is { key: string; coordinates: LatLng[] } => !!line);
  }, [items, placePoints]);

  const initialRegion = useMemo(
    () => computeRegion(placePoints.map((p) => p.coordinate)),
    [placePoints]
  );
  const [region, setRegion] = useState<Region>(initialRegion);

  React.useEffect(() => {
    setRegion(computeRegion(placePoints.map((p) => p.coordinate)));
  }, [placePoints]);

  return (
    <View className="h-64 overflow-hidden rounded-2xl">
      <MapView
        style={{ flex: 1 }}
        {...(Platform.OS !== "web"
          ? { provider: PROVIDER_GOOGLE }
          : { apiKey: mapConfig.webGoogleMapsKey })}
        initialRegion={initialRegion}
        region={region}
      >
        {placePoints.map((point) => (
          <Marker key={point.key} coordinate={point.coordinate} title={point.name} />
        ))}

        {polylines.map((line) => (
          <Polyline key={line.key} coordinates={line.coordinates} strokeColor="#3557AC" strokeWidth={4} />
        ))}
      </MapView>
    </View>
  );
}
