import { api } from "./client";
import { DataResponse } from "./dto";

const API_PREFIX = "/api/v1";

export type UUID = string;
export type TravelDate = string; // yyyy-MM-dd

export type TravelVisibility = "PUBLIC" | "FOLLOWER" | "PRIVATE";
export type ItineraryItemType = "PLACE" | "MOVE";
export type TransportType = "WALK" | "TRANSIT" | "DRIVE" | "BICYCLE";

export type LocationDto = {
  locationId: UUID;
  googlePlaceId: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
};

export type PlaceVisitDto = {
  location: LocationDto;
  stayMinutes: number;
  note: string | null;
};

export type MoveSegmentDto = {
  routeCacheId: UUID | null;
  fromLocationId: UUID;
  toLocationId: UUID;
  transportType: TransportType;
  routeSource: string | null;
  distanceMeters: number | null;
  durationSeconds: number | null;
  polyline: string | null;
};

export type ItineraryItemDto = {
  itemId: UUID;
  orderNo: number;
  itemType: ItineraryItemType;
  memo: string | null;
  placeVisit: PlaceVisitDto | null;
  moveSegment: MoveSegmentDto | null;
};

export type TravelDayDto = {
  travelDayId: UUID;
  orderNo: number;
  travelDate: TravelDate;
  items: ItineraryItemDto[];
};

export type TravelDetailDto = {
  travelId: UUID;
  ownerId: UUID;
  title: string;
  description: string | null;
  startDate: TravelDate;
  endDate: TravelDate;
  visibility: TravelVisibility;
  days: TravelDayDto[];
};

export type TravelSummaryDto = {
  travelId: UUID;
  ownerId?: UUID;
  title: string;
  description: string | null;
  startDate: TravelDate;
  endDate: TravelDate;
  visibility: TravelVisibility;
};

export type CreateTravelRequest = {
  title: string;
  description?: string;
  startDate: TravelDate;
  endDate: TravelDate;
  visibility: TravelVisibility;
};

export type CreateTravelResponse = {
  travelId: UUID;
};

export type UpdateTravelRequest = Partial<CreateTravelRequest>;

export type TravelDaySummaryDto = {
  travelDayId: UUID;
  orderNo: number;
  travelDate: TravelDate;
  items: ItineraryItemDto[];
};

export type CreateTravelDayRequest = {
  orderNo: number;
  travelDate: TravelDate;
};

export type ReorderTravelDaysRequest = {
  dayIds: UUID[];
};

export type AddPlaceItemRequest = {
  orderNo: number;
  memo?: string;
  googlePlaceId: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  stayMinutes: number;
  note?: string;
};

export type AddMoveItemRequest = {
  orderNo: number;
  memo?: string;
  fromLocationId: UUID;
  toLocationId: UUID;
  transportType: TransportType;
};

export type ReorderItemsRequest = {
  itemIds: UUID[];
};

export type UpdatePlaceItemRequest = Partial<AddPlaceItemRequest>;

export type UpdateMoveItemRequest = Partial<Omit<AddMoveItemRequest, "orderNo">>;

export type PlaceSearchCacheDto = {
  placeSearchCacheId: UUID;
  cacheKey: string;
  queryText: string;
  responseJson: string;
  expiresAt: string;
};

export type RouteCacheDto = {
  routeCacheId: UUID;
  fromLocationId: UUID;
  toLocationId: UUID;
  transportType: TransportType;
  routeSource: string;
  distanceMeters: number | null;
  durationSeconds: number | null;
  polyline: string | null;
};

export type ResolveRouteRequest = {
  fromLocationId: UUID;
  toLocationId: UUID;
  transportType: TransportType;
};

function sortItems(items: ItineraryItemDto[]) {
  return [...items].sort((a, b) => a.orderNo - b.orderNo);
}

function sortDays(days: TravelDayDto[]) {
  return [...days]
    .sort((a, b) => a.orderNo - b.orderNo)
    .map((day) => ({ ...day, items: sortItems(day.items ?? []) }));
}

function extractData<T>(res: DataResponse<T>): T {
  return res.data as T;
}

export async function createTravel(payload: CreateTravelRequest) {
  const res = await api.post<DataResponse<CreateTravelResponse>>(`${API_PREFIX}/travels`, payload).then((r) => r.data);
  return extractData(res);
}

export async function getTravels() {
  const res = await api
    .get<DataResponse<TravelSummaryDto[]>>(`${API_PREFIX}/travels`)
    .then((r) => r.data);
  return extractData(res) ?? [];
}

export async function getTravelDetail(travelId: UUID) {
  const res = await api
    .get<DataResponse<TravelDetailDto>>(`${API_PREFIX}/travels/${travelId}`)
    .then((r) => r.data);
  const data = extractData(res);
  return {
    ...data,
    days: sortDays(data.days ?? []),
  };
}

export async function updateTravel(travelId: UUID, payload: UpdateTravelRequest) {
  await api.patch(`${API_PREFIX}/travels/${travelId}`, payload);
}

export async function deleteTravel(travelId: UUID) {
  await api.delete(`${API_PREFIX}/travels/${travelId}`);
}

export async function getTravelDays(travelId: UUID) {
  const res = await api
    .get<DataResponse<TravelDaySummaryDto[]>>(`${API_PREFIX}/travels/${travelId}/days`)
    .then((r) => r.data);

  const days = extractData(res) ?? [];
  return [...days].sort((a, b) => a.orderNo - b.orderNo);
}

export async function createTravelDay(travelId: UUID, payload: CreateTravelDayRequest) {
  const res = await api
    .post<DataResponse<TravelDaySummaryDto>>(`${API_PREFIX}/travels/${travelId}/days`, payload)
    .then((r) => r.data);
  return extractData(res);
}

export async function reorderTravelDays(travelId: UUID, payload: ReorderTravelDaysRequest) {
  await api.patch(`${API_PREFIX}/travels/${travelId}/days`, payload);
}

export async function scrapTravel(travelId: UUID) {
  await api.post(`${API_PREFIX}/travels/${travelId}/scrap`);
}

export async function unscrapTravel(travelId: UUID) {
  await api.delete(`${API_PREFIX}/travels/${travelId}/scrap`);
}

export async function getTravelDayItems(travelDayId: UUID) {
  const res = await api
    .get<DataResponse<ItineraryItemDto[]>>(`${API_PREFIX}/travel-days/${travelDayId}/items`)
    .then((r) => r.data);
  const items = extractData(res) ?? [];
  return sortItems(items);
}

export async function addPlaceItem(travelDayId: UUID, payload: AddPlaceItemRequest) {
  const res = await api
    .post<DataResponse<ItineraryItemDto>>(`${API_PREFIX}/travel-days/${travelDayId}/items/places`, payload)
    .then((r) => r.data);
  return extractData(res);
}

export async function addMoveItem(travelDayId: UUID, payload: AddMoveItemRequest) {
  const res = await api
    .post<DataResponse<ItineraryItemDto>>(`${API_PREFIX}/travel-days/${travelDayId}/items/moves`, payload)
    .then((r) => r.data);
  return extractData(res);
}

export async function reorderTravelDayItems(travelDayId: UUID, payload: ReorderItemsRequest) {
  await api.patch(`${API_PREFIX}/travel-days/${travelDayId}/items/order`, payload);
}

export async function updatePlaceItem(itemId: UUID, payload: UpdatePlaceItemRequest) {
  const res = await api
    .patch<DataResponse<ItineraryItemDto>>(`${API_PREFIX}/itinerary-items/${itemId}/place`, payload)
    .then((r) => r.data);
  return extractData(res);
}

export async function updateMoveItem(itemId: UUID, payload: UpdateMoveItemRequest) {
  const res = await api
    .patch<DataResponse<ItineraryItemDto>>(`${API_PREFIX}/itinerary-items/${itemId}/move`, payload)
    .then((r) => r.data);
  return extractData(res);
}

export async function deleteItineraryItem(itemId: UUID) {
  await api.delete(`${API_PREFIX}/itinerary-items/${itemId}`);
}

export async function searchPlaceCache(query: string) {
  const res = await api
    .get<DataResponse<PlaceSearchCacheDto>>(`${API_PREFIX}/places/cache-search`, { params: { query } })
    .then((r) => r.data);
  return extractData(res);
}

export async function getRouteCache(params: ResolveRouteRequest) {
  const res = await api
    .get<DataResponse<RouteCacheDto>>(`${API_PREFIX}/routes/cache`, { params })
    .then((r) => r.data);
  return extractData(res);
}

export async function resolveRoute(payload: ResolveRouteRequest) {
  const res = await api
    .post<DataResponse<RouteCacheDto>>(`${API_PREFIX}/routes/resolve`, payload)
    .then((r) => r.data);
  return extractData(res);
}

// Aliases used by feature modules/screens.
export const searchPlacesCache = searchPlaceCache;
export const addPlaceToTravelDay = addPlaceItem;
export const addMoveToTravelDay = addMoveItem;
