export type AnnouncementType =
  | "GENERAL"
  | "DISEASE_OUTBREAK"
  | "WEATHER_ADVISORY"
  | "FARMING_ADVISORY"
  | "COMMUNITY_UPDATE";

export type AnnouncementPriority =
  | "LOW"
  | "NORMAL"
  | "HIGH"
  | "CRITICAL";

export type AnnouncementStatus =
  | "DRAFT"
  | "PUBLISHED"
  | "ARCHIVED";

export interface CommunityAnnouncement {
  id: string;
  title: string;
  content: string;
  type: AnnouncementType;
  priority: AnnouncementPriority;
  status: AnnouncementStatus;
  region: string | null;
  zone: string | null;
  createdById: string;
  publishedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAnnouncementInput {
  title: string;
  content: string;
  type: AnnouncementType;
  priority?: AnnouncementPriority;
  region?: string;
  zone?: string;
  expiresAt?: string;
}

export type UpdateAnnouncementInput =
  Partial<CreateAnnouncementInput>;
