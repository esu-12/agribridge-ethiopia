import type { DecimalValue } from "./common";

export type AgriculturalInputCategory =
  | "SEEDS"
  | "FERTILIZER"
  | "PESTICIDE"
  | "HERBICIDE"
  | "FUNGICIDE"
  | "FARM_EQUIPMENT"
  | "IRRIGATION_EQUIPMENT"
  | "ANIMAL_FEED"
  | "OTHER";

export type AgriculturalInputStatus =
  | "AVAILABLE"
  | "OUT_OF_STOCK"
  | "INACTIVE";

export interface AgriculturalInput {
  id: string;
  supplierId: string;
  category: AgriculturalInputCategory;
  name: string;
  description: string | null;
  quantity: DecimalValue;
  unit: string;
  pricePerUnit: DecimalValue;
  currency: string;
  region: string;
  zone: string | null;
  status: AgriculturalInputStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAgriculturalInput {
  category: AgriculturalInputCategory;
  name: string;
  description?: string;
  quantity: number;
  unit: string;
  pricePerUnit: number;
  region: string;
  zone?: string;
}

export type UpdateAgriculturalInput =
  Partial<CreateAgriculturalInput>;

export interface UpdateAgriculturalInputStatus {
  status: AgriculturalInputStatus;
}
