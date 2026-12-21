import { apiGet, apiPost, apiPatch, buildQuery } from "./api.service";
import type {
  CropReport,
  CreateCropReportInput,
  ReviewCropReportInput,
} from "@/types/crop-reports";

export const getMyCropReports = () =>
  apiGet<CropReport[]>("/crop-reports/my");

export const getCropReports = (filters: Record<string, string | undefined> = {}) =>
  apiGet<CropReport[]>(`/crop-reports${buildQuery(filters)}`);

export const getCropReport = (id: string) =>
  apiGet<CropReport>(`/crop-reports/${id}`);

export const createCropReport = (input: CreateCropReportInput) =>
  apiPost<CropReport>("/crop-reports", input);

export const reviewCropReport = (id: string, input: ReviewCropReportInput) =>
  apiPatch<CropReport>(`/crop-reports/${id}/review`, input);
