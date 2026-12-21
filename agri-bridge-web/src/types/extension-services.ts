export type ExtensionRequestCategory =
  | "CROP_PRODUCTION"
  | "LIVESTOCK"
  | "SOIL_MANAGEMENT"
  | "IRRIGATION"
  | "PEST_CONTROL"
  | "DISEASE_MANAGEMENT"
  | "AGRICULTURAL_INPUTS"
  | "OTHER";

export type ExtensionRequestStatus =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "ANSWERED"
  | "CLOSED";

export interface ExtensionRequest {
  id: string;
  farmerId: string;
  expertId: string | null;
  category: ExtensionRequestCategory;
  subject: string;
  description: string;
  region: string | null;
  zone: string | null;
  status: ExtensionRequestStatus;
  expertResponse: string | null;
  answeredAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateExtensionRequestInput {
  category: ExtensionRequestCategory;
  subject: string;
  description: string;
  region?: string;
  zone?: string;
}

export interface RespondExtensionRequestInput {
  status: ExtensionRequestStatus;
  expertResponse?: string;
}
