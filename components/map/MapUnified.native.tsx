// //components/map/MapUnified.native.tsx
// import RNMapView, {
//   Marker,
//   Polyline,
//   PROVIDER_GOOGLE,
// } from "react-native-maps";
// export type { Region } from "react-native-maps";

// export const MapView = RNMapView;
// export { Marker, Polyline, PROVIDER_GOOGLE };
import React from "react";
import MapView, {
  Marker,
  Polyline as RNPolyline,
  PROVIDER_GOOGLE,
  type Region,
} from "react-native-maps";

export { MapView, Marker, PROVIDER_GOOGLE };
export type { Region };

export type PolylineProps = {
  coordinates: { latitude: number; longitude: number }[];
  strokeColor?: string;
  strokeWidth?: number;
};

export const Polyline = ({
  coordinates,
  strokeColor = "#2563eb",
  strokeWidth = 4,
}: PolylineProps) => (
  <RNPolyline
    coordinates={coordinates}
    strokeColor={strokeColor}
    strokeWidth={strokeWidth}
  />
);
