// types/trip.ts
export type LatLng = { lat: number; lng: number };

export type Destination = {
  id: string;
  name: string;
  address?: string;
  location: LatLng;
  order: number;
};

export type TripDraft = {
  title: string;
  description: string;
  startDate?: Date | null;
  endDate?: Date | null;
  destinations: Destination[];
};
