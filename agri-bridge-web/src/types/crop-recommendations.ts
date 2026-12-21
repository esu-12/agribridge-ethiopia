export type SoilType =
  | "clay"
  | "loam"
  | "silt"
  | "sandy"
  | "sandy-loam"
  | "clay-loam";

export interface CropRecommendationInput {
  region: string;
  zone?: string;
  altitudeMeters?: number;
  expectedRainfallMm?: number;
  averageTemperatureC?: number;
  soilPh?: number;
  soilType?: SoilType;
  irrigationAvailable?: boolean;
}

export interface CropRecommendation {
  [key: string]: unknown;
}

export interface CropRecommendationResponse {
  region: string;
  recommendations: CropRecommendation[];
  message: string;
  disclaimer: string;
}
