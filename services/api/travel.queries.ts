import { useQuery } from "@tanstack/react-query";
import { getTravelDayItems, getTravelDays, getTravelDetail } from "./travel";

export function useTravelDetailQuery(travelId?: string) {
  return useQuery({
    queryKey: ["travel", "detail", travelId],
    queryFn: () => getTravelDetail(travelId as string),
    enabled: !!travelId,
  });
}

export function useTravelDaysQuery(travelId?: string) {
  return useQuery({
    queryKey: ["travel", "days", travelId],
    queryFn: () => getTravelDays(travelId as string),
    enabled: !!travelId,
  });
}

export function useTravelDayItemsQuery(travelDayId?: string) {
  return useQuery({
    queryKey: ["travelDay", "items", travelDayId],
    queryFn: () => getTravelDayItems(travelDayId as string),
    enabled: !!travelDayId,
  });
}
