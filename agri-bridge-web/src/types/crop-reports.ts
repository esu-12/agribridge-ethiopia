export type CropReportType = "DISEASE" | "PEST" | "OTHER";

export type CropReportSeverity =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";

export type CropReportStatus =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "RESOLVED"
  | "CLOSED";

export interface CropReport {
  id: string;
  farmerId: string;
  cropName: string;
  type: CropReportType;
  suspectedIssue: string;
  symptoms: string;
  severity: CropReportSeverity;
  region: string;
  zone: string | null;
  woreda: string | null;
  latitude: number | string | null;
  longitude: number | string | null;
  status: CropReportStatus;
  expertRecommendation: string | null;
  reviewedById: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCropReportInput {
  cropName: string;
  type: CropReportType;
  suspectedIssue: string;
  symptoms: string;
  severity?: CropReportSeverity;
  region: string;
  zone?: string;
  woreda?: string;
  latitude?: number;
  longitude?: number;
}

export interface ReviewCropReportInput {
  status?: CropReportStatus;
  expertRecommendation?: string;
}
