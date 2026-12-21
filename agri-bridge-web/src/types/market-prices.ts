import type { DecimalValue } from "./common";

export interface MarketPrice {
  id: string;
  commodity: string;
  marketName: string;
  region: string;
  zone: string | null;
  price: DecimalValue;
  currency: string;
  unit: string;
  recordedAt: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateMarketPriceInput {
  commodity: string;
  marketName: string;
  region: string;
  zone?: string;
  price: number;
  currency?: string;
  unit: string;
  recordedAt: string;
}

export type UpdateMarketPriceInput =
  Partial<CreateMarketPriceInput>;
