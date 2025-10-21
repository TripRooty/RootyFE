// // components/map/MapUnified.web.tsx
// import * as React from "react";
// import {
//   APIProvider,
//   Map as GMap,
//   Marker as GMarker,
//   useMap,
// } from "@vis.gl/react-google-maps";

// // 우리 프로젝트에서 공통으로 쓰는 타입과 동일하게 유지
// export type Region = {
//   latitude: number;
//   longitude: number;
//   latitudeDelta: number;
//   longitudeDelta: number;
// };

// type LatLng = { latitude: number; longitude: number };

// export const MapView = ({
//   style,
//   initialRegion,
//   region,
//   apiKey,
//   children,
// }: React.PropsWithChildren<{
//   style?: any;
//   initialRegion: Region;
//   region: Region;
//   apiKey: string | undefined;
// }>) => {
//   // region을 GMap의 center/zoom으로 변환 (대략적인 변환)
//   const center = { lat: region.latitude, lng: region.longitude };

//   return (
//     <APIProvider apiKey={apiKey ?? ""}>
//       <GMap
//         style={style}
//         defaultCenter={center}
//         defaultZoom={12}
//         center={center}
//       >
//         {children}
//       </GMap>
//     </APIProvider>
//   );
// };

// export const Marker = ({
//   coordinate,
//   title,
//   description,
// }: {
//   coordinate: LatLng;
//   title?: string;
//   description?: string;
// }) => {
//   return (
//     <GMarker
//       position={{ lat: coordinate.latitude, lng: coordinate.longitude }}
//       title={title}
//     />
//   );
// };

// /** ====== 여기: Polyline 웹 래퍼 ====== */
// export const Polyline = ({
//   coordinates,
//   options,
// }: {
//   coordinates: LatLng[];
//   options?: google.maps.PolylineOptions;
// }) => {
//   const map = useMap();
//   const polyRef = React.useRef<google.maps.Polyline | null>(null);

//   // 생성 & 제거
//   React.useEffect(() => {
//     if (!map || !window.google) return;
//     const polyline = new google.maps.Polyline({
//       path: coordinates.map((c) => ({ lat: c.latitude, lng: c.longitude })),
//       strokeColor: "#2563eb",
//       strokeOpacity: 1,
//       strokeWeight: 4,
//       ...options,
//       map,
//     });
//     polyRef.current = polyline;
//     return () => {
//       polyline.setMap(null);
//       polyRef.current = null;
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [map]);

//   // 경로/옵션 변경 반영
//   React.useEffect(() => {
//     const polyline = polyRef.current;
//     if (!polyline) return;
//     polyline.setPath(
//       coordinates.map((c) => ({ lat: c.latitude, lng: c.longitude }))
//     );
//     if (options) polyline.setOptions(options);
//   }, [coordinates, options]);

//   return null;
// };
import * as React from "react";
import {
  APIProvider,
  Map as GMap,
  Marker as GMarker,
  useMap,
} from "@vis.gl/react-google-maps";

export type Region = {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
};

type LatLng = { latitude: number; longitude: number };

export const MapView = ({
  style,
  initialRegion,
  region,
  apiKey,
  children,
}: React.PropsWithChildren<{
  style?: any;
  initialRegion: Region;
  region: Region;
  apiKey?: string;
}>) => {
  const center = { lat: region.latitude, lng: region.longitude };
  return (
    <APIProvider apiKey={apiKey ?? ""}>
      <GMap
        style={style}
        defaultCenter={center}
        defaultZoom={12}
        center={center}
      >
        {children}
      </GMap>
    </APIProvider>
  );
};

export const Marker = ({
  coordinate,
  title,
}: {
  coordinate: LatLng;
  title?: string;
}) => (
  <GMarker
    position={{ lat: coordinate.latitude, lng: coordinate.longitude }}
    title={title}
  />
);

export type PolylineProps = {
  coordinates: LatLng[];
  strokeColor?: string;
  strokeWidth?: number;
};

export const Polyline = ({
  coordinates,
  strokeColor = "#2563eb",
  strokeWidth = 4,
}: PolylineProps) => {
  const map = useMap();
  const polyRef = React.useRef<google.maps.Polyline | null>(null);

  React.useEffect(() => {
    if (!map || !window.google) return;
    const polyline = new google.maps.Polyline({
      path: coordinates.map((c) => ({ lat: c.latitude, lng: c.longitude })),
      strokeColor,
      strokeOpacity: 1,
      strokeWeight: strokeWidth,
      map,
    });
    polyRef.current = polyline;
    return () => {
      polyline.setMap(null);
      polyRef.current = null;
    };
  }, [map]);

  React.useEffect(() => {
    const p = polyRef.current;
    if (!p) return;
    p.setPath(coordinates.map((c) => ({ lat: c.latitude, lng: c.longitude })));
    p.setOptions({ strokeColor, strokeWeight: strokeWidth });
  }, [coordinates, strokeColor, strokeWidth]);

  return null;
};
