// services/api/types.ts
import { z } from "zod";

export const PlaceSchema = z.object({
  id: z.string(),
  name: z.string(),
  lat: z.number(),
  lng: z.number(),
  category: z.string().optional(),
});
export type Place = z.infer<typeof PlaceSchema>;
