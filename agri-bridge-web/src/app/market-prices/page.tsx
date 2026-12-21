"use client";

import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import {
  createMarketPrice,
  deleteMarketPrice,
  getMarketPrices,
  updateMarketPrice,
} from "@/lib/services/market-prices.service";
import { getStoredUser } from "@/lib/services/auth.service";
import type {
  CreateMarketPriceInput,
  MarketPrice,
} from "@/types/market-prices";
import type { UserRole } from "@/types/auth";
import {
  Search,
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  TrendingUp,
} from "lucide-react";

const staffRoles: UserRole[] = [
  "REGIONAL_ADMIN",
  "NATIONAL_ADMIN",
  "AGRICULTURAL_EXPERT",
  "EXTENSION_WORKER",
];

const emptyForm: CreateMarketPriceInput = {
  commodity: "",
  marketName: "",
  region: "",
  zone: "",
  price: 0,
  currency: "ETB",
  unit: "kg",
  recordedAt: new Date().toISOString().slice(0, 10),
};

function priceValue(price: MarketPrice["price"]) {
  const value = Number(price);
  return Number.isFinite(value) ? value : 0;
}

export default function MarketPricesPage() {
  const [prices, setPrices] = useState<MarketPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [regionFilter, setRegionFilter] = useState("");
  const [canManage, setCanManage] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CreateMarketPriceInput>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  async function loadPrices() {
    setLoading(true);
    setError("");

    try {
      const data = await getMarketPrices();
      setPrices(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load market prices.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const user = getStoredUser();
    setCanManage(
      user?.roles?.some((role) => staffRoles.includes(role)) ?? false,
    );
    void loadPrices();
  }, []);

  const regions = useMemo(
    () => [...new Set(prices.map((item) => item.region))].sort(),
    [prices],
  );

  const filteredPrices = useMemo(() => {
    const term = search.trim().toLowerCase();

    return prices.filter((item) => {
      const matchesSearch =
        !term ||
        item.commodity.toLowerCase().includes(term) ||
        item.marketName.toLowerCase().includes(term) ||
        item.region.toLowerCase().includes(term) ||
        (item.zone ?? "").toLowerCase().includes(term);

      return matchesSearch && (!regionFilter || item.region === regionFilter);
    });
  }, [prices, search, regionFilter]);

  function openCreateForm() {
    setEditingId(null);
    setForm({
      ...emptyForm,
      recordedAt: new Date().toISOString().slice(0, 10),
    });
    setFormOpen(true);
  }

  function openEditForm(item: MarketPrice) {
    setEditingId(item.id);
    setForm({
      commodity: item.commodity,
      marketName: item.marketName,
      region: item.region,
      zone: item.zone ?? "",
      price: priceValue(item.price),
      currency: item.currency,
      unit: item.unit,
      recordedAt: item.recordedAt.slice(0, 10),
    });
    setFormOpen(true);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload: CreateMarketPriceInput = {
        ...form,
        commodity: form.commodity.trim(),
        marketName: form.marketName.trim(),
        region: form.region.trim(),
        zone: form.zone?.trim() || undefined,
        currency: form.currency?.trim() || "ETB",
        unit: form.unit.trim(),
        price: Number(form.price),
        recordedAt: new Date(form.recordedAt).toISOString(),
      };

      if (editingId) {
        await updateMarketPrice(editingId, payload);
      } else {
        await createMarketPrice(payload);
      }

      setFormOpen(false);
      await loadPrices();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save the market price.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this market price record?")) return;

    try {
      await deleteMarketPrice(id);
      setPrices((current) => current.filter((item) => item.id !== id));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete this record.",
      );
    }
  }

  return (
    <DashboardLayout title="Market Prices">
      <div className="space-y-6">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-slate-500">
              Compare commodity prices across local markets.
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">
              Agricultural Market Prices
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => void loadPrices()}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-slate-50"
            >
              <RefreshCw size={16} /> Refresh
            </button>
            {canManage && (
              <button
                onClick={openCreateForm}
                className="inline-flex items-center gap-2 rounded-xl bg-[#245b38] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#19472b]"
              >
                <Plus size={17} /> Add price
              </button>
            )}
          </div>
        </section>

        {error && (
          <div className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <p>{error}</p>
            <button onClick={() => setError("")} aria-label="Dismiss error">
              <X size={17} />
            </button>
          </div>
        )}

        {formOpen && canManage && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-lg font-bold">
                {editingId ? "Edit market price" : "Add market price"}
              </h3>
              <button
                onClick={() => setFormOpen(false)}
                aria-label="Close form"
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ["Commodity", "commodity"],
                ["Market name", "marketName"],
                ["Region", "region"],
                ["Zone (optional)", "zone"],
                ["Unit (e.g. kg, quintal)", "unit"],
                ["Currency", "currency"],
              ].map(([label, key]) => (
                <label key={key} className="space-y-1.5 text-sm font-medium text-slate-700">
                  {label}
                  <input
                    required={!key.includes("zone")}
                    value={form[key as keyof CreateMarketPriceInput] as string ?? ""}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        [key]: event.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none focus:border-green-700"
                  />
                </label>
              ))}

              <label className="space-y-1.5 text-sm font-medium text-slate-700">
                Price
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      price: Number(event.target.value),
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none focus:border-green-700"
                />
              </label>

              <label className="space-y-1.5 text-sm font-medium text-slate-700">
                Recorded date
                <input
                  required
                  type="date"
                  value={form.recordedAt}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      recordedAt: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none focus:border-green-700"
                />
              </label>

              <div className="flex items-end gap-2">
                <button
                  disabled={saving}
                  className="rounded-xl bg-[#245b38] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {saving ? "Saving..." : editingId ? "Save changes" : "Create record"}
                </button>
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Price records</p>
            <p className="mt-2 text-3xl font-bold">{prices.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Markets represented</p>
            <p className="mt-2 text-3xl font-bold">
              {new Set(prices.map((item) => item.marketName)).size}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Regions represented</p>
            <p className="mt-2 text-3xl font-bold">{regions.length}</p>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search commodity, market, region..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-green-700"
              />
            </div>
            <select
              value={regionFilter}
              onChange={(event) => setRegionFilter(event.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            >
              <option value="">All regions</option>
              {regions.map((region) => (
                <option key={region} value={region}>{region}</option>
              ))}
            </select>
          </div>

          {loading ? (
            <p className="py-12 text-center text-sm text-slate-500">Loading market prices...</p>
          ) : filteredPrices.length === 0 ? (
            <div className="py-12 text-center">
              <TrendingUp className="mx-auto mb-3 text-slate-300" size={35} />
              <p className="font-semibold text-slate-700">No market prices found</p>
              <p className="mt-1 text-sm text-slate-500">
                Try another search or check back when new prices are published.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-3 py-3">Commodity</th>
                    <th className="px-3 py-3">Market</th>
                    <th className="px-3 py-3">Location</th>
                    <th className="px-3 py-3">Price</th>
                    <th className="px-3 py-3">Recorded</th>
                    {canManage && <th className="px-3 py-3">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredPrices.map((item) => (
                    <tr key={item.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                      <td className="px-3 py-4 font-semibold text-slate-900">{item.commodity}</td>
                      <td className="px-3 py-4">{item.marketName}</td>
                      <td className="px-3 py-4">
                        {item.region}{item.zone ? `, ${item.zone}` : ""}
                      </td>
                      <td className="px-3 py-4 font-semibold text-[#245b38]">
                        {item.currency} {priceValue(item.price).toLocaleString()} / {item.unit}
                      </td>
                      <td className="px-3 py-4 text-slate-500">
                        {new Date(item.recordedAt).toLocaleDateString()}
                      </td>
                      {canManage && (
                        <td className="px-3 py-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => openEditForm(item)}
                              aria-label={`Edit ${item.commodity}`}
                              className="rounded-lg p-2 text-slate-500 hover:bg-green-50 hover:text-green-700"
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              onClick={() => void handleDelete(item.id)}
                              aria-label={`Delete ${item.commodity}`}
                              className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <p className="text-xs text-slate-500">
          Prices are records returned by the AgriBridge API. Always confirm current prices with the relevant market before making trading decisions.
        </p>
      </div>
    </DashboardLayout>
  );
}
