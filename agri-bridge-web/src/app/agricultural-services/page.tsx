"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Loader2,
  MessageCircle,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  UserCheck,
  X,
} from "lucide-react";

import DashboardLayout from "@/components/layout/dashboard-layout";
import { getStoredUser } from "@/lib/services/auth.service";
import {
  assignExtensionRequestToSelf,
  closeExtensionRequest,
  createExtensionRequest,
  getExtensionRequests,
  getMyExtensionRequests,
  respondToExtensionRequest,
} from "@/lib/services/extension-services.service";
import type {
  CreateExtensionRequestInput,
  ExtensionRequest,
  ExtensionRequestCategory,
  ExtensionRequestStatus,
} from "@/types/extension-services";
import type { UserRole } from "@/types/auth";

const STAFF_ROLES: UserRole[] = [
  "AGRICULTURAL_EXPERT",
  "EXTENSION_WORKER",
];

const CATEGORIES: { value: ExtensionRequestCategory; label: string }[] = [
  { value: "CROP_PRODUCTION", label: "Crop production" },
  { value: "LIVESTOCK", label: "Livestock" },
  { value: "SOIL_MANAGEMENT", label: "Soil management" },
  { value: "IRRIGATION", label: "Irrigation" },
  { value: "PEST_CONTROL", label: "Pest control" },
  { value: "DISEASE_MANAGEMENT", label: "Disease management" },
  { value: "AGRICULTURAL_INPUTS", label: "Agricultural inputs" },
  { value: "OTHER", label: "Other" },
];

const STATUS_LABELS: Record<ExtensionRequestStatus, string> = {
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under review",
  ANSWERED: "Answered",
  CLOSED: "Closed",
};

const STATUS_STYLES: Record<ExtensionRequestStatus, string> = {
  SUBMITTED: "bg-blue-50 text-blue-700",
  UNDER_REVIEW: "bg-amber-50 text-amber-700",
  ANSWERED: "bg-emerald-50 text-emerald-700",
  CLOSED: "bg-slate-100 text-slate-600",
};

const INITIAL_FORM = {
  category: "CROP_PRODUCTION" as ExtensionRequestCategory,
  subject: "",
  description: "",
  region: "",
  zone: "",
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function AgriculturalServicesContent() {
  const [requests, setRequests] = useState<ExtensionRequest[]>([]);
  const [isStaff, setIsStaff] = useState(false);
  const [isFarmer, setIsFarmer] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [selectedRequest, setSelectedRequest] =
    useState<ExtensionRequest | null>(null);
  const [responseStatus, setResponseStatus] =
    useState<ExtensionRequestStatus>("ANSWERED");
  const [expertResponse, setExpertResponse] = useState("");
  const [isSavingResponse, setIsSavingResponse] = useState(false);
  const [busyRequestId, setBusyRequestId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadRequests = useCallback(async (staffView: boolean) => {
    setIsLoading(true);
    setError("");

    try {
      const data = staffView
        ? await getExtensionRequests()
        : await getMyExtensionRequests();
      setRequests(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load agricultural service requests.",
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
      void loadRequests(staffView);
    } else {
      setIsLoading(false);
      setError("Please sign in to access agricultural services.");
    }
  }, [loadRequests]);

  const filteredRequests = useMemo(() => {
    const query = search.trim().toLowerCase();

    return requests.filter((request) => {
      const matchesSearch =
        !query ||
        request.subject.toLowerCase().includes(query) ||
        request.description.toLowerCase().includes(query) ||
        (request.region ?? "").toLowerCase().includes(query) ||
        (request.zone ?? "").toLowerCase().includes(query);

      return (
        matchesSearch &&
        (statusFilter === "ALL" || request.status === statusFilter) &&
        (categoryFilter === "ALL" || request.category === categoryFilter)
      );
    });
  }, [requests, search, statusFilter, categoryFilter]);

  const counts = useMemo(
    () => ({
      total: requests.length,
      submitted: requests.filter((item) => item.status === "SUBMITTED").length,
      reviewing: requests.filter((item) => item.status === "UNDER_REVIEW")
        .length,
      answered: requests.filter((item) => item.status === "ANSWERED").length,
    }),
    [requests],
  );

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");
    setSuccess("");

    const input: CreateExtensionRequestInput = {
      category: form.category,
      subject: form.subject.trim(),
      description: form.description.trim(),
      ...(form.region.trim() ? { region: form.region.trim() } : {}),
      ...(form.zone.trim() ? { zone: form.zone.trim() } : {}),
    };

    try {
      await createExtensionRequest(input);
      setForm(INITIAL_FORM);
      setShowForm(false);
      setSuccess("Your agricultural service request was submitted.");
      await loadRequests(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to submit your request.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleAssign(request: ExtensionRequest) {
    setBusyRequestId(request.id);
    setError("");
    setSuccess("");

    try {
      await assignExtensionRequestToSelf(request.id);
      setSuccess("Request assigned to you successfully.");
      await loadRequests(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to assign this request.",
      );
    } finally {
      setBusyRequestId(null);
    }
  }

  async function handleClose(request: ExtensionRequest) {
    if (!window.confirm("Close this agricultural service request?")) return;

    setBusyRequestId(request.id);
    setError("");
    setSuccess("");

    try {
      await closeExtensionRequest(request.id);
      setSuccess("Your request has been closed.");
      await loadRequests(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to close this request.",
      );
    } finally {
      setBusyRequestId(null);
    }
  }

  function openResponse(request: ExtensionRequest) {
    setSelectedRequest(request);
    setResponseStatus(
      request.status === "SUBMITTED" ? "UNDER_REVIEW" : request.status,
    );
    setExpertResponse(request.expertResponse ?? "");
    setError("");
    setSuccess("");
  }

  async function handleResponse(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedRequest) return;

    if (
      responseStatus === "ANSWERED" &&
      expertResponse.trim().length < 10
    ) {
      setError("An expert response must contain at least 10 characters.");
      return;
    }

    setIsSavingResponse(true);
    setError("");
    setSuccess("");

    try {
      await respondToExtensionRequest(selectedRequest.id, {
        status: responseStatus,
        ...(expertResponse.trim()
          ? { expertResponse: expertResponse.trim() }
          : {}),
      });
      setSelectedRequest(null);
      setSuccess("Your response has been saved.");
      await loadRequests(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save the expert response.",
      );
    } finally {
      setIsSavingResponse(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
            <ShieldCheck size={17} />
            Agricultural support
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Agricultural Services
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isStaff
              ? "Manage farmer support requests, take ownership, and provide expert guidance."
              : "Ask agricultural experts for practical guidance on your farming challenges."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void loadRequests(isStaff)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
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
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              {showForm ? <X size={17} /> : <Plus size={17} />}
              {showForm ? "Close form" : "Request support"}
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {isFarmer && showForm && (
        <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Request agricultural support
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Explain the challenge and provide your location so the right
            agricultural professional can assist.
          </p>

          <form onSubmit={handleCreate} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-sm font-medium text-slate-700">
                Service category *
                <select
                  required
                  value={form.category}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      category: event.target.value as ExtensionRequestCategory,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-normal outline-none focus:border-emerald-600"
                >
                  {CATEGORIES.map((category) => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1.5 text-sm font-medium text-slate-700">
                Subject *
                <input
                  required
                  minLength={3}
                  maxLength={150}
                  value={form.subject}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      subject: event.target.value,
                    }))
                  }
                  placeholder="Briefly describe the issue"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-normal outline-none focus:border-emerald-600"
                />
              </label>

              <label className="space-y-1.5 text-sm font-medium text-slate-700 sm:col-span-2">
                Detailed description *
                <textarea
                  required
                  minLength={10}
                  maxLength={5000}
                  rows={5}
                  value={form.description}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Describe the problem, what you have observed, what you have tried, and the help you need..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-3.5 py-2.5 font-normal outline-none focus:border-emerald-600"
                />
              </label>

              <label className="space-y-1.5 text-sm font-medium text-slate-700">
                Region
                <input
                  value={form.region}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      region: event.target.value,
                    }))
                  }
                  placeholder="e.g. Oromia"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-normal outline-none focus:border-emerald-600"
                />
              </label>

              <label className="space-y-1.5 text-sm font-medium text-slate-700">
                Zone
                <input
                  value={form.zone}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      zone: event.target.value,
                    }))
                  }
                  placeholder="e.g. East Shewa"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-normal outline-none focus:border-emerald-600"
                />
              </label>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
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
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
              >
                {isSubmitting ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Send size={16} />
                )}
                {isSubmitting ? "Submitting..." : "Submit request"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Total requests", value: counts.total, icon: ClipboardList },
          { label: "Submitted", value: counts.submitted, icon: MessageCircle },
          { label: "Under review", value: counts.reviewing, icon: UserCheck },
          { label: "Answered", value: counts.answered, icon: CheckCircle2 },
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
              placeholder="Search subject, description, or location..."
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
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-600"
          >
            <option value="ALL">All categories</option>
            {CATEGORIES.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-sm text-slate-500">
            <Loader2 size={20} className="mr-2 animate-spin" />
            Loading service requests...
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
            <ClipboardList size={34} className="mx-auto text-slate-300" />
            <h3 className="mt-3 font-semibold text-slate-800">
              No service requests found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {requests.length === 0
                ? isStaff
                  ? "There are no farmer requests in the queue."
                  : "You have not submitted a support request yet."
                : "Try changing your search or filters."}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 xl:grid-cols-2">
            {filteredRequests.map((request) => (
              <article
                key={request.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                      {CATEGORIES.find(
                        (category) => category.value === request.category,
                      )?.label ?? request.category}
                    </span>
                    <h3 className="mt-2 text-lg font-bold text-slate-900">
                      {request.subject}
                    </h3>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[request.status]}`}
                  >
                    {STATUS_LABELS[request.status]}
                  </span>
                </div>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                  {request.description}
                </p>

                <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span>
                    {[request.region, request.zone]
                      .filter(Boolean)
                      .join(", ") || "Location not provided"}
                  </span>
                  <span>Submitted {formatDate(request.createdAt)}</span>
                </div>

                {request.expertResponse && (
                  <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 p-3">
                    <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                      Expert response
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-emerald-900">
                      {request.expertResponse}
                    </p>
                    {request.answeredAt && (
                      <p className="mt-2 text-xs text-emerald-700">
                        Responded {formatDate(request.answeredAt)}
                      </p>
                    )}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap justify-end gap-2">
                  {isStaff && request.status !== "CLOSED" && (
                    <>
                      {!request.expertId && (
                        <button
                          type="button"
                          disabled={busyRequestId === request.id}
                          onClick={() => void handleAssign(request)}
                          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                          {busyRequestId === request.id ? (
                            <Loader2 size={15} className="animate-spin" />
                          ) : (
                            <UserCheck size={15} />
                          )}
                          Assign to me
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openResponse(request)}
                        className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                      >
                        Respond
                      </button>
                    </>
                  )}

                  {isFarmer &&
                    request.status !== "CLOSED" &&
                    request.status !== "ANSWERED" && (
                      <button
                        type="button"
                        disabled={busyRequestId === request.id}
                        onClick={() => void handleClose(request)}
                        className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                      >
                        {busyRequestId === request.id
                          ? "Closing..."
                          : "Close request"}
                      </button>
                    )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {selectedRequest && isStaff && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                  Expert response
                </p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  {selectedRequest.subject}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                aria-label="Close response form"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
              {selectedRequest.description}
            </div>

            <form onSubmit={handleResponse} className="mt-5 space-y-4">
              <label className="block space-y-1.5 text-sm font-medium text-slate-700">
                Request status
                <select
                  value={responseStatus}
                  onChange={(event) =>
                    setResponseStatus(
                      event.target.value as ExtensionRequestStatus,
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 outline-none focus:border-emerald-600"
                >
                  <option value="SUBMITTED">Submitted</option>
                  <option value="UNDER_REVIEW">Under review</option>
                  <option value="ANSWERED">Answered</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </label>

              <label className="block space-y-1.5 text-sm font-medium text-slate-700">
                Expert response
                <textarea
                  rows={5}
                  maxLength={5000}
                  value={expertResponse}
                  onChange={(event) => setExpertResponse(event.target.value)}
                  placeholder="Provide practical guidance, recommended actions, or follow-up questions..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-3.5 py-2.5 font-normal outline-none focus:border-emerald-600"
                />
                <span className="text-xs font-normal text-slate-500">
                  At least 10 characters are required when marking a request as
                  answered.
                </span>
              </label>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setSelectedRequest(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingResponse}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                >
                  {isSavingResponse ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Send size={16} />
                  )}
                  Save response
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AgriculturalServicesPage() {
  return (
    <DashboardLayout>
      <AgriculturalServicesContent />
    </DashboardLayout>
  );
}
