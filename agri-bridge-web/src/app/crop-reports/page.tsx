"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Loader2,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  X,
} from "lucide-react";

import DashboardLayout from "@/components/layout/dashboard-layout";
import { getStoredUser } from "@/lib/services/auth.service";
import {
  createCropReport,
  getCropReports,
  getMyCropReports,
  reviewCropReport,
} from "@/lib/services/crop-reports.service";
import type {
  CreateCropReportInput,
  CropReport,
  CropReportSeverity,
  CropReportStatus,
  CropReportType,
} from "@/types/crop-reports";
import type { UserRole } from "@/types/auth";

const STAFF_ROLES: UserRole[] = [
  "AGRICULTURAL_EXPERT",
  "EXTENSION_WORKER",
  "REGIONAL_ADMIN",
  "NATIONAL_ADMIN",
];

const STATUS_LABELS: Record<CropReportStatus, string> = {
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under review",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

const SEVERITY_STYLES: Record<CropReportSeverity, string> = {
  LOW: "bg-emerald-50 text-emerald-700",
  MEDIUM: "bg-amber-50 text-amber-700",
  HIGH: "bg-orange-50 text-orange-700",
  CRITICAL: "bg-red-50 text-red-700",
};

const STATUS_STYLES: Record<CropReportStatus, string> = {
  SUBMITTED: "bg-blue-50 text-blue-700",
  UNDER_REVIEW: "bg-amber-50 text-amber-700",
  RESOLVED: "bg-emerald-50 text-emerald-700",
  CLOSED: "bg-slate-100 text-slate-600",
};

const INITIAL_FORM = {
  cropName: "",
  type: "DISEASE" as CropReportType,
  suspectedIssue: "",
  symptoms: "",
  severity: "MEDIUM" as CropReportSeverity,
  region: "",
  zone: "",
  woreda: "",
  latitude: "",
  longitude: "",
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function CropReportsContent() {
  const [reports, setReports] = useState<CropReport[]>([]);
  const [isStaff, setIsStaff] = useState(false);
  const [isFarmer, setIsFarmer] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [selectedReport, setSelectedReport] = useState<CropReport | null>(null);
  const [reviewStatus, setReviewStatus] =
    useState<CropReportStatus>("UNDER_REVIEW");
  const [recommendation, setRecommendation] = useState("");
  const [isReviewing, setIsReviewing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadReports = useCallback(async (staffView: boolean) => {
    setIsLoading(true);
    setError("");

    try {
      const data = staffView
        ? await getCropReports()
        : await getMyCropReports();
      setReports(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load crop reports.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const user = getStoredUser();
    const roles = user?.roles ?? [];
    const staffView = roles.some((role) => STAFF_ROLES.includes(role));
    setIsStaff(staffView);
    setIsFarmer(roles.includes("FARMER"));

    if (user) {
      void loadReports(staffView);
    } else {
      setIsLoading(false);
      setError("Please sign in to access crop reports.");
    }
  }, [loadReports]);

  const filteredReports = useMemo(() => {
    const query = search.trim().toLowerCase();

    return reports.filter((report) => {
      const matchesSearch =
        !query ||
        report.cropName.toLowerCase().includes(query) ||
        report.suspectedIssue.toLowerCase().includes(query) ||
        report.region.toLowerCase().includes(query) ||
        (report.zone ?? "").toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "ALL" || report.status === statusFilter;
      const matchesType = typeFilter === "ALL" || report.type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [reports, search, statusFilter, typeFilter]);

  const counts = useMemo(
    () => ({
      total: reports.length,
      submitted: reports.filter((item) => item.status === "SUBMITTED").length,
      reviewing: reports.filter((item) => item.status === "UNDER_REVIEW")
        .length,
      resolved: reports.filter((item) => item.status === "RESOLVED").length,
    }),
    [reports],
  );

  function updateForm<K extends keyof typeof INITIAL_FORM>(
    key: K,
    value: (typeof INITIAL_FORM)[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleCreateReport(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");
    setSuccess("");

    const input: CreateCropReportInput = {
      cropName: form.cropName.trim(),
      type: form.type,
      suspectedIssue: form.suspectedIssue.trim(),
      symptoms: form.symptoms.trim(),
      severity: form.severity,
      region: form.region.trim(),
      ...(form.zone.trim() ? { zone: form.zone.trim() } : {}),
      ...(form.woreda.trim() ? { woreda: form.woreda.trim() } : {}),
      ...(form.latitude.trim()
        ? { latitude: Number(form.latitude) }
        : {}),
      ...(form.longitude.trim()
        ? { longitude: Number(form.longitude) }
        : {}),
    };

    try {
      await createCropReport(input);
      setForm(INITIAL_FORM);
      setShowForm(false);
      setSuccess("Your crop report was submitted successfully.");
      await loadReports(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to submit crop report.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function openReview(report: CropReport) {
    setSelectedReport(report);
    setReviewStatus(
      report.status === "SUBMITTED" ? "UNDER_REVIEW" : report.status,
    );
    setRecommendation(report.expertRecommendation ?? "");
    setError("");
    setSuccess("");
  }

  async function handleReview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedReport) return;

    setIsReviewing(true);
    setError("");
    setSuccess("");

    try {
      await reviewCropReport(selectedReport.id, {
        status: reviewStatus,
        ...(recommendation.trim()
          ? { expertRecommendation: recommendation.trim() }
          : {}),
      });
      setSelectedReport(null);
      setSuccess("Crop report review saved successfully.");
      await loadReports(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update crop report.",
      );
    } finally {
      setIsReviewing(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
            <ClipboardList size={17} />
            Crop health and protection
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Crop Reports
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isStaff
              ? "Review farmer reports, assess crop problems, and provide recommendations."
              : "Report crop diseases, pests, and other problems affecting your farm."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void loadReports(isStaff)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
          {isFarmer && (
            <button
              type="button"
              onClick={() => {
                setShowForm((value) => !value);
                setError("");
                setSuccess("");
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              {showForm ? <X size={17} /> : <Plus size={17} />}
              {showForm ? "Close form" : "Submit a report"}
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="mt-0.5 shrink-0" size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 className="mt-0.5 shrink-0" size={18} />
          <span>{success}</span>
        </div>
      )}

      {isFarmer && showForm && (
        <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-slate-900">
              New crop problem report
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Describe what you observed so an agricultural expert can assess
              the issue.
            </p>
          </div>

          <form onSubmit={handleCreateReport} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-sm font-medium text-slate-700">
                Crop name *
                <input
                  required
                  minLength={2}
                  maxLength={100}
                  value={form.cropName}
                  onChange={(event) => updateForm("cropName", event.target.value)}
                  placeholder="e.g. Teff, Maize, Wheat"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-normal outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </label>

              <label className="space-y-1.5 text-sm font-medium text-slate-700">
                Report type *
                <select
                  value={form.type}
                  onChange={(event) =>
                    updateForm("type", event.target.value as CropReportType)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-normal outline-none focus:border-emerald-600"
                >
                  <option value="DISEASE">Crop disease</option>
                  <option value="PEST">Pest problem</option>
                  <option value="OTHER">Other problem</option>
                </select>
              </label>

              <label className="space-y-1.5 text-sm font-medium text-slate-700 sm:col-span-2">
                Suspected issue *
                <input
                  required
                  minLength={3}
                  maxLength={150}
                  value={form.suspectedIssue}
                  onChange={(event) =>
                    updateForm("suspectedIssue", event.target.value)
                  }
                  placeholder="e.g. Possible maize leaf blight"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-normal outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </label>

              <label className="space-y-1.5 text-sm font-medium text-slate-700 sm:col-span-2">
                Symptoms and observations *
                <textarea
                  required
                  minLength={5}
                  maxLength={5000}
                  rows={4}
                  value={form.symptoms}
                  onChange={(event) => updateForm("symptoms", event.target.value)}
                  placeholder="Describe visible symptoms, affected plants, when the problem started, and how it is spreading..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-3.5 py-2.5 font-normal outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </label>

              <label className="space-y-1.5 text-sm font-medium text-slate-700">
                Severity
                <select
                  value={form.severity}
                  onChange={(event) =>
                    updateForm(
                      "severity",
                      event.target.value as CropReportSeverity,
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-normal outline-none focus:border-emerald-600"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="CRITICAL">Critical</option>
                </select>
              </label>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
                <MapPin size={16} className="text-emerald-700" />
                Farm location
              </h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <label className="space-y-1.5 text-sm font-medium text-slate-700">
                  Region *
                  <input
                    required
                    minLength={2}
                    value={form.region}
                    onChange={(event) => updateForm("region", event.target.value)}
                    placeholder="e.g. Oromia"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-normal outline-none focus:border-emerald-600"
                  />
                </label>
                <label className="space-y-1.5 text-sm font-medium text-slate-700">
                  Zone
                  <input
                    value={form.zone}
                    onChange={(event) => updateForm("zone", event.target.value)}
                    placeholder="e.g. East Shewa"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-normal outline-none focus:border-emerald-600"
                  />
                </label>
                <label className="space-y-1.5 text-sm font-medium text-slate-700">
                  Woreda
                  <input
                    value={form.woreda}
                    onChange={(event) => updateForm("woreda", event.target.value)}
                    placeholder="Woreda"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-normal outline-none focus:border-emerald-600"
                  />
                </label>
                <label className="space-y-1.5 text-sm font-medium text-slate-700">
                  Latitude (optional)
                  <input
                    type="number"
                    step="any"
                    min="-90"
                    max="90"
                    value={form.latitude}
                    onChange={(event) => updateForm("latitude", event.target.value)}
                    placeholder="e.g. 8.75"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-normal outline-none focus:border-emerald-600"
                  />
                </label>
                <label className="space-y-1.5 text-sm font-medium text-slate-700">
                  Longitude (optional)
                  <input
                    type="number"
                    step="any"
                    min="-180"
                    max="180"
                    value={form.longitude}
                    onChange={(event) => updateForm("longitude", event.target.value)}
                    placeholder="e.g. 38.98"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-normal outline-none focus:border-emerald-600"
                  />
                </label>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Send size={16} />
                )}
                {isSubmitting ? "Submitting..." : "Submit report"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Total reports", value: counts.total, icon: ClipboardList },
          { label: "Submitted", value: counts.submitted, icon: AlertCircle },
          { label: "Under review", value: counts.reviewing, icon: ShieldCheck },
          { label: "Resolved", value: counts.resolved, icon: CheckCircle2 },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-slate-500 sm:text-sm">
                {item.label}
              </p>
              <item.icon size={18} className="text-emerald-700" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {item.value}
            </p>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search crop, issue, or location..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-600"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-600"
          >
            <option value="ALL">All statuses</option>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-600"
          >
            <option value="ALL">All report types</option>
            <option value="DISEASE">Disease</option>
            <option value="PEST">Pest</option>
            <option value="OTHER">Other</option>
          </select>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-sm text-slate-500">
            <Loader2 size={20} className="mr-2 animate-spin" />
            Loading crop reports...
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
            <ClipboardList size={34} className="mx-auto text-slate-300" />
            <h3 className="mt-3 font-semibold text-slate-800">
              No crop reports found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {reports.length === 0
                ? isStaff
                  ? "There are no reports available for review yet."
                  : "You have not submitted any crop reports yet."
                : "Try changing your search or filters."}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 xl:grid-cols-2">
            {filteredReports.map((report) => (
              <article
                key={report.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                        {report.type}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${SEVERITY_STYLES[report.severity]}`}
                      >
                        {report.severity} severity
                      </span>
                    </div>
                    <h3 className="mt-2 text-lg font-bold text-slate-900">
                      {report.cropName}
                    </h3>
                    <p className="mt-0.5 text-sm font-medium text-slate-700">
                      {report.suspectedIssue}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[report.status]}`}
                  >
                    {STATUS_LABELS[report.status]}
                  </span>
                </div>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                  {report.symptoms}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={14} />
                    {[report.region, report.zone, report.woreda]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                  <span>Reported {formatDate(report.createdAt)}</span>
                </div>

                {report.expertRecommendation && (
                  <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 p-3">
                    <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                      Expert recommendation
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-emerald-900">
                      {report.expertRecommendation}
                    </p>
                  </div>
                )}

                {isStaff && (
                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => openReview(report)}
                      className="rounded-xl border border-emerald-200 px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
                    >
                      Review report
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {selectedReport && isStaff && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                  Staff review
                </p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  {selectedReport.cropName}: {selectedReport.suspectedIssue}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                aria-label="Close review"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
              <p className="font-semibold text-slate-800">Farmer observations</p>
              <p className="mt-2 whitespace-pre-wrap leading-6">
                {selectedReport.symptoms}
              </p>
              <p className="mt-3 text-xs text-slate-500">
                {selectedReport.region}
                {selectedReport.zone ? `, ${selectedReport.zone}` : ""}
                {selectedReport.woreda ? `, ${selectedReport.woreda}` : ""}
              </p>
            </div>

            <form onSubmit={handleReview} className="mt-5 space-y-4">
              <label className="block space-y-1.5 text-sm font-medium text-slate-700">
                Report status
                <select
                  value={reviewStatus}
                  onChange={(event) =>
                    setReviewStatus(event.target.value as CropReportStatus)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 outline-none focus:border-emerald-600"
                >
                  <option value="SUBMITTED">Submitted</option>
                  <option value="UNDER_REVIEW">Under review</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </label>

              <label className="block space-y-1.5 text-sm font-medium text-slate-700">
                Expert recommendation
                <textarea
                  rows={5}
                  maxLength={5000}
                  value={recommendation}
                  onChange={(event) => setRecommendation(event.target.value)}
                  placeholder="Provide assessment, recommended treatment, prevention steps, or follow-up guidance..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-3.5 py-2.5 font-normal outline-none focus:border-emerald-600"
                />
              </label>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setSelectedReport(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isReviewing}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                >
                  {isReviewing && (
                    <Loader2 size={16} className="animate-spin" />
                  )}
                  Save review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CropReportsPage() {
  return (
    <DashboardLayout>
      <CropReportsContent />
    </DashboardLayout>
  );
}
