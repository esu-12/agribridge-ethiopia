export interface AnalyticsOverview {
  users: {
    total: number;
  };
  farmers: {
    totalProfiles: number;
    totalFarms: number;
  };
  marketplace: {
    totalProducts: number;
    totalOrders: number;
  };
  marketPrices: {
    totalRecords: number;
  };
  cropReports: {
    total: number;
  };
  extensionServices: {
    totalRequests: number;
  };
  agriculturalInputs: {
    totalListings: number;
  };
  transport: {
    totalDeliveryRequests: number;
    totalProviders: number;
  };
  cooperatives: {
    total: number;
    totalMemberships: number;
  };
}

export interface AnalyticsStatusCount {
  status: string;
  total: number;
}

export interface AnalyticsCropReportCount {
  severity: string;
  status: string;
  total: number;
}
