"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle,
  Clock,
  Loader2,
  MapPin,
  Sprout,
  User,
  UserRound,
} from "lucide-react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { apiGet } from "@/lib/services/api.service";
import { getStoredUser } from "@/lib/services/auth.service";
import type { AuthUser, UserRole } from "@/types/auth";
import type { FarmerProfile } from "@/types/farmer";

const roleLabels: Record<UserRole, string> = {
  FARMER: "Farmer",
  BUYER: "Buyer",
  COOPERATIVE: "Cooperative",
  AGRICULTURAL_EXPERT: "Agricultural Expert",
  EXTENSION_WORKER: "Extension Worker",
  TRANSPORT_PROVIDER: "Transport Provider",
  REGIONAL_ADMIN: "Regional Administrator",
  NATIONAL_ADMIN: "National Administrator",
};

function formatDate(value?: string) {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not available"
    : date.toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  return (
    <div className="border-b border-slate-100 py-3 last:border-0">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-medium text-slate-800">
        {value === null || value === undefined || value === "" ? "Not provided" : value}
      </p>
    </div>
  );
}

export default function ProfilePage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [farmerProfile, setFarmerProfile] = useState<FarmerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileMessage, setProfileMessage] = useState("");
  const [error, setError] = useState("");

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError("");
    setProfileMessage("");

    const currentUser = getStoredUser();
    setUser(currentUser);

    if (!currentUser) {
      setError("Your account session could not be found. Please sign in again.");
      setLoading(false);
      return;
    }

    if (currentUser.roles?.includes("FARMER")) {
      try {
        const profile = await apiGet<FarmerProfile>("/farmers/profile");
        setFarmerProfile(profile);
      } catch (err) {
        setFarmerProfile(null);
        setProfileMessage(
          err instanceof Error
            ? err.message
            : "Farmer profile information is not currently available.",
        );
      }
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const primaryRole = user?.roles?.[0];
  const isFarmer = user?.roles?.includes("FARMER") ?? false;

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-5xl space-y-6">
        <section className="rounded-2xl bg-gradient-to-r from-emerald-900 to-teal-800 p-6 text-white shadow-sm sm:p-8">
          <div className="flex items-center gap-2 text-emerald-100">
            <UserRound size={20} />
            <span className="text-sm font-medium">Account management</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold sm:text-3xl">My Profile</h1>
          <p className="mt-2 text-sm text-emerald-50">
            View your AgriBridge account and registered profile information.
          </p>
        </section>

        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white">
            <Loader2 size={28} className="animate-spin text-emerald-700" />
            <p className="mt-3 text-sm text-slate-500">Loading your profile...</p>
          </div>
        ) : user ? (
          <>
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
                  <User size={31} />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="break-words text-xl font-bold text-slate-900">
                    {user.fullName}
                  </h2>
                  <p className="mt-1 break-words text-sm text-slate-500">
                    {user.email}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(user.roles ?? []).map((role) => (
                      <span
                        key={role}
                        className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800"
                      >
                        {roleLabels[role] ?? role}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2 self-start rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 sm:self-center">
                  <CheckCircle size={14} />
                  Signed in
                </div>
              </div>

              <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Account ID
                  </p>
                  <p className="mt-1 break-all font-mono text-xs text-slate-600">
                    {user.id}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Primary role
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {primaryRole ? roleLabels[primaryRole] : "Not assigned"}
                  </p>
                </div>
              </div>
            </section>

            {isFarmer && (
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center gap-3">
                  <div className="rounded-xl bg-lime-50 p-2.5 text-lime-800">
                    <Sprout size={21} />
                  </div>
                  <div>
                    <h2 className="font-bold text-slate-900">Farmer profile</h2>
                    <p className="text-xs text-slate-500">
                      Your registered agricultural information
                    </p>
                  </div>
                </div>

                {profileMessage && (
                  <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                    {profileMessage}
                    <p className="mt-1 text-xs text-amber-800">
                      You can create or complete your farmer profile from the dashboard.
                    </p>
                  </div>
                )}

                {farmerProfile ? (
                  <>
                    <div className="grid gap-x-8 sm:grid-cols-2">
                      <Detail label="Farm / profile name" value={farmerProfile.farmName} />
                      <Detail label="Region" value={farmerProfile.region} />
                      <Detail label="Zone" value={farmerProfile.zone} />
                      <Detail label="Woreda" value={farmerProfile.woreda} />
                      <Detail label="Kebele" value={farmerProfile.kebele} />
                      <Detail
                        label="Farm size (hectares)"
                        value={farmerProfile.farmSizeHectares}
                      />
                    </div>

                    <div className="mt-3 border-t border-slate-100 pt-4">
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                        Registered crops
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {farmerProfile.crops?.length ? (
                          farmerProfile.crops.map((crop) => (
                            <span
                              key={crop}
                              className="rounded-full bg-lime-50 px-3 py-1.5 text-xs font-medium text-lime-900"
                            >
                              {crop}
                            </span>
                          ))
                        ) : (
                          <span className="text-sm text-slate-500">
                            No crops registered.
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={14} />
                        Created: {formatDate(farmerProfile.createdAt)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock size={14} />
                        Updated: {formatDate(farmerProfile.updatedAt)}
                      </span>
                    </div>
                  </>
                ) : !profileMessage ? (
                  <p className="text-sm text-slate-500">
                    No farmer profile details are available yet.
                  </p>
                ) : null}

                <Link
                  href="/farms"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                  <Sprout size={16} />
                  Manage my farms
                </Link>
              </section>
            )}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-bold text-slate-900">Account shortcuts</h2>
              <p className="mt-1 text-sm text-slate-500">
                Quickly access common account features.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Link
                  href="/notifications"
                  className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-emerald-300 hover:bg-emerald-50"
                >
                  <div className="rounded-lg bg-emerald-50 p-2 text-emerald-800">
                    <CalendarDays size={19} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">Notifications</p>
                    <p className="text-xs text-slate-500">View account updates</p>
                  </div>
                </Link>
                {isFarmer && (
                  <Link
                    href="/crop-reports"
                    className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-emerald-300 hover:bg-emerald-50"
                  >
                    <div className="rounded-lg bg-emerald-50 p-2 text-emerald-800">
                      <MapPin size={19} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">Crop reports</p>
                      <p className="text-xs text-slate-500">Review your submissions</p>
                    </div>
                  </Link>
                )}
              </div>
            </section>

            <p className="text-xs text-slate-400">
              Profile editing and password management are not shown here because
              corresponding update endpoints have not yet been verified.
            </p>
          </>
        ) : null}
      </div>
    </DashboardLayout>
  );
}
