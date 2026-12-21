"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  AlertCircle,
  Building2,
  CheckCircle,
  Loader2,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Users,
  X,
} from "lucide-react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { getStoredUser } from "@/lib/services/auth.service";
import {
  createCooperative,
  getCooperatives,
  getMyCooperative,
  getCooperativeMemberships,
  getMyMemberships,
  requestCooperativeMembership,
  reviewCooperativeMembership,
  leaveCooperative,
  updateMyCooperative,
} from "@/lib/services/cooperatives.service";
import type {
  Cooperative,
  CooperativeMembership,
  CreateCooperativeInput,
  MembershipStatus,
} from "@/types/cooperatives";
import type { UserRole } from "@/types/auth";

const EMPTY_FORM: CreateCooperativeInput = {
  name: "",
  registrationNumber: "",
  description: "",
  region: "",
  zone: "",
  woreda: "",
  kebele: "",
  contactPhone: "",
  contactEmail: "",
};

const STATUS_STYLES: Record<MembershipStatus, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  APPROVED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  LEFT: "bg-slate-100 text-slate-600",
};

function statusLabel(status: MembershipStatus) {
  return status.charAt(0) + status.slice(1).toLowerCase();
}

export default function CooperativesPage() {
  const [cooperatives, setCooperatives] = useState<Cooperative[]>([]);
  const [memberships, setMemberships] = useState<CooperativeMembership[]>([]);
  const [managedCooperative, setManagedCooperative] = useState<Cooperative | null>(null);
  const [managedMemberships, setManagedMemberships] = useState<CooperativeMembership[]>([]);
  const [roles, setRoles] = useState<UserRole[]>([]);
  const [search, setSearch] = useState("");
  const [regionFilter, setRegionFilter] = useState("");
  const [activeTab, setActiveTab] = useState<"directory" | "memberships" | "management">("directory");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<CreateCooperativeInput>(EMPTY_FORM);
  const [membershipNotes, setMembershipNotes] = useState<Record<string, string>>({});
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isFarmer = roles.includes("FARMER");
  const isCooperative = roles.includes("COOPERATIVE");
  const canCreate = isCooperative || roles.some((role) =>
    ["REGIONAL_ADMIN", "NATIONAL_ADMIN"].includes(role),
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const directory = await getCooperatives();
      setCooperatives(directory);

      if (isFarmer) {
        const mine = await getMyMemberships();
        setMemberships(mine);
      }

      if (isCooperative) {
        try {
          const mine = await getMyCooperative();
          setManagedCooperative(mine);
          const members = await getCooperativeMemberships(mine.id);
          setManagedMemberships(members);
        } catch {
          setManagedCooperative(null);
          setManagedMemberships([]);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load cooperatives.");
    } finally {
      setLoading(false);
    }
  }, [isFarmer, isCooperative]);

  useEffect(() => {
    setRoles(getStoredUser()?.roles ?? []);
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredCooperatives = useMemo(() => {
    const term = search.trim().toLowerCase();
    return cooperatives.filter((item) => {
      const matchesSearch =
        !term ||
        item.name.toLowerCase().includes(term) ||
        item.registrationNumber.toLowerCase().includes(term) ||
        (item.description ?? "").toLowerCase().includes(term);
      const matchesRegion =
        !regionFilter || item.region.toLowerCase().includes(regionFilter.toLowerCase());
      return item.isActive && matchesSearch && matchesRegion;
    });
  }, [cooperatives, search, regionFilter]);

  const membershipByCooperative = useMemo(
    () => new Map(memberships.map((item) => [item.cooperativeId, item])),
    [memberships],
  );

  function openCreate() {
    setEditing(false);
    setForm(EMPTY_FORM);
    setError("");
    setShowForm(true);
  }

  function openEdit() {
    if (!managedCooperative) return;
    setEditing(true);
    setForm({
      name: managedCooperative.name,
      registrationNumber: managedCooperative.registrationNumber,
      description: managedCooperative.description ?? "",
      region: managedCooperative.region,
      zone: managedCooperative.zone ?? "",
      woreda: managedCooperative.woreda ?? "",
      kebele: managedCooperative.kebele ?? "",
      contactPhone: managedCooperative.contactPhone ?? "",
      contactEmail: managedCooperative.contactEmail ?? "",
    });
    setError("");
    setShowForm(true);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    const payload: CreateCooperativeInput = {
      name: form.name.trim(),
      registrationNumber: form.registrationNumber.trim(),
      region: form.region.trim(),
      ...(form.description?.trim() ? { description: form.description.trim() } : {}),
      ...(form.zone?.trim() ? { zone: form.zone.trim() } : {}),
      ...(form.woreda?.trim() ? { woreda: form.woreda.trim() } : {}),
      ...(form.kebele?.trim() ? { kebele: form.kebele.trim() } : {}),
      ...(form.contactPhone?.trim() ? { contactPhone: form.contactPhone.trim() } : {}),
      ...(form.contactEmail?.trim() ? { contactEmail: form.contactEmail.trim() } : {}),
    };

    try {
      if (editing && managedCooperative) {
        await updateMyCooperative(managedCooperative.id, payload);
        setSuccess("Cooperative information updated.");
      } else {
        await createCooperative(payload);
        setSuccess("Cooperative created successfully.");
      }
      setShowForm(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save cooperative.");
    } finally {
      setSaving(false);
    }
  }

  async function handleJoin(cooperative: Cooperative) {
    setActionId(cooperative.id);
    setError("");
    setSuccess("");
    try {
      await requestCooperativeMembership({
        cooperativeId: cooperative.id,
        notes: membershipNotes[cooperative.id]?.trim() || undefined,
      });
      setSuccess(`Membership request sent to ${cooperative.name}.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to request membership.");
    } finally {
      setActionId("");
    }
  }

  async function handleLeave(membership: CooperativeMembership) {
    if (!window.confirm("Are you sure you want to leave this cooperative?")) return;
    setActionId(membership.id);
    setError("");
    try {
      await leaveCooperative(membership.id);
      setSuccess("You have left the cooperative.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to leave cooperative.");
    } finally {
      setActionId("");
    }
  }

  async function handleReview(membership: CooperativeMembership, status: "APPROVED" | "REJECTED") {
    setActionId(membership.id);
    setError("");
    setSuccess("");
    try {
      await reviewCooperativeMembership(membership.id, {
        status,
        notes: reviewNotes[membership.id]?.trim() || undefined,
      });
      setSuccess(`Membership ${status.toLowerCase()}.`);
      if (managedCooperative) {
        setManagedMemberships(await getCooperativeMemberships(managedCooperative.id));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to review membership.");
    } finally {
      setActionId("");
    }
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="rounded-2xl bg-gradient-to-r from-emerald-800 to-green-700 p-6 text-white shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="mb-3 flex items-center gap-2 text-emerald-100">
                <Building2 size={20} />
                <span className="text-sm font-medium">AgriBridge Cooperatives</span>
              </div>
              <h1 className="text-2xl font-bold sm:text-3xl">Cooperative network</h1>
              <p className="mt-2 max-w-2xl text-sm text-emerald-50 sm:text-base">
                Discover agricultural cooperatives, connect with other farmers,
                and manage cooperative memberships.
              </p>
            </div>
            {canCreate && (
              <button onClick={managedCooperative ? openEdit : openCreate}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-50">
                <Plus size={18} />
                {managedCooperative ? "Manage cooperative" : "Create cooperative"}
              </button>
            )}
          </div>
        </section>

        {error && <div className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"><AlertCircle size={18} />{error}</div>}
        {success && <div className="flex gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"><CheckCircle size={18} />{success}</div>}

        <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-2">
          <button onClick={() => setActiveTab("directory")} className={`rounded-lg px-4 py-2 text-sm font-semibold ${activeTab === "directory" ? "bg-emerald-700 text-white" : "text-slate-600 hover:bg-slate-100"}`}>Directory</button>
          {isFarmer && <button onClick={() => setActiveTab("memberships")} className={`rounded-lg px-4 py-2 text-sm font-semibold ${activeTab === "memberships" ? "bg-emerald-700 text-white" : "text-slate-600 hover:bg-slate-100"}`}>My memberships</button>}
          {isCooperative && managedCooperative && <button onClick={() => setActiveTab("management")} className={`rounded-lg px-4 py-2 text-sm font-semibold ${activeTab === "management" ? "bg-emerald-700 text-white" : "text-slate-600 hover:bg-slate-100"}`}>Membership requests</button>}
        </div>

        {activeTab === "directory" && (
          <>
            <section className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2">
              <div className="relative">
                <Search className="absolute left-3 top-3.5 text-slate-400" size={17} />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search cooperatives..." className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500" />
              </div>
              <input value={regionFilter} onChange={(e) => setRegionFilter(e.target.value)} placeholder="Filter by region..." className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500" />
            </section>
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-slate-800">Active cooperatives</h2>
              <button onClick={() => void loadData()} disabled={loading} className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700"><RefreshCw size={15} />Refresh</button>
            </div>
            {loading ? <div className="flex min-h-40 items-center justify-center"><Loader2 className="animate-spin text-emerald-700" size={28} /></div> : filteredCooperatives.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">No cooperatives match your search.</div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {filteredCooperatives.map((item) => {
                  const membership = membershipByCooperative.get(item.id);
                  const pending = membership?.status === "PENDING";
                  const approved = membership?.status === "APPROVED";
                  return (
                    <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><Building2 size={22} /></div>
                        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">Active</span>
                      </div>
                      <h3 className="mt-4 text-lg font-bold text-slate-900">{item.name}</h3>
                      <p className="mt-1 text-xs text-slate-500">Registration: {item.registrationNumber}</p>
                      {item.description && <p className="mt-3 text-sm leading-6 text-slate-600">{item.description}</p>}
                      <div className="mt-4 flex items-center gap-2 text-sm text-slate-500"><MapPin size={15} />{[item.kebele, item.woreda, item.zone, item.region].filter(Boolean).join(", ")}</div>
                      {(item.contactPhone || item.contactEmail) && <div className="mt-2 space-y-1 text-xs text-slate-500">{item.contactPhone && <p>{item.contactPhone}</p>}{item.contactEmail && <p>{item.contactEmail}</p>}</div>}
                      {isFarmer && (
                        <div className="mt-5 border-t border-slate-100 pt-4">
                          {pending || approved ? (
                            <div className="flex items-center justify-between gap-2">
                              <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${STATUS_STYLES[membership!.status]}`}>{statusLabel(membership!.status)}</span>
                              {approved && <button onClick={() => void handleLeave(membership!)} disabled={actionId === membership!.id} className="text-xs font-semibold text-red-600 hover:underline">Leave cooperative</button>}
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <input value={membershipNotes[item.id] ?? ""} onChange={(e) => setMembershipNotes({ ...membershipNotes, [item.id]: e.target.value })} placeholder="Optional membership note" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-emerald-500" />
                              <button onClick={() => void handleJoin(item)} disabled={actionId === item.id || membership?.status === "LEFT"} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50">
                                {actionId === item.id ? <Loader2 size={15} className="animate-spin" /> : <Users size={15} />}
                                {membership?.status === "LEFT" ? "Previously left" : "Request membership"}
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}

        {activeTab === "memberships" && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="mb-4 font-semibold text-slate-800">My cooperative memberships</h2>
            {memberships.length === 0 ? <p className="py-8 text-center text-sm text-slate-500">You have not requested membership in any cooperative.</p> : (
              <div className="divide-y divide-slate-100">
                {memberships.map((item) => (
                  <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                    <div><p className="font-semibold text-slate-800">{item.cooperative?.name ?? cooperatives.find((c) => c.id === item.cooperativeId)?.name ?? "Cooperative"}</p><p className="mt-1 text-xs text-slate-500">{item.notes || "No membership note"}</p></div>
                    <div className="flex items-center gap-3"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[item.status]}`}>{statusLabel(item.status)}</span>{item.status === "APPROVED" && <button onClick={() => void handleLeave(item)} disabled={actionId === item.id} className="text-xs font-semibold text-red-600 hover:underline">Leave</button>}</div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === "management" && managedCooperative && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div><h2 className="font-semibold text-slate-800">Membership requests</h2><p className="mt-1 text-xs text-slate-500">{managedCooperative.name}</p></div>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">{managedMemberships.filter((m) => m.status === "PENDING").length} pending</span>
            </div>
            {managedMemberships.filter((m) => m.status === "PENDING").length === 0 ? <p className="py-8 text-center text-sm text-slate-500">There are no pending membership requests.</p> : (
              <div className="space-y-4">
                {managedMemberships.filter((m) => m.status === "PENDING").map((item) => (
                  <div key={item.id} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-semibold text-slate-800">Farmer ID: {item.farmerId}</p><span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">Pending</span></div>
                    {item.notes && <p className="mt-2 text-sm text-slate-600">{item.notes}</p>}
                    <input value={reviewNotes[item.id] ?? ""} onChange={(e) => setReviewNotes({ ...reviewNotes, [item.id]: e.target.value })} placeholder="Optional review note" className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500" />
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button onClick={() => void handleReview(item, "APPROVED")} disabled={actionId === item.id} className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50">Approve</button>
                      <button onClick={() => void handleReview(item, "REJECTED")} disabled={actionId === item.id} className="rounded-lg border border-red-200 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50">Reject</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/50 p-4 sm:items-center">
          <div className="my-6 w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div><h2 className="text-lg font-bold text-slate-900">{editing ? "Update cooperative" : "Create cooperative"}</h2><p className="mt-1 text-xs text-slate-500">Provide your cooperative&apos;s registration and location details.</p></div>
              <button onClick={() => setShowForm(false)} aria-label="Close form" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={20} /></button>
            </div>
            <form onSubmit={handleSave} className="grid gap-4 p-6 sm:grid-cols-2">
              <div className="sm:col-span-2"><label className="mb-1.5 block text-sm font-medium text-slate-700">Cooperative name *</label><input required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500" /></div>
              <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Registration number *</label><input required value={form.registrationNumber} onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500" /></div>
              <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Region *</label><input required value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500" /></div>
              <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Zone</label><input value={form.zone ?? ""} onChange={(e) => setForm({ ...form, zone: e.target.value })} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500" /></div>
              <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Woreda</label><input value={form.woreda ?? ""} onChange={(e) => setForm({ ...form, woreda: e.target.value })} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500" /></div>
              <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Kebele</label><input value={form.kebele ?? ""} onChange={(e) => setForm({ ...form, kebele: e.target.value })} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500" /></div>
              <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Contact phone</label><input value={form.contactPhone ?? ""} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500" /></div>
              <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Contact email</label><input type="email" value={form.contactEmail ?? ""} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500" /></div>
              <div className="sm:col-span-2"><label className="mb-1.5 block text-sm font-medium text-slate-700">Description</label><textarea rows={3} value={form.description ?? ""} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500" /></div>
              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:col-span-2 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => setShowForm(false)} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700">Cancel</button>
                <button type="submit" disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60">{saving ? <Loader2 size={17} className="animate-spin" /> : <CheckCircle size={17} />}{saving ? "Saving..." : editing ? "Save changes" : "Create cooperative"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
