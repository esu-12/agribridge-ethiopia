import { apiGet } from "./api.service";
import type {
  AnalyticsOverview,
  AnalyticsStatusCount,
  AnalyticsCropReportCount,
} from "@/types/analytics";

export const getAnalyticsOverview = () =>
  apiGet<AnalyticsOverview>("/analytics/overview");

export const getAnalyticsOrders = () =>
  apiGet<AnalyticsStatusCount[]>("/analytics/orders");

export const getAnalyticsCropReports = () =>
  apiGet<AnalyticsCropReportCount[]>("/analytics/crop-reports");

export const getAnalyticsCooperativeMemberships = () =>
  apiGet<AnalyticsStatusCount[]>("/analytics/cooperative-memberships");
