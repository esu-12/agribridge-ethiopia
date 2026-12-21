export type NotificationType =
  | "GENERAL"
  | "MARKET_PRICE"
  | "CROP_REPORT"
  | "ORDER"
  | "TRANSPORT"
  | "SYSTEM"
  | "COMMUNITY_ANNOUNCEMENT"
  | "DISEASE_OUTBREAK"
  | "WEATHER_ADVISORY";

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UnreadNotificationCount {
  count: number;
}
