"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Leaf,
  MapPin,
  Plus,
  RefreshCw,
  Sprout,
  Trash2,
  X,
} from "lucide-react";

import DashboardLayout from "@/components/layout/dashboard-layout";
import { apiRequest } from "@/lib/api-client";
import type { Farm, FarmInput } from "@/types/farmer";

const emptyForm = {
  name: "",
  region: "",
  zone: "",
  woreda: "",
  kebele: "",
  sizeHectares: "",
  latitude: "",
  longitude: "",
  crops: "",
};

type FarmFormState = typeof emptyForm;

function locationOf(farm: Farm): string {
  return [farm.kebele, farm.woreda, farm.zone, farm.region]
    .filter(Boolean)
    .join(", ") || "Location not provided";
}

function apiErrorMessage(data: unknown, fallback: string): string {
  if (
    data &&
    typeof data === "object" &&
    "message" in data
  ) {
    const message = (data as { message?: string | string[] }).message;

    if (Array.isArray(message)) return message.join(", ");
    if (typeof message === "string") return message;
  }

  return fallback;
}

export default function FarmsPage() {
  const [farms, setFarms] = useState<Farm[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFarm, setEditingFarm] = useState<Farm | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [form, setForm] = useState<FarmFormState>(emptyForm);

  const loadFarms = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiRequest("/farmers/profile/farms");

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(
          apiErrorMessage(data, "Unable to load your farms."),
        );
      }

      const data: Farm[] = await response.json();
      setFarms(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load farms.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFarms();
  }, [loadFarms]);

  const totalArea = useMemo(
    () =>
      farms.reduce(
        (total, farm) => total + (Number(farm.sizeHectares) || 0),
        0,
      ),
    [farms],
  );

  const uniqueCrops = useMemo(
    () => new Set(farms.flatMap((farm) => farm.crops || [])).size,
    [farms],
  );

  function openCreateModal() {
    setEditingFarm(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  function openEditModal(farm: Farm) {
    setEditingFarm(farm);
    setForm({
      name: farm.name,
      region: farm.region || "",
      zone: farm.zone || "",
      woreda: farm.woreda || "",
      kebele: farm.kebele || "",
      sizeHectares: String(farm.sizeHectares),
      latitude: farm.latitude == null ? "" : String(farm.latitude),
      longitude: farm.longitude == null ? "" : String(farm.longitude),
      crops: (farm.crops || []).join(", "),
    });
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  function updateField<K extends keyof FarmFormState>(
    field: K,
    value: FarmFormState[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const area = Number(form.sizeHectares);
    const latitude =
      form.latitude.trim() === "" ? undefined : Number(form.latitude);
    const longitude =
      form.longitude.trim() === "" ? undefined : Number(form.longitude);

    if (!form.name.trim() || form.name.trim().length < 2) {
      setError("Farm name must contain at least 2 characters.");
      return;
    }

    if (!Number.isFinite(area) || area < 0.01) {
      setError("Farm size must be at least 0.01 hectares.");
      return;
    }

    if (
      form.latitude.trim() !== "" &&
      (!Number.isFinite(latitude) || latitude! < -90 || latitude! > 90)
    ) {
      setError("Latitude must be between -90 and 90.");
      return;
    }

    if (
      form.longitude.trim() !== "" &&
      (!Number.isFinite(longitude) || longitude! < -180 || longitude! > 180)
    ) {
      setError("Longitude must be between -180 and 180.");
      return;
    }

    const crops = form.crops
      .split(",")
      .map((crop) => crop.trim())
      .filter(Boolean);

    if (crops.length > 20) {
      setError("You can add a maximum of 20 crops.");
      return;
    }

    const payload: FarmInput = {
      name: form.name.trim(),
      sizeHectares: area,
      ...(form.region.trim() && { region: form.region.trim() }),
      ...(form.zone.trim() && { zone: form.zone.trim() }),
      ...(form.woreda.trim() && { woreda: form.woreda.trim() }),
      ...(form.kebele.trim() && { kebele: form.kebele.trim() }),
      ...(latitude !== undefined && { latitude }),
      ...(longitude !== undefined && { longitude }),
      crops,
    };

    setSaving(true);

    try {
      const endpoint = editingFarm
        ? `/farmers/profile/farms/${editingFarm.id}`
        : "/farmers/profile/farms";

      const response = await apiRequest(endpoint, {
        method: editingFarm ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          apiErrorMessage(data, "Unable to save farm information."),
        );
      }

      setModalOpen(false);
      setForm(emptyForm);
      setEditingFarm(null);
      setSuccess(
        editingFarm
          ? "Farm updated successfully."
          : "Farm registered successfully.",
      );

      await loadFarms();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save farm.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(farm: Farm) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${farm.name}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    setDeletingId(farm.id);
    setError("");
    setSuccess("");

    try {
      const response = await apiRequest(
        `/farmers/profile/farms/${farm.id}`,
        { method: "DELETE" },
      );

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(
          apiErrorMessage(data, "Unable to delete this farm."),
        );
      }

      setFarms((current) =>
        current.filter((item) => item.id !== farm.id),
      );
      setSuccess(`${farm.name} was deleted successfully.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete farm.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <DashboardLayout title="My Farms">
      <div className="space-y-7">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-[#54804c]">
              FARM MANAGEMENT
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              My Farms <span>🌱</span>
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Register, manage, and monitor your agricultural land.
            </p>
          </div>

          <button
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#245b37] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#173f2b]"
          >
            <Plus size={18} />
            Register a farm
          </button>
        </section>

        {error && !modalOpen && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            <p>{success}</p>
          </div>
        )}

        <section className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label="Registered farms"
            value={loading ? "..." : String(farms.length)}
            icon={<Sprout size={21} />}
          />
          <StatCard
            label="Total farm area"
            value={loading ? "..." : `${totalArea.toFixed(2)} ha`}
            icon={<Leaf size={21} />}
          />
          <StatCard
            label="Different crops"
            value={loading ? "..." : String(uniqueCrops)}
            icon={<CheckCircle2 size={21} />}
          />
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900">Registered farmland</h3>
              <p className="mt-1 text-sm text-slate-500">
                Your farms and their location details.
              </p>
            </div>

            <button
              onClick={() => void loadFarms()}
              disabled={loading}
              aria-label="Refresh farms"
              className="rounded-lg border border-slate-200 bg-white p-2.5 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            </button>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
              Loading your registered farms...
            </div>
          ) : farms.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-green-700">
                <Sprout size={27} />
              </div>
              <h3 className="mt-4 font-bold text-slate-900">
                No farms registered yet
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                Add your first farm to keep track of your land, crops, and
                agricultural activities.
              </p>
              <button
                onClick={openCreateModal}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#245b37] px-5 py-3 text-sm font-semibold text-white hover:bg-[#173f2b]"
              >
                <Plus size={17} />
                Register your first farm
              </button>
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {farms.map((farm) => (
                <article
                  key={farm.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="rounded-xl bg-green-50 p-3 text-green-700">
                        <Sprout size={24} />
                      </div>
                      <div className="min-w-0">
                        <h4 className="truncate font-bold text-slate-900">
                          {farm.name}
                        </h4>
                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                          <MapPin size={13} />
                          {locationOf(farm)}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                      Registered
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-4 rounded-xl bg-[#f5f8f1] p-4">
                    <div>
                      <p className="text-xs text-slate-500">Farm area</p>
                      <p className="mt-1 text-lg font-bold text-slate-900">
                        {Number(farm.sizeHectares).toFixed(2)} ha
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Crops</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {farm.crops?.length
                          ? farm.crops.join(", ")
                          : "Not specified"}
                      </p>
                    </div>
                  </div>

                  {(farm.latitude != null || farm.longitude != null) && (
                    <p className="mt-3 text-xs text-slate-500">
                      Coordinates: {farm.latitude ?? "—"},{" "}
                      {farm.longitude ?? "—"}
                    </p>
                  )}

                  <div className="mt-5 flex justify-end gap-2 border-t border-slate-100 pt-4">
                    <button
                      onClick={() => openEditModal(farm)}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      <Edit3 size={15} />
                      Edit
                    </button>
                    <button
                      onClick={() => void handleDelete(farm)}
                      disabled={deletingId === farm.id}
                      className="inline-flex items-center gap-2 rounded-lg border border-red-100 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 size={15} />
                      {deletingId === farm.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {modalOpen && (
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !saving) {
                setModalOpen(false);
              }
            }}
          >
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
              <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {editingFarm ? "Edit farm" : "Register a new farm"}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Enter your farm details below.
                  </p>
                </div>
                <button
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                  aria-label="Close form"
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5 p-6">
                {error && (
                  <div className="flex gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    <AlertCircle size={17} className="shrink-0" />
                    {error}
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Farm name *
                  </label>
                  <input
                    required
                    minLength={2}
                    maxLength={100}
                    value={form.name}
                    onChange={(event) => updateField("name", event.target.value)}
                    placeholder="e.g. North Field"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Farm size (hectares) *
                  </label>
                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.sizeHectares}
                    onChange={(event) =>
                      updateField("sizeHectares", event.target.value)
                    }
                    placeholder="e.g. 2.5"
                    className={inputClass}
                  />
                </div>

                <div>
                  <p className="mb-3 text-sm font-semibold text-slate-800">
                    Farm location
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {(
                      [
                        ["region", "Region"],
                        ["zone", "Zone"],
                        ["woreda", "Woreda"],
                        ["kebele", "Kebele"],
                      ] as const
                    ).map(([key, label]) => (
                      <div key={key}>
                        <label className="mb-1.5 block text-xs font-medium text-slate-600">
                          {label}
                        </label>
                        <input
                          maxLength={100}
                          value={form[key]}
                          onChange={(event) =>
                            updateField(key, event.target.value)
                          }
                          placeholder={label}
                          className={inputClass}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-3 text-sm font-semibold text-slate-800">
                    GPS coordinates <span className="font-normal text-slate-400">(optional)</span>
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-600">
                        Latitude
                      </label>
                      <input
                        type="number"
                        min="-90"
                        max="90"
                        step="any"
                        value={form.latitude}
                        onChange={(event) =>
                          updateField("latitude", event.target.value)
                        }
                        placeholder="e.g. 8.9806"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-600">
                        Longitude
                      </label>
                      <input
                        type="number"
                        min="-180"
                        max="180"
                        step="any"
                        value={form.longitude}
                        onChange={(event) =>
                          updateField("longitude", event.target.value)
                        }
                        placeholder="e.g. 38.7578"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Crops grown
                  </label>
                  <input
                    value={form.crops}
                    onChange={(event) => updateField("crops", event.target.value)}
                    placeholder="Teff, Maize, Wheat"
                    className={inputClass}
                  />
                  <p className="mt-1.5 text-xs text-slate-400">
                    Separate crop names with commas. Maximum 20 crops.
                  </p>
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setModalOpen(false)}
                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-[#245b37] px-6 py-3 text-sm font-semibold text-white hover:bg-[#173f2b] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving
                      ? "Saving..."
                      : editingFarm
                        ? "Save changes"
                        : "Register farm"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#54804c] focus:ring-2 focus:ring-green-100";

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <div className="rounded-xl bg-green-50 p-2.5 text-green-700">
          {icon}
        </div>
      </div>
      <p className="mt-4 text-2xl font-bold text-slate-900">{value}</p>
    </div>
  );
}
