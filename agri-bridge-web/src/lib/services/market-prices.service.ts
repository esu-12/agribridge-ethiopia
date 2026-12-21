import { apiPost, apiPatch, apiDelete, publicApiGet, buildQuery } from "./api.service";
import type { MarketPrice, CreateMarketPriceInput, UpdateMarketPriceInput } from "@/types/market-prices";

export const getMarketPrices = (filters: Record<string, string | undefined> = {}) =>
  publicApiGet<MarketPrice[]>(`/market-prices${buildQuery(filters)}`);

export const getMarketPrice = (id: string) =>
  publicApiGet<MarketPrice>(`/market-prices/${id}`);

export const createMarketPrice = (input: CreateMarketPriceInput) =>
  apiPost<MarketPrice>("/market-prices", input);

export const updateMarketPrice = (id: string, input: UpdateMarketPriceInput) =>
  apiPatch<MarketPrice>(`/market-prices/${id}`, input);

export const deleteMarketPrice = (id: string) =>
  apiDelete(`/market-prices/${id}`);
