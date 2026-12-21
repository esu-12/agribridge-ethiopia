import { apiGet, apiPost, apiPatch, apiDelete, publicApiGet, buildQuery } from "./api.service";
import type {
  AgriculturalInput,
  CreateAgriculturalInput,
  UpdateAgriculturalInput,
  UpdateAgriculturalInputStatus,
} from "@/types/agricultural-inputs";

export const getAgriculturalInputs = (filters: Record<string, string | undefined> = {}) =>
  publicApiGet<AgriculturalInput[]>(`/agricultural-inputs${buildQuery(filters)}`);

export const getAgriculturalInput = (id: string) =>
  publicApiGet<AgriculturalInput>(`/agricultural-inputs/${id}`);

export const getMyAgriculturalInputs = () =>
  apiGet<AgriculturalInput[]>("/agricultural-inputs/my");

export const createAgriculturalInput = (input: CreateAgriculturalInput) =>
  apiPost<AgriculturalInput>("/agricultural-inputs", input);

export const updateAgriculturalInput = (id: string, input: UpdateAgriculturalInput) =>
  apiPatch<AgriculturalInput>(`/agricultural-inputs/${id}`, input);

export const updateAgriculturalInputStatus = (id: string, input: UpdateAgriculturalInputStatus) =>
  apiPatch<AgriculturalInput>(`/agricultural-inputs/${id}/status`, input);

export const deleteAgriculturalInput = (id: string) =>
  apiDelete(`/agricultural-inputs/${id}`);
