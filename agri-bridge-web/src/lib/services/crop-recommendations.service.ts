import { apiPost, publicApiGet } from "./api.service";
import type {
  CropRecommendationInput,
  CropRecommendationResponse,
} from "@/types/crop-recommendations";

export const getAvailableCrops = () =>
  publicApiGet<unknown[]>("/crop-recommendations/crops");

export const getCropDetails = (id: string) =>
  publicApiGet<unknown>(`/crop-recommendations/crops/${id}`);

export const analyzeCropRecommendations = (input: CropRecommendationInput) =>
  apiPost<CropRecommendationResponse>("/crop-recommendations/analyze", input);
