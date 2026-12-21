"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  AlertCircle,
  Archive,
  Bell,
  Calendar,
  CheckCircle,
  Clock,
  Edit,
  Filter,
  Loader2,
  MapPin,
  Megaphone,
  Plus,
  RefreshCw,
  Send,
  X,
} from "lucide-react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { getStoredUser } from "@/lib/services/auth.service";
import {
  archiveAnnouncement,
  createAnnouncement,
  getAnnouncements,
  getMyAnnouncements,
  publishAnnouncement,
  updateAnnouncement,
} from "@/lib/services/community.service";
import type {
  AnnouncementPriority,
  AnnouncementStatus,
  AnnouncementType,
  CommunityAnnouncement,
  CreateAnnouncementInput,
} from "@/types/community";
import type { UserRole } from "@/types/auth";

const CREATOR_ROLES: UserRole[] = [
  "REGIONAL_ADMIN",
  "NATIONAL_ADMIN",
  "AGRICULTURAL_EXPERT",
  "EXTENSION_WORKER",
  "COOPERATIVE",
];

const TYPES: { value: AnnouncementType; label: string }[] = [
  { value: "GENERAL", label: "General" },
  { value: "DISEASE_OUTBREAK", label: "Disease outbreak" },
  { value: "WEATHER_ADVISORY", label: "Weather advisory" },
  { value: "FARMING_ADVISORY", label: "Farming advisory" },
  { value: "COMMUNITY_UPDATE", label: "Community update" },
];

const PRIORITIES: { value: AnnouncementPriority; label: string }[] = [
  { value: "LOW", label: "Low" },
  { value: "NORMAL", label: "Normal" },
  { value: "HIGH", label: "High" },
  { value: "CRITICAL", label: "Critical" },
];

const EMPTY_FORM: CreateAnnouncementInput = {
  title: "",
  content: "",
  type: "GENERAL",
  priority: "NORMAL",
  region: "",
  zone: "",
  expiresAt: "",
};

function formatDate(value: string | null) {
  if (!value) return "Not specified";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not specified"
    : date.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
}

function priorityClasses(priority: AnnouncementPriority) {
  switch (priority) {
    case "CRITICAL":
      return "bg-red-100 text-red-700";
    case "HIGH":
      return "bg-orange-100 text-orange-700";
    case "LOW":
      return "bg-slate-100 text-slate-600";
    default:
      return "bg-blue-100 text-blue-700";
  }
}

function statusClasses(status: AnnouncementStatus) {
  switch (status) {
    case "PUBLISHED":
      return "bg-green-100 text-green-700";
    case "ARCHIVED":
      return "bg-slate-100 text-slate-600";
    default:
      return "bg-amber-100 text-amber-700";
  }
}

function typeLabel(type: AnnouncementType) {
  return TYPES.find((item) => item.value === type)?.label ?? type;
}

export default function CommunityPage() {
  const [announcements, setAnnouncements] = useState<CommunityAnnouncement[]>([]);
  const [myAnnouncements, setMyAnnouncements] = useState<CommunityAnnouncement[]>([]);
  const [userRoles, setUserRoles] = useState<UserRole[]>([]);
  const [region, setRegion] = useState("");
  const [zone, setZone] = useState("");
  const [activeTab, setActiveTab] = useState<"feed" | "mine">("feed");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CreateAnnouncementInput>(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const canCreate = userRoles.some((role) => CREATOR_ROLES.includes(role));

  const loadAnnouncements = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const feed = await getAnnouncements({
        region: region.trim() || undefined,
        zone: zone.trim() || undefined,
      });
      setAnnouncements(feed);

      if (canCreate) {
        const mine = await getMyAnnouncements();
        setMyAnnouncements(mine);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load community announcements.",
      );
    } finally {
      setLoading(false);
    }
  }, [region, zone, canCreate]);

  useEffect(() => {
    const user = getStoredUser();
    setUserRoles(user?.roles ?? []);
  }, []);

  useEffect(() => {
    void loadAnnouncements();
  }, [loadAnnouncements]);

  const visibleAnnouncements = useMemo(() => {
    if (activeTab === "mine") return myAnnouncements;
    return announcements;
  }, [activeTab, announcements, myAnnouncements]);

  function openCreateForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function openEditForm(item: CommunityAnnouncement) {
    setEditingId(item.id);
    setForm({
      title: item.title,
      content: item.content,
      type: item.type,
      priority: item.priority,
      region: item.region ?? "",
      zone: item.zone ?? "",
      expiresAt: item.expiresAt ? item.expiresAt.slice(0, 10) : "",
    });
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    const payload: CreateAnnouncementInput = {
      title: form.title.trim(),
      content: form.content.trim(),
      type: form.type,
      priority: form.priority,
      ...(form.region?.trim() ? { region: form.region.trim() } : {}),
      ...(form.zone?.trim() ? { zone: form.zone.trim() } : {}),
      ...(form.expiresAt
        ? { expiresAt: new Date(`${form.expiresAt}T23:59:59`).toISOString() }
        : {}),
    };

    try {
      if (editingId) {
        await updateAnnouncement(editingId, payload);
        setSuccess("Draft announcement updated.");
      } else {
        await createAnnouncement(payload);
        setSuccess("Announcement created as a draft.");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      await loadAnnouncements();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save announcement.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handlePublish(item: CommunityAnnouncement) {
    if (!window.confirm(`Publish "${item.title}"? This will notify the targeted farmers.`)) {
      return;
    }

    setActionId(item.id);
    setError("");
    setSuccess("");

    try {
      await publishAnnouncement(item.id);
      setSuccess("Announcement published successfully.");
      await loadAnnouncements();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to publish announcement.");
    } finally {
      setActionId(null);
    }
  }

  async function handleArchive(item: CommunityAnnouncement) {
    if (!window.confirm(`Archive "${item.title}"?`)) return;

    setActionId(item.id);
    setError("");
    setSuccess("");

    try {
      await archiveAnnouncement(item.id);
      setSuccess("Announcement archived.");
      await loadAnnouncements();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to archive announcement.");
    } finally {
      setActionId(null);
    }
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="rounded-2xl bg-gradient-to-r from-emerald-800 to-green-700 p-6 text-white shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="mb-3 flex items-center gap-2 text-emerald-100">
                <Megaphone size={20} />
                <span className="text-sm font-medium">AgriBridge Community</span>
              </div>
              <h1 className="text-2xl font-bold sm:text-3xl">
                Community announcements
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-emerald-50 sm:text-base">
                Stay informed about farming advisories, weather alerts, disease
                outbreaks, and updates from your agricultural community.
              </p>
            </div>

            {canCreate && (
              <button
                onClick={openCreateForm}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50"
              >
                <Plus size={18} />
                Create announcement
              </button>
            )}
          </div>
        </section>

        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle className="mt-0.5 shrink-0" size={18} />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle className="mt-0.5 shrink-0" size={18} />
            <p>{success}</p>
          </div>
        )}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Filter size={18} className="text-emerald-700" />
            <h2 className="font-semibold text-slate-800">Filter announcements</h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto]">
            <input
              value={region}
              onChange={(event) => setRegion(event.target.value)}
              placeholder="Filter by region"
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
            <input
              value={zone}
              onChange={(event) => setZone(event.target.value)}
              placeholder="Filter by zone"
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
            <button
              onClick={() => void loadAnnouncements()}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
            >
              {loading ? <Loader2 size={17} className="animate-spin" /> : <RefreshCw size={17} />}
              Apply filters
            </button>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              onClick={() => setActiveTab("feed")}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                activeTab === "feed"
                  ? "bg-emerald-700 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Community feed
            </button>
            {canCreate && (
              <button
                onClick={() => setActiveTab("mine")}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  activeTab === "mine"
                    ? "bg-emerald-700 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                My announcements
              </button>
            )}
          </div>

          <span className="text-sm text-slate-500">
            {visibleAnnouncements.length} announcement
            {visibleAnnouncements.length === 1 ? "" : "s"}
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-48 items-center justify-center rounded-2xl border border-slate-200 bg-white">
            <Loader2 className="animate-spin text-emerald-700" size={30} />
          </div>
        ) : visibleAnnouncements.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <Bell size={25} />
            </div>
            <h3 className="font-semibold text-slate-800">
              No announcements found
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              {activeTab === "mine"
                ? "You have not created any announcements yet."
                : "There are no published announcements matching these filters."}
            </p>
            {canCreate && activeTab === "mine" && (
              <button
                onClick={openCreateForm}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                <Plus size={17} />
                Create announcement
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-4">
            {visibleAnnouncements.map((item) => {
              const isDraft = item.status === "DRAFT";
              const isPublished = item.status === "PUBLISHED";
              const isWorking = actionId === item.id;

              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                          {typeLabel(item.type)}
                        </span>
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${priorityClasses(item.priority)}`}>
                          {item.priority} priority
                        </span>
                        {activeTab === "mine" && (
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClasses(item.status)}`}>
                            {item.status.replace("_", " ")}
                          </span>
                        )}
                      </div>

                      <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                        {item.title}
                      </h2>
                      <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                        {item.content}
                      </p>

                      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar size={14} />
                          Created {formatDate(item.createdAt)}
                        </span>
                        {item.publishedAt && (
                          <span className="inline-flex items-center gap-1.5">
                            <Clock size={14} />
                            Published {formatDate(item.publishedAt)}
                          </span>
                        )}
                        {(item.region || item.zone) && (
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin size={14} />
                            {[item.zone, item.region].filter(Boolean).join(", ")}
                          </span>
                        )}
                        {item.expiresAt && (
                          <span className="inline-flex items-center gap-1.5">
                            <Clock size={14} />
                            Expires {formatDate(item.expiresAt)}
                          </span>
                        )}
                      </div>
                    </div>

                    {activeTab === "mine" && (
                      <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">
                        {isDraft && (
                          <>
                            <button
                              onClick={() => openEditForm(item)}
                              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <Edit size={14} />
                              Edit
                            </button>
                            <button
                              onClick={() => void handlePublish(item)}
                              disabled={isWorking}
                              className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                            >
                              {isWorking ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                              Publish
                            </button>
                          </>
                        )}
                        {isPublished && (
                          <button
                            onClick={() => void handleArchive(item)}
                            disabled={isWorking}
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                          >
                            {isWorking ? <Loader2 size={14} className="animate-spin" /> : <Archive size={14} />}
                            Archive
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/50 p-4 sm:items-center">
          <div className="my-6 w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingId ? "Edit announcement" : "Create announcement"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  New announcements are saved as drafts until published.
                </p>
              </div>
              <button
                onClick={() => setShowForm(false)}
                aria-label="Close form"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Announcement title *
                </label>
                <input
                  required
                  minLength={3}
                  maxLength={180}
                  value={form.title}
                  onChange={(event) => setForm({ ...form, title: event.target.value })}
                  placeholder="Enter a clear announcement title"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Announcement type *
                  </label>
                  <select
                    value={form.type}
                    onChange={(event) => setForm({ ...form, type: event.target.value as AnnouncementType })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  >
                    {TYPES.map((item) => (
                      <option key={item.value} value={item.value}>{item.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Priority
                  </label>
                  <select
                    value={form.priority ?? "NORMAL"}
                    onChange={(event) => setForm({ ...form, priority: event.target.value as AnnouncementPriority })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  >
                    {PRIORITIES.map((item) => (
                      <option key={item.value} value={item.value}>{item.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Announcement content *
                </label>
                <textarea
                  required
                  minLength={5}
                  maxLength={10000}
                  rows={6}
                  value={form.content}
                  onChange={(event) => setForm({ ...form, content: event.target.value })}
                  placeholder="Write the full announcement..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Region (optional)
                  </label>
                  <input
                    value={form.region ?? ""}
                    onChange={(event) => setForm({ ...form, region: event.target.value })}
                    placeholder="e.g. Oromia"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Zone (optional)
                  </label>
                  <input
                    value={form.zone ?? ""}
                    onChange={(event) => setForm({ ...form, zone: event.target.value })}
                    placeholder="e.g. East Shewa"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Expiration date (optional)
                </label>
                <input
                  type="date"
                  min={new Date().toISOString().slice(0, 10)}
                  value={form.expiresAt ?? ""}
                  onChange={(event) => setForm({ ...form, expiresAt: event.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 sm:max-w-xs"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                >
                  {saving ? <Loader2 size={17} className="animate-spin" /> : <CheckCircle size={17} />}
                  {saving ? "Saving..." : editingId ? "Save changes" : "Save draft"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
