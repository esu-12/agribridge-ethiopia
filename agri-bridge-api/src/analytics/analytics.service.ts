
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class AnalyticsService {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  // Platform-wide statistics
  async getPlatformOverview() {
    const results = await this.dataSource.query(`
      SELECT
        (SELECT COUNT(*) FROM users) AS total_users,
        (SELECT COUNT(*) FROM farmer_profiles) AS total_farmer_profiles,
        (SELECT COUNT(*) FROM farms) AS total_farms,
        (SELECT COUNT(*) FROM marketplace_products) AS total_products,
        (SELECT COUNT(*) FROM marketplace_orders) AS total_orders,
        (SELECT COUNT(*) FROM market_prices) AS total_market_prices,
        (SELECT COUNT(*) FROM crop_reports) AS total_crop_reports,
        (SELECT COUNT(*) FROM extension_requests) AS total_extension_requests,
        (SELECT COUNT(*) FROM agricultural_inputs) AS total_agricultural_inputs,
        (SELECT COUNT(*) FROM delivery_requests) AS total_delivery_requests,
        (SELECT COUNT(*) FROM transport_providers) AS total_transport_providers,
        (SELECT COUNT(*) FROM cooperatives) AS total_cooperatives,
        (SELECT COUNT(*) FROM cooperative_memberships) AS total_memberships
    `);

    const statistics = results[0];

    return {
      users: {
        total: Number(statistics.total_users),
      },
      farmers: {
        totalProfiles: Number(statistics.total_farmer_profiles),
        totalFarms: Number(statistics.total_farms),
      },
      marketplace: {
        totalProducts: Number(statistics.total_products),
        totalOrders: Number(statistics.total_orders),
      },
      marketPrices: {
        totalRecords: Number(statistics.total_market_prices),
      },
      cropReports: {
        total: Number(statistics.total_crop_reports),
      },
      extensionServices: {
        totalRequests: Number(statistics.total_extension_requests),
      },
      agriculturalInputs: {
        totalListings: Number(statistics.total_agricultural_inputs),
      },
      transport: {
        totalDeliveryRequests: Number(statistics.total_delivery_requests),
        totalProviders: Number(statistics.total_transport_providers),
      },
      cooperatives: {
        total: Number(statistics.total_cooperatives),
        totalMemberships: Number(statistics.total_memberships),
      },
    };
  }

  // Marketplace order statistics by status
  async getOrderStatistics() {
    const results: { status: string; total: string | number }[] =
      await this.dataSource.query(`
        SELECT
          status,
          COUNT(*) AS total
        FROM marketplace_orders
        GROUP BY status
        ORDER BY status
      `);

    return results.map((row) => ({
      status: row.status,
      total: Number(row.total),
    }));
  }

  // Crop report statistics by severity and status
  async getCropReportStatistics() {
    const results: {
      severity: string;
      status: string;
      total: string | number;
    }[] = await this.dataSource.query(`
      SELECT
        severity,
        status,
        COUNT(*) AS total
      FROM crop_reports
      GROUP BY severity, status
      ORDER BY severity, status
    `);

    return results.map((row) => ({
      severity: row.severity,
      status: row.status,
      total: Number(row.total),
    }));
  }

  // Cooperative membership statistics by status
  async getCooperativeMembershipStatistics() {
    const results: { status: string; total: string | number }[] =
      await this.dataSource.query(`
        SELECT
          status,
          COUNT(*) AS total
        FROM cooperative_memberships
        GROUP BY status
        ORDER BY status
      `);

    return results.map((row) => ({
      status: row.status,
      total: Number(row.total),
    }));
  }
}
