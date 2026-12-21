"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle,
  ClipboardList,
  Droplets,
  Loader2,
  Mountain,
  Sprout,
  Thermometer,
  Wheat,
} from "lucide-react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { analyzeCropRecommendations } from "@/lib/services/crop-recommendations.service";
import type {
  CropRecommendation,
  CropRecommendationInput,
  CropRecommendationResponse,
  SoilType,
} from "@/types/crop-recommendations";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

const SOIL_TYPES: { value: SoilType; label: string }[] = [
  { value: "clay", label: "Clay" },
  { value: "loam", label: "Loam" },
  { value: "silt", label: "Silt" },
  { value: "sandy", label: "Sandy" },
  { value: "sandy-loam", label: "Sandy loam" },
  { value: "clay-loam", label: "Clay loam" },
];

function labelFor(key: string) {
  return key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function valueFor(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "—";
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(valueFor).join(", ");
  return JSON.stringify(value);
}

function cropName(crop: CropRecommendation, index: number) {
  const name = crop.name ?? crop.cropName ?? crop.crop ?? crop.commonName;
  return name === undefined ? `Crop recommendation ${index + 1}` : valueFor(name);
}

function cropDescription(crop: CropRecommendation) {
  return crop.reason ?? crop.description ?? crop.explanation ?? crop.recommendation;
}

export default function CropRecommendationsPage() {
  const [form, setForm] = useState<CropRecommendationInput>({
    region: "",
    zone: "",
    altitudeMeters: undefined,
    expectedRainfallMm: undefined,
    averageTemperatureC: undefined,
    soilPh: undefined,
    soilType: undefined,
    irrigationAvailable: false,
  });
  const [result, setResult] = useState<CropRecommendationResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function updateNumber(
    key: "altitudeMeters" | "expectedRainfallMm" | "averageTemperatureC" | "soilPh",
    raw: string,
  ) {
    setForm((previous) => ({
      ...previous,
      [key]: raw === "" ? undefined : Number(raw),
    }));
  }

  async function submitAnalysis(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);

    const payload: CropRecommendationInput = {
      region: form.region.trim(),
      zone: form.zone?.trim() || undefined,
      altitudeMeters: form.altitudeMeters,
      expectedRainfallMm: form.expectedRainfallMm,
      averageTemperatureC: form.averageTemperatureC,
      soilPh: form.soilPh,
      soilType: form.soilType,
      irrigationAvailable: form.irrigationAvailable,
    };

    try {
      const response = await analyzeCropRecommendations(payload);
      setResult(response);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to analyze crop recommendations. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="rounded-2xl bg-gradient-to-r from-emerald-800 to-lime-800 p-6 text-white shadow-sm sm:p-8">
          <div className="flex items-center gap-2 text-emerald-100">
            <Sprout size={21} />
            <span className="text-sm font-medium">AgriBridge Farm Planning</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold sm:text-3xl">Crop recommendations</h1>
          <p className="mt-2 max-w-2xl text-sm text-emerald-50 sm:text-base">
            Explore crop options based on your region, climate, and soil conditions.
            Provide the information you know to receive a more relevant analysis.
          </p>
        </section>

        {error && (
          <div className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="shrink-0" />
            {error}
          </div>
        )}

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(300px,0.8fr)]">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5">
              <h2 className="text-lg font-bold text-slate-900">Your farm conditions</h2>
              <p className="mt-1 text-sm text-slate-500">
                Region is required. The remaining information is optional.
              </p>
            </div>

            <form onSubmit={submitAnalysis} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Region *
                  </label>
                  <input
                    required
                    minLength={2}
                    value={form.region}
                    onChange={(e) => setForm({ ...form, region: e.target.value })}
                    placeholder="e.g. Oromia"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Zone
                  </label>
                  <input
                    value={form.zone}
                    onChange={(e) => setForm({ ...form, zone: e.target.value })}
                    placeholder="e.g. East Shewa"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5">
                <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <Mountain size={17} className="text-emerald-700" />
                  Land and soil
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Altitude (meters)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="5000"
                      value={form.altitudeMeters ?? ""}
                      onChange={(e) => updateNumber("altitudeMeters", e.target.value)}
                      placeholder="e.g. 1800"
                      className={inputClass}
                    />
                    <p className="mt-1 text-xs text-slate-400">Range: 0–5,000 m</p>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Soil pH
                    </label>
                    <input
                      type="number"
                      min="3"
                      max="10"
                      step="0.1"
                      value={form.soilPh ?? ""}
                      onChange={(e) => updateNumber("soilPh", e.target.value)}
                      placeholder="e.g. 6.5"
                      className={inputClass}
                    />
                    <p className="mt-1 text-xs text-slate-400">Range: pH 3–10</p>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Soil type
                    </label>
                    <select
                      value={form.soilType ?? ""}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          soilType: (e.target.value || undefined) as SoilType | undefined,
                        })
                      }
                      className={inputClass}
                    >
                      <option value="">Select soil type (optional)</option>
                      {SOIL_TYPES.map((soil) => (
                        <option key={soil.value} value={soil.value}>
                          {soil.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5">
                <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <Thermometer size={17} className="text-emerald-700" />
                  Climate conditions
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Expected rainfall (mm)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="3000"
                      step="any"
                      value={form.expectedRainfallMm ?? ""}
                      onChange={(e) => updateNumber("expectedRainfallMm", e.target.value)}
                      placeholder="e.g. 850"
                      className={inputClass}
                    />
                    <p className="mt-1 text-xs text-slate-400">Range: 0–3,000 mm</p>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Average temperature (°C)
                    </label>
                    <input
                      type="number"
                      min="-5"
                      max="50"
                      step="any"
                      value={form.averageTemperatureC ?? ""}
                      onChange={(e) => updateNumber("averageTemperatureC", e.target.value)}
                      placeholder="e.g. 22"
                      className={inputClass}
                    />
                    <p className="mt-1 text-xs text-slate-400">Range: -5–50°C</p>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5">
                <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-slate-50 p-4">
                  <input
                    type="checkbox"
                    checked={Boolean(form.irrigationAvailable)}
                    onChange={(e) =>
                      setForm({ ...form, irrigationAvailable: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-slate-800">
                      Irrigation is available
                    </span>
                    <span className="mt-0.5 block text-xs text-slate-500">
                      My farm has access to irrigation water.
                    </span>
                  </span>
                  <Droplets size={20} className="ml-auto text-sky-600" />
                </label>
              </div>

              <button
                type="submit"
                disabled={loading || form.region.trim().length < 2}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Sprout size={18} />
                )}
                {loading ? "Analyzing farm conditions..." : "Analyze crop suitability"}
              </button>
            </form>
          </section>

          <aside className="space-y-4">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Wheat size={22} />
              </div>
              <h2 className="mt-4 font-bold text-slate-900">How recommendations work</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                The analysis considers the growing conditions you provide and compares
                them with the crop suitability rules configured in AgriBridge.
              </p>
              <ul className="mt-4 space-y-3 text-sm text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle size={16} className="mt-0.5 shrink-0 text-emerald-700" />
                  Regional and local growing conditions
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle size={16} className="mt-0.5 shrink-0 text-emerald-700" />
                  Soil characteristics and acidity
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle size={16} className="mt-0.5 shrink-0 text-emerald-700" />
                  Rainfall, temperature, and altitude
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle size={16} className="mt-0.5 shrink-0 text-emerald-700" />
                  Access to irrigation
                </li>
              </ul>
            </section>

            <section className="rounded-2xl border border-sky-200 bg-sky-50 p-5">
              <div className="flex items-center gap-2 text-sky-800">
                <ClipboardList size={19} />
                <h3 className="font-semibold">For better results</h3>
              </div>
              <p className="mt-2 text-sm leading-6 text-sky-900">
                Use recent soil test results and reliable local rainfall estimates when
                available. If you do not know a value, leave it blank rather than guessing.
              </p>
            </section>
          </aside>
        </div>

        {result && (
          <section className="space-y-5">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-white p-2 text-emerald-700">
                  <CheckCircle size={22} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-emerald-950">
                    Crop analysis completed
                  </h2>
                  <p className="mt-1 text-sm text-emerald-900">
                    Region: {result.region}
                  </p>
                  {result.message && (
                    <p className="mt-2 text-sm leading-6 text-emerald-900">
                      {result.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Recommended crops
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {result.recommendations.length} recommendation
                    {result.recommendations.length === 1 ? "" : "s"} returned
                  </p>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                  Backend analysis
                </span>
              </div>

              {result.recommendations.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {result.recommendations.map((crop, index) => {
                    const description = cropDescription(crop);
                    const excluded = new Set([
                      "name",
                      "cropName",
                      "crop",
                      "commonName",
                      "reason",
                      "description",
                      "explanation",
                      "recommendation",
                    ]);
                    const details = Object.entries(crop).filter(
                      ([key, value]) =>
                        !excluded.has(key) && value !== undefined && value !== null,
                    );

                    return (
                      <article
                        key={String(crop.id ?? index)}
                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                      >
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-lime-50 text-lime-800">
                          <Sprout size={23} />
                        </div>
                        <h3 className="mt-4 text-lg font-bold text-slate-900">
                          {cropName(crop, index)}
                        </h3>
                        {description !== undefined && (
                          <p className="mt-2 text-sm leading-6 text-slate-600">
                            {valueFor(description)}
                          </p>
                        )}
                        {details.length > 0 && (
                          <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                            {details.map(([key, value]) => (
                              <div key={key}>
                                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                                  {labelFor(key)}
                                </p>
                                <p className="mt-1 break-words text-sm text-slate-800">
                                  {valueFor(value)}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                  No crop recommendations were returned for these conditions. Try
                  providing more information or different growing conditions.
                </div>
              )}
            </div>

            {result.disclaimer && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
                <p className="text-sm font-semibold text-amber-900">
                  Important guidance
                </p>
                <p className="mt-2 text-sm leading-6 text-amber-900">
                  {result.disclaimer}
                </p>
              </div>
            )}
          </section>
        )}
      </div>
    </DashboardLayout>
  );
}
