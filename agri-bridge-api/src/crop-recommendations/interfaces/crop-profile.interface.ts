
export interface CropProfile {
  id: string;
  name: string;
  scientificName: string;
  description: string;
  minRainfallMm: number;
  maxRainfallMm: number;
  minTemperatureC: number;
  maxTemperatureC: number;
  minSoilPh: number;
  maxSoilPh: number;
  soilTypes: string[];
  minAltitudeMeters: number;
  maxAltitudeMeters: number;
  irrigationRecommended: boolean;
  growingSeason: string;
}
