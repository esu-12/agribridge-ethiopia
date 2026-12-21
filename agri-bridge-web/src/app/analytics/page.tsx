"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  BarChart3,
  Building2,
  ClipboardList,
  Leaf,
  Loader2,
  Package,
  RefreshCw,
  ShoppingCart,
  Sprout,
  Truck,
  Users,
} from "lucide-react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import {
  getAnalyticsOverview,
  getAnalyticsOrders,
  getAnalyticsCropReports,
  getAnalyticsCooperativeMemberships,
} from "@/lib/services/analytics.service";
import type {
  AnalyticsOverview,
  AnalyticsStatusCount,
  AnalyticsCropReportCount,
} from "@/types/analytics";

type AnalyticsData = {
  overview: AnalyticsOverview;
  orders: AnalyticsStatusCount[];
  cropReports: AnalyticsCropReportCount[];
  memberships: AnalyticsStatusCount[];
};

function formatNumber(value: number) {
  return new Intl.NumberFormat().format(value ?? 0);
}

function formatLabel(value: string) {
  return value
    .replace(/[_-]/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
}: {
  title: string;
  value: number;
  subtitle?: string;
  icon: typeof Users;
}) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            {formatNumber(value)}
          </p>
          {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
        </div>
        <div className="rounded-xl bg-emerald-50 p-3 text-emerald-800">
          <Icon size={21} />
        </div>
      </div>
    </article>
  );
}

function Distribution({
  title,
  description,
  rows,
}: {
  title: string;
  description: string;
  rows: AnalyticsStatusCount[];
}) {
  const total = rows.reduce((sum, row) => sum + row.total, 0);
  const max = Math.max(...rows.map((row) => row.total), 1);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="font-bold text-slate-900">{title}</h2>
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      </div>

      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-400">
          No records available.
        </p>
      ) : (
        <div className="space-y-4">
          {rows.map((row) => (
            <div key={row.status}>
              <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                <span className="font-medium text-slate-700">
                  {formatLabel(row.status)}
                </span>
                <span className="tabular-nums text-slate-500">
                  {formatNumber(row.total)}
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all"
                  style={{
                    width: `${Math.max((row.total / max) * 100, row.total > 0 ? 2 : 0)}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="mt-5 border-t border-slate-100 pt-3 text-xs text-slate-500">
        Total: <strong className="text-slate-800">{formatNumber(total)}</strong>
      </div>
    </section>
  );
}

function CropReportBreakdown({
  rows,
}: {
  rows: AnalyticsCropReportCount[];
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="font-bold text-slate-900">Crop report breakdown</h2>
        <p className="mt-1 text-xs text-slate-500">
          Report counts grouped by severity and review status.
        </p>
      </div>

      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-400">
          No crop reports available.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                <th className="pb-3 pr-3 font-medium">Severity</th>
                <th className="pb-3 pr-3 font-medium">Status</th>
                <th className="pb-3 text-right font-medium">Reports</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr
                  key={`${row.severity}-${row.status}-${index}`}
                  className="border-b border-slate-50 last:border-0"
                >
                  <td className="py-3 pr-3 font-medium text-slate-800">
                    {formatLabel(row.severity)}
                  </td>
                  <td className="py-3 pr-3 text-slate-600">
                    {formatLabel(row.status)}
                  </td>
                  <td className="py-3 text-right font-semibold tabular-nums text-slate-900">
                    {formatNumber(row.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
        Total:{" "}
        <strong className="text-slate-800">
          {formatNumber(rows.reduce((sum, row) => sum + row.total, 0))}
        </strong>
      </div>
    </section>
  );
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [overview, orders, cropReports, memberships] = await Promise.all([
        getAnalyticsOverview(),
        getAnalyticsOrders(),
        getAnalyticsCropReports(),
        getAnalyticsCooperativeMemberships(),
      ]);

      setData({
        overview,
        orders: Array.isArray(orders) ? orders : [],
        cropReports: Array.isArray(cropReports) ? cropReports : [],
        memberships: Array.isArray(memberships) ? memberships : [],
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load platform analytics. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  const overview = data?.overview;

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="rounded-2xl bg-gradient-to-r from-slate-900 to-emerald-900 p-6 text-white shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-emerald-200">
                <BarChart3 size={20} />
                <span className="text-sm font-medium">National Administration</span>
              </div>
              <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
                Platform Analytics
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-200">
                Monitor AgriBridge platform activity, agricultural services,
                marketplace operations, and cooperative participation.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void loadAnalytics()}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh data
            </button>
          </div>
        </section>

        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">Analytics could not be loaded</p>
              <p className="mt-1">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => void loadAnalytics()}
              className="shrink-0 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {loading && !data ? (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white">
            <Loader2 size={30} className="animate-spin text-emerald-700" />
            <p className="mt-3 text-sm text-slate-500">
              Loading platform analytics...
            </p>
          </div>
        ) : overview ? (
          <>
            <section>
              <div className="mb-4 flex items-center gap-2">
                <Users size={19} className="text-emerald-700" />
                <h2 className="font-bold text-slate-900">Platform overview</h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                  title="Registered users"
                  value={overview.users.total}
                  icon={Users}
                />
                <MetricCard
                  title="Farmer profiles"
                  value={overview.farmers.totalProfiles}
                  subtitle={`${formatNumber(overview.farmers.totalFarms)} registered farms`}
                  icon={Sprout}
                />
                <MetricCard
                  title="Marketplace products"
                  value={overview.marketplace.totalProducts}
                  subtitle={`${formatNumber(overview.marketplace.totalOrders)} orders`}
                  icon={ShoppingCart}
                />
                <MetricCard
                  title="Market price records"
                  value={overview.marketPrices.totalRecords}
                  icon={Activity}
                />
              </div>
            </section>

            <section>
              <div className="mb-4 flex items-center gap-2">
                <ClipboardList size={19} className="text-emerald-700" />
                <h2 className="font-bold text-slate-900">Agricultural services</h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                  title="Crop reports"
                  value={overview.cropReports.total}
                  icon={Leaf}
                />
                <MetricCard
                  title="Extension requests"
                  value={overview.extensionServices.totalRequests}
                  icon={ClipboardList}
                />
                <MetricCard
                  title="Agricultural input listings"
                  value={overview.agriculturalInputs.totalListings}
                  icon={Package}
                />
                <MetricCard
                  title="Delivery requests"
                  value={overview.transport.totalDeliveryRequests}
                  subtitle={`${formatNumber(overview.transport.totalProviders)} transport providers`}
                  icon={Truck}
                />
              </div>
            </section>

            <section>
              <div className="mb-4 flex items-center gap-2">
                <Building2 size={19} className="text-emerald-700" />
                <h2 className="font-bold text-slate-900">Cooperative network</h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <MetricCard
                  title="Registered cooperatives"
                  value={overview.cooperatives.total}
                  icon={Building2}
                />
                <MetricCard
                  title="Cooperative memberships"
                  value={overview.cooperatives.totalMemberships}
                  icon={Users}
                />
              </div>
            </section>

            <section>
              <div className="mb-4 flex items-center gap-2">
                <BarChart3 size={19} className="text-emerald-700" />
                <h2 className="font-bold text-slate-900">Operational breakdowns</h2>
              </div>
              <div className="grid items-start gap-5 lg:grid-cols-2">
                <Distribution
                  title="Marketplace orders"
                  description="Order volume grouped by current status."
                  rows={data?.orders ?? []}
                />
                <Distribution
                  title="Cooperative memberships"
                  description="Membership records grouped by status."
                  rows={data?.memberships ?? []}
                />
                <div className="lg:col-span-2">
                  <CropReportBreakdown rows={data?.cropReports ?? []} />
                </div>
              </div>
            </section>

            <p className="text-xs text-slate-400">
              Figures are retrieved from the AgriBridge analytics API. Refresh to
              request the latest available data.
            </p>
          </>
        ) : !error ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No analytics data is currently available.
          </div>
        ) : null}
      </div>
    </DashboardLayout>
  );
}
