"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  Cloud,
  CloudRain,
  CloudSun,
  Droplets,
  Loader2,
  MapPin,
  RefreshCw,
  Send,
  Sun,
  Thermometer,
  Wind,
} from "lucide-react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { getStoredUser } from "@/lib/services/auth.service";
import {
  getWeatherAdvisories,
  getWeatherForecast,
  publishWeatherAdvisory,
} from "@/lib/services/weather.service";
import type {
  WeatherAdvisory,
  WeatherForecast,
  WeatherLocationInput,
} from "@/types/weather";
import type { UserRole } from "@/types/auth";

const STAFF_ROLES: UserRole[] = [
  "REGIONAL_ADMIN",
  "NATIONAL_ADMIN",
  "AGRICULTURAL_EXPERT",
  "EXTENSION_WORKER",
];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

function weatherDescription(code: number | undefined) {
  if (code === undefined) return "Weather conditions";
  if (code === 0) return "Clear sky";
  if ([1, 2, 3].includes(code)) return "Partly cloudy";
  if ([45, 48].includes(code)) return "Fog";
  if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";
  if ([61, 63, 65, 66, 67].includes(code)) return "Rain";
  if ([71, 73, 75, 77].includes(code)) return "Snow";
  if ([80, 81, 82].includes(code)) return "Rain showers";
  if ([85, 86].includes(code)) return "Snow showers";
  if ([95, 96, 99].includes(code)) return "Thunderstorm";
  return "Variable conditions";
}

function weatherIcon(
  code: number | undefined,
  size = 24,
  className?: string,
) {
  const props = { size, className };
  if (code === 0) return <Sun {...props} />;
  if (code !== undefined && [1, 2, 3].includes(code)) {
    return <CloudSun {...props} />;
  }
  if (code !== undefined && code >= 51) {
    return <CloudRain {...props} />;
  }
  return <Cloud {...props} />;
}

function displayValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "—";
  if (typeof value === "string" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return value.map(displayValue).join(", ");
  return JSON.stringify(value);
}

function getField(record: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    if (record[key] !== undefined && record[key] !== null) return record[key];
  }
  return undefined;
}

function formatLabel(value: string) {
  return value
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function advisoryTitle(advisory: WeatherAdvisory, index: number) {
  const record = advisory as Record<string, unknown>;
  return displayValue(
    getField(record, ["title", "type", "category", "risk", "advisoryType", "name"]),
  ) === "—"
    ? `Weather advisory ${index + 1}`
    : displayValue(
        getField(record, ["title", "type", "category", "risk", "advisoryType", "name"]),
      );
}

function advisoryMessage(advisory: WeatherAdvisory) {
  const record = advisory as Record<string, unknown>;
  return getField(record, [
    "message",
    "description",
    "recommendation",
    "advice",
    "content",
  ]);
}

export default function WeatherPage() {
  const [roles, setRoles] = useState<UserRole[]>([]);
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [timezone, setTimezone] = useState("Africa/Addis_Ababa");
  const [forecast, setForecast] = useState<WeatherForecast | null>(null);
  const [advisories, setAdvisories] = useState<WeatherAdvisory[]>([]);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPublishForm, setShowPublishForm] = useState(false);
  const [region, setRegion] = useState("");
  const [zone, setZone] = useState("");
  const [publishLatitude, setPublishLatitude] = useState("");
  const [publishLongitude, setPublishLongitude] = useState("");

  const canPublish = roles.some((role) => STAFF_ROLES.includes(role));

  const location: WeatherLocationInput | null =
    latitude.trim() !== "" &&
    longitude.trim() !== "" &&
    Number.isFinite(Number(latitude)) &&
    Number.isFinite(Number(longitude)) &&
    Number(latitude) >= -90 &&
    Number(latitude) <= 90 &&
    Number(longitude) >= -180 &&
    Number(longitude) <= 180
      ? {
          latitude: Number(latitude),
          longitude: Number(longitude),
          timezone: timezone.trim() || undefined,
        }
      : null;

  const loadWeather = useCallback(async (coordinates: WeatherLocationInput) => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const [forecastResult, advisoryResult] = await Promise.all([
        getWeatherForecast(coordinates),
        getWeatherAdvisories(coordinates),
      ]);
      setForecast(forecastResult);
      setAdvisories(advisoryResult);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to retrieve weather information.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setRoles(getStoredUser()?.roles ?? []);
  }, []);

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      setError("Location detection is not supported by this browser. Enter coordinates manually.");
      return;
    }

    setLocating(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude.toFixed(6);
        const lon = position.coords.longitude.toFixed(6);
        setLatitude(lat);
        setLongitude(lon);
        setPublishLatitude(lat);
        setPublishLongitude(lon);
        setLocating(false);
      },
      (geoError) => {
        setLocating(false);
        setError(
          geoError.code === geoError.PERMISSION_DENIED
            ? "Location permission was denied. Enter coordinates manually or allow location access."
            : "Could not detect your location. Please enter coordinates manually.",
        );
      },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 },
    );
  }

  function submitLocation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!location) {
      setError("Enter valid latitude and longitude values.");
      return;
    }
    void loadWeather(location);
  }

  async function submitAdvisory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!location) {
      setError("Load weather using valid coordinates before publishing an advisory.");
      return;
    }

    setPublishing(true);
    setError("");
    setSuccess("");

    try {
      await publishWeatherAdvisory({
        latitude: Number(publishLatitude || latitude),
        longitude: Number(publishLongitude || longitude),
        timezone: timezone.trim() || undefined,
        region: region.trim(),
        zone: zone.trim() || undefined,
      });
      setSuccess("Weather advisory published successfully.");
      setShowPublishForm(false);
      await loadWeather(location);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to publish weather advisory.");
    } finally {
      setPublishing(false);
    }
  }

  const current = forecast?.current;
  const currentCode =
    typeof current?.weatherCode === "number" ? current.weatherCode : undefined;
  const daily = forecast?.daily;
  const dailyRecord =
    daily && typeof daily === "object" ? daily as Record<string, unknown> : null;
  const dates = Array.isArray(dailyRecord?.time)
    ? dailyRecord.time
    : Array.isArray(dailyRecord?.date)
      ? dailyRecord.date
      : [];
  const maxTemps = Array.isArray(dailyRecord?.temperature_2m_max)
    ? dailyRecord.temperature_2m_max
    : [];
  const minTemps = Array.isArray(dailyRecord?.temperature_2m_min)
    ? dailyRecord.temperature_2m_min
    : [];
  const dailyCodes = Array.isArray(dailyRecord?.weather_code)
    ? dailyRecord.weather_code
    : Array.isArray(dailyRecord?.weathercode)
      ? dailyRecord.weathercode
      : [];
  const rainChance = Array.isArray(dailyRecord?.precipitation_probability_max)
    ? dailyRecord.precipitation_probability_max
    : [];

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="rounded-2xl bg-gradient-to-r from-sky-800 to-emerald-800 p-6 text-white shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="mb-3 flex items-center gap-2 text-sky-100">
                <CloudSun size={21} />
                <span className="text-sm font-medium">AgriBridge Climate Services</span>
              </div>
              <h1 className="text-2xl font-bold sm:text-3xl">Weather and advisories</h1>
              <p className="mt-2 max-w-2xl text-sm text-sky-100 sm:text-base">
                Check local weather forecasts and agricultural weather advisories to help plan farm activities.
              </p>
            </div>
            {canPublish && (
              <button
                onClick={() => {
                  setPublishLatitude(latitude);
                  setPublishLongitude(longitude);
                  setShowPublishForm(true);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
              >
                <Send size={17} /> Publish advisory
              </button>
            )}
          </div>
        </section>

        {error && (
          <div className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="shrink-0" />{error}
          </div>
        )}
        {success && (
          <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <MapPin size={19} className="text-emerald-700" />
            <h2 className="font-semibold text-slate-900">Choose forecast location</h2>
          </div>
          <form onSubmit={submitLocation} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Latitude *</label>
              <input required type="number" min="-90" max="90" step="any" value={latitude} onChange={(e) => setLatitude(e.target.value)} placeholder="e.g. 8.75" className={inputClass} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Longitude *</label>
              <input required type="number" min="-180" max="180" step="any" value={longitude} onChange={(e) => setLongitude(e.target.value)} placeholder="e.g. 38.98" className={inputClass} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Timezone</label>
              <input value={timezone} onChange={(e) => setTimezone(e.target.value)} placeholder="Africa/Addis_Ababa" className={inputClass} />
            </div>
            <div className="flex flex-wrap items-end gap-2">
              <button type="submit" disabled={!location || loading} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50">
                {loading ? <Loader2 size={17} className="animate-spin" /> : <RefreshCw size={17} />}
                Get forecast
              </button>
              <button type="button" onClick={useCurrentLocation} disabled={locating} title="Use current location" className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2.5 text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                {locating ? <Loader2 size={18} className="animate-spin" /> : <MapPin size={18} />}
              </button>
            </div>
          </form>
          <p className="mt-3 text-xs text-slate-500">Use the location button to request your device&apos;s coordinates, or enter latitude and longitude manually. Location access requires browser permission.</p>
        </section>

        {!forecast && !loading && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <CloudSun size={38} className="mx-auto text-slate-300" />
            <h2 className="mt-3 font-semibold text-slate-800">Weather forecast not loaded</h2>
            <p className="mt-1 text-sm text-slate-500">Choose a location above to view current conditions and the forecast.</p>
          </div>
        )}

        {loading && (
          <div className="flex min-h-48 items-center justify-center gap-3 text-sm text-slate-500">
            <Loader2 className="animate-spin text-emerald-700" size={25} />Loading weather data...
          </div>
        )}

        {forecast && !loading && (
          <>
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-500">Current conditions</p>
                  <p className="mt-1 text-xs text-slate-400">{latitude}, {longitude}</p>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Live forecast data</span>
              </div>
              <div className="mt-6 grid gap-6 md:grid-cols-2">
                <div className="flex items-center gap-5">
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
                    {weatherIcon(currentCode, 44)}
                  </div>
                  <div>
                    <p className="text-4xl font-bold tracking-tight text-slate-900">
                      {current?.temperature !== undefined ? `${current.temperature}°C` : "—"}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">{weatherDescription(currentCode)}</p>
                    {current?.apparentTemperature !== undefined && <p className="mt-1 text-xs text-slate-400">Feels like {current.apparentTemperature}°C</p>}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <WeatherMetric icon={<Droplets size={17} />} label="Humidity" value={current?.relativeHumidity !== undefined ? `${current.relativeHumidity}%` : "—"} />
                  <WeatherMetric icon={<Wind size={17} />} label="Wind speed" value={current?.windSpeed !== undefined ? `${current.windSpeed} km/h` : "—"} />
                  <WeatherMetric icon={<CloudRain size={17} />} label="Precipitation" value={current?.precipitation !== undefined ? `${current.precipitation} mm` : "—"} />
                  <WeatherMetric icon={<Thermometer size={17} />} label="Feels like" value={current?.apparentTemperature !== undefined ? `${current.apparentTemperature}°C` : "—"} />
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Daily forecast</h2>
                <p className="text-sm text-slate-500">Forecast information returned for the selected coordinates.</p>
              </div>
              {dates.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
                  {dates.map((date, index) => {
                    const code = typeof dailyCodes[index] === "number" ? dailyCodes[index] as number : undefined;

                    return (
                      <article key={`${date}-${index}`} className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm">
                        <p className="text-xs font-semibold text-slate-500">{new Date(String(date)).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}</p>
                        {weatherIcon(code, 30, "mx-auto my-3 text-sky-700")}
                        <p className="text-xs text-slate-500">{weatherDescription(code)}</p>
                        <p className="mt-3 font-bold text-slate-900">{maxTemps[index] !== undefined ? `${displayValue(maxTemps[index])}°` : "—"} <span className="font-normal text-slate-400">{minTemps[index] !== undefined ? `${displayValue(minTemps[index])}°` : ""}</span></p>
                        {rainChance[index] !== undefined && <p className="mt-2 text-xs text-sky-700">Rain chance: {displayValue(rainChance[index])}%</p>}
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">Daily forecast details were not included in this response.</div>
              )}
            </section>

            {dailyRecord && dates.length === 0 && (
              <section className="rounded-xl border border-slate-200 bg-white p-5">
                <h3 className="font-semibold text-slate-900">Additional forecast data</h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {Object.entries(dailyRecord).map(([key, value]) => (
                    <div key={key} className="rounded-lg bg-slate-50 p-3">
                      <p className="text-xs text-slate-500">{formatLabel(key)}</p>
                      <p className="mt-1 break-words text-sm font-medium text-slate-800">{displayValue(value)}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Agricultural weather advisories</h2>
            <p className="text-sm text-slate-500">Weather-related risks and guidance for the selected location.</p>
          </div>
          {advisories.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {advisories.map((advisory, index) => {
                const record = advisory as Record<string, unknown>;
                const message = advisoryMessage(advisory);
                const excluded = new Set(["title", "type", "category", "risk", "advisoryType", "name", "message", "description", "recommendation", "advice", "content"]);
                const extraFields = Object.entries(record).filter(([key, value]) => !excluded.has(key) && value !== null && value !== undefined);
                return (
                  <article key={String(record.id ?? index)} className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5">
                    <div className="flex items-start gap-3">
                      <div className="rounded-xl bg-amber-100 p-2 text-amber-800"><AlertCircle size={20} /></div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold text-slate-900">{advisoryTitle(advisory, index)}</h3>
                        {message !== undefined && <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{displayValue(message)}</p>}
                      </div>
                    </div>
                    {extraFields.length > 0 && (
                      <div className="mt-4 grid gap-2 border-t border-amber-200 pt-3 sm:grid-cols-2">
                        {extraFields.map(([key, value]) => (
                          <div key={key}>
                            <p className="text-xs text-slate-500">{formatLabel(key)}</p>
                            <p className="mt-0.5 break-words text-sm font-medium text-slate-800">{displayValue(value)}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
              {forecast ? "No weather advisories were returned for this location." : "Load a forecast to check advisories for your location."}
            </div>
          )}
        </section>
      </div>

      {showPublishForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/50 p-4 sm:items-center">
          <div className="my-6 w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="border-b border-slate-100 px-6 py-5">
              <h2 className="font-bold text-slate-900">Publish weather advisory</h2>
              <p className="mt-1 text-xs text-slate-500">Publish an advisory for the selected geographic location.</p>
            </div>
            <form onSubmit={submitAdvisory} className="space-y-4 p-6">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Region *</label>
                <input required value={region} onChange={(e) => setRegion(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Zone (optional)</label>
                <input value={zone} onChange={(e) => setZone(e.target.value)} className={inputClass} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Latitude *</label>
                  <input required type="number" min="-90" max="90" step="any" value={publishLatitude} onChange={(e) => setPublishLatitude(e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Longitude *</label>
                  <input required type="number" min="-180" max="180" step="any" value={publishLongitude} onChange={(e) => setPublishLongitude(e.target.value)} className={inputClass} />
                </div>
              </div>
              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => setShowPublishForm(false)} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700">Cancel</button>
                <button type="submit" disabled={publishing} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">
                  {publishing ? <Loader2 size={17} className="animate-spin" /> : <Send size={17} />}
                  {publishing ? "Publishing..." : "Publish advisory"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

function WeatherMetric({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <div className="flex items-center gap-2 text-slate-500">{icon}<span className="text-xs">{label}</span></div>
      <p className="mt-2 text-lg font-bold text-slate-900">{value}</p>
    </div>
  );
}
