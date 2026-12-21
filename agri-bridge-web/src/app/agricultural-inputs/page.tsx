"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { getStoredUser } from "@/lib/services/auth.service";
import {
  createAgriculturalInput,
  deleteAgriculturalInput,
  getAgriculturalInputs,
  getMyAgriculturalInputs,
  updateAgriculturalInput,
  updateAgriculturalInputStatus,
} from "@/lib/services/agricultural-inputs.service";
import type {
  AgriculturalInput,
  AgriculturalInputCategory,
  AgriculturalInputStatus,
  CreateAgriculturalInput,
} from "@/types/agricultural-inputs";
import type { UserRole } from "@/types/auth";
import {
  Package,
  Search,
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

const categories: AgriculturalInputCategory[] = [
  "SEEDS",
  "FERTILIZER",
  "PESTICIDE",
  "HERBICIDE",
  "FUNGICIDE",
  "FARM_EQUIPMENT",
  "IRRIGATION_EQUIPMENT",
  "ANIMAL_FEED",
  "OTHER",
];

const emptyForm: CreateAgriculturalInput = {
  category: "SEEDS",
  name: "",
  description: "",
  quantity: 1,
  unit: "kg",
  pricePerUnit: 0,
  region: "",
  zone: "",
};

function numeric(value: string | number) {
  const result = Number(value);
  return Number.isFinite(result) ? result : 0;
}

function categoryLabel(value: string) {
  return value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function AgriculturalInputsPage() {
  const [items, setItems] = useState<AgriculturalInput[]>([]);
  const [myItems, setMyItems] = useState<AgriculturalInput[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [regionFilter, setRegionFilter] = useState("");
  const [canManage, setCanManage] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<CreateAgriculturalInput>(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadItems = useCallback(async (manage: boolean) => {
    setLoading(true);
    setError("");

    try {
      const data = await getAgriculturalInputs();
      setItems(Array.isArray(data) ? data : []);

      if (manage) {
        const ownData = await getMyAgriculturalInputs();
        setMyItems(Array.isArray(ownData) ? ownData : []);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load agricultural inputs.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const user = getStoredUser();
    const allowedRoles: UserRole[] = ["FARMER", "COOPERATIVE"];
    const allowed =
      user?.roles?.some((role) => allowedRoles.includes(role)) ?? false;

    setCanManage(allowed);
    void loadItems(allowed);
  }, [loadItems]);

  const regions = useMemo(
    () => [...new Set(items.map((item) => item.region))].sort(),
    [items],
  );

  const filteredItems = useMemo(() => {
    const term = search.trim().toLowerCase();

    return items.filter((item) => {
      const matchesSearch =
        !term ||
        item.name.toLowerCase().includes(term) ||
        (item.description ?? "").toLowerCase().includes(term) ||
        item.region.toLowerCase().includes(term) ||
        (item.zone ?? "").toLowerCase().includes(term);

      return (
        matchesSearch &&
        (!categoryFilter || item.category === categoryFilter) &&
        (!regionFilter || item.region === regionFilter)
      );
    });
  }, [items, search, categoryFilter, regionFilter]);

  function isMine(item: AgriculturalInput) {
    return myItems.some((mine) => mine.id === item.id);
  }

  function openCreateForm() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setFormOpen(true);
  }

  function openEditForm(item: AgriculturalInput) {
    setEditingId(item.id);
    setForm({
      category: item.category,
      name: item.name,
      description: item.description ?? "",
      quantity: numeric(item.quantity),
      unit: item.unit,
      pricePerUnit: numeric(item.pricePerUnit),
      region: item.region,
      zone: item.zone ?? "",
    });
    setFormOpen(true);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload: CreateAgriculturalInput = {
        ...form,
        name: form.name.trim(),
        description: form.description?.trim() || undefined,
        quantity: Number(form.quantity),
        pricePerUnit: Number(form.pricePerUnit),
        unit: form.unit.trim(),
        region: form.region.trim(),
        zone: form.zone?.trim() || undefined,
      };

      if (editingId) {
        await updateAgriculturalInput(editingId, payload);
      } else {
        await createAgriculturalInput(payload);
      }

      setFormOpen(false);
      await loadItems(canManage);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save this listing.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(
    item: AgriculturalInput,
    status: AgriculturalInputStatus,
  ) {
    try {
      const updated = await updateAgriculturalInputStatus(item.id, { status });

      setItems((current) =>
        current.map((entry) => (entry.id === item.id ? updated : entry)),
      );
      setMyItems((current) =>
        current.map((entry) => (entry.id === item.id ? updated : entry)),
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not update listing status.",
      );
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this agricultural input listing?")) return;

    try {
      await deleteAgriculturalInput(id);
      setItems((current) => current.filter((item) => item.id !== id));
      setMyItems((current) => current.filter((item) => item.id !== id));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete this listing.",
      );
    }
  }

  return (
    <DashboardLayout title="Agricultural Inputs">
      <div className="space-y-6">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-slate-500">
              Find seeds, fertilizer, equipment, and other farming supplies.
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">
              Agricultural Input Marketplace
            </h2>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => void loadItems(canManage)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-slate-50"
            >
              <RefreshCw size={16} /> Refresh
            </button>
            {canManage && (
              <button
                onClick={openCreateForm}
                className="inline-flex items-center gap-2 rounded-xl bg-[#245b38] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#19472b]"
              >
                <Plus size={17} /> Add listing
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
                {editingId ? "Edit input listing" : "Create input listing"}
              </h3>
              <button
                onClick={() => setFormOpen(false)}
                aria-label="Close form"
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              <label className="space-y-1.5 text-sm font-medium text-slate-700">
                Category
                <select
                  value={form.category}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      category: event.target.value as AgriculturalInputCategory,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {categoryLabel(category)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1.5 text-sm font-medium text-slate-700">
                Product name
                <input
                  required
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5"
                />
              </label>

              <label className="space-y-1.5 text-sm font-medium text-slate-700">
                Region
                <input
                  required
                  value={form.region}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      region: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5"
                />
              </label>

              <label className="space-y-1.5 text-sm font-medium text-slate-700">
                Zone (optional)
                <input
                  value={form.zone ?? ""}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      zone: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5"
                />
              </label>

              <label className="space-y-1.5 text-sm font-medium text-slate-700">
                Quantity
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.quantity}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      quantity: Number(event.target.value),
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5"
                />
              </label>

              <label className="space-y-1.5 text-sm font-medium text-slate-700">
                Unit
                <input
                  required
                  placeholder="kg, litre, piece..."
                  value={form.unit}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      unit: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5"
                />
              </label>

              <label className="space-y-1.5 text-sm font-medium text-slate-700">
                Price per unit
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.pricePerUnit}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      pricePerUnit: Number(event.target.value),
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5"
                />
              </label>

              <label className="space-y-1.5 text-sm font-medium text-slate-700 sm:col-span-2">
                Description (optional)
                <textarea
                  rows={2}
                  value={form.description ?? ""}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5"
                />
              </label>

              <div className="flex items-end gap-2">
                <button
                  disabled={saving}
                  className="rounded-xl bg-[#245b38] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save changes"
                      : "Create listing"}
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
            <p className="text-sm text-slate-500">Total listings</p>
            <p className="mt-2 text-3xl font-bold">{items.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Available listings</p>
            <p className="mt-2 text-3xl font-bold">
              {items.filter((item) => item.status === "AVAILABLE").length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Categories</p>
            <p className="mt-2 text-3xl font-bold">
              {new Set(items.map((item) => item.category)).size}
            </p>
          </div>
        </section>

        <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products or location..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-green-700"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {categoryLabel(category)}
              </option>
            ))}
          </select>
          <select
            value={regionFilter}
            onChange={(event) => setRegionFilter(event.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          >
            <option value="">All regions</option>
            {regions.map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}
          </select>
        </section>

        {loading ? (
          <p className="rounded-2xl border border-slate-200 bg-white py-12 text-center text-sm text-slate-500">
            Loading agricultural input listings...
          </p>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white py-12 text-center">
            <Package className="mx-auto mb-3 text-slate-300" size={38} />
            <p className="font-semibold text-slate-700">No listings found</p>
            <p className="mt-1 text-sm text-slate-500">
              Try changing your filters or check back later.
            </p>
          </div>
        ) : (
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredItems.map((item) => {
              const mine = canManage && isMine(item);

              return (
                <article
                  key={item.id}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-800">
                      {categoryLabel(item.category)}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        item.status === "AVAILABLE"
                          ? "bg-green-100 text-green-800"
                          : item.status === "OUT_OF_STOCK"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {categoryLabel(item.status)}
                    </span>
                  </div>

                  <h3 className="mt-4 text-lg font-bold text-slate-900">
                    {item.name}
                  </h3>
                  <p className="mt-1 min-h-10 text-sm text-slate-500">
                    {item.description || "No description provided."}
                  </p>

                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm">
                    <div className="flex justify-between gap-3">
                      <span className="text-slate-500">Price per {item.unit}</span>
                      <span className="font-bold text-[#245b38]">
                        {item.currency}{" "}
                        {numeric(item.pricePerUnit).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-slate-500">Quantity</span>
                      <span className="font-medium">
                        {numeric(item.quantity).toLocaleString()} {item.unit}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-slate-500">Location</span>
                      <span className="text-right font-medium">
                        {item.region}
                        {item.zone ? `, ${item.zone}` : ""}
                      </span>
                    </div>
                  </div>

                  {mine && (
                    <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                      <button
                        onClick={() => openEditForm(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold hover:bg-slate-50"
                      >
                        <Pencil size={14} /> Edit
                      </button>
                      <button
                        onClick={() =>
                          void changeStatus(
                            item,
                            item.status === "AVAILABLE"
                              ? "OUT_OF_STOCK"
                              : "AVAILABLE",
                          )
                        }
                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold hover:bg-slate-50"
                      >
                        {item.status === "AVAILABLE"
                          ? "Mark out of stock"
                          : "Mark available"}
                      </button>
                      <button
                        onClick={() => void handleDelete(item.id)}
                        aria-label={`Delete ${item.name}`}
                        className="rounded-lg border border-red-100 p-2 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        )}
      </div>
    </DashboardLayout>
  );
}
