
"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  Bell,
  ChevronDown,
  CloudSun,
  Home,
  Leaf,
  LogOut,
  Menu,
  MessageSquare,
  Search,
  ShoppingBag,
  Sprout,
  Tractor,
  TrendingUp,
  Users,
  X,
} from "lucide-react";

import AuthGuard from "@/components/auth-guard";
import { apiRequest } from "@/lib/api-client";

const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

type FarmerProfile = {
  id: string;
  farmName: string | null;
  region: string | null;
  zone: string | null;
  woreda: string | null;
  kebele: string | null;
  farmSizeHectares: string | null;
  crops: string[];
};

type Farm = {
  id: string;
  name: string;
  region: string | null;
  zone: string | null;
  woreda: string | null;
  kebele: string | null;
  sizeHectares: string;
  crops: string[];
};

type SessionUser = {
  fullName?: string;
  email?: string;
};

const navigation = [
  { label: "Overview", icon: Home, active: true },
  { label: "My Farms", icon: Sprout },
  { label: "Marketplace", icon: ShoppingBag },
  { label: "Market Prices", icon: TrendingUp },
  { label: "Crop Reports", icon: Activity },
  { label: "Agricultural Services", icon: Tractor },
  { label: "Community", icon: Users },
];

const marketPrices = [
  {
    crop: "Teff",
    market: "Addis Ababa",
    price: "ETB 9,500",
    change: "+3.2%",
  },
  {
    crop: "Maize",
    market: "Bishoftu",
    price: "ETB 4,200",
    change: "+1.8%",
  },
  {
    crop: "Wheat",
    market: "Adama",
    price: "ETB 5,800",
    change: "-0.6%",
  },
];

function formatArea(value: string | null | undefined): string {
  const area = Number(value);

  return Number.isFinite(area) ? `${area.toFixed(2)} hectares` : "Not provided";
}

function buildLocation(
  kebele?: string | null,
  woreda?: string | null,
  zone?: string | null,
  region?: string | null,
): string {
  const parts = [kebele, woreda, zone, region].filter(
    (part): part is string => Boolean(part?.trim()),
  );

  return parts.length ? `${parts.join(", ")}, Ethiopia` : "Location not provided";
}

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [profile, setProfile] = useState<FarmerProfile | null>(null);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [farmerName, setFarmerName] = useState("Farmer");

  const [loadingFarmerData, setLoadingFarmerData] = useState(true);
  const [farmerDataError, setFarmerDataError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadFarmerData() {
      try {
        const storedUser = sessionStorage.getItem("user");

        if (storedUser) {
          const user: SessionUser = JSON.parse(storedUser);

          if (active && user.fullName) {
            setFarmerName(user.fullName);
          }
        }

        const [profileResponse, farmsResponse] = await Promise.all([
          apiRequest("/farmers/profile"),
          apiRequest("/farmers/profile/farms"),
        ]);

        let profileData: FarmerProfile | null = null;
        let farmsData: Farm[] = [];

        if (profileResponse.ok) {
          profileData = await profileResponse.json();
        } else if (profileResponse.status !== 404) {
          throw new Error("Unable to load your farmer profile.");
        }

        if (farmsResponse.ok) {
          farmsData = await farmsResponse.json();
        } else if (farmsResponse.status !== 404) {
          throw new Error("Unable to load your registered farms.");
        }

        if (active) {
          setProfile(profileData);
          setFarms(Array.isArray(farmsData) ? farmsData : []);
        }
      } catch (error) {
        if (active) {
          setFarmerDataError(
            error instanceof Error
              ? error.message
              : "Unable to load farmer information.",
          );
        }
      } finally {
        if (active) {
          setLoadingFarmerData(false);
        }
      }
    }

    loadFarmerData();

    return () => {
      active = false;
    };
  }, []);

  // Calculate farm statistics.
  const totalFarmArea = farms.length
    ? farms.reduce(
        (total, farm) => total + (Number(farm.sizeHectares) || 0),
        0,
      )
    : Number(profile?.farmSizeHectares ?? 0);

  // Farmer location.
  const farmerLocation = buildLocation(
    profile?.kebele || farms[0]?.kebele,
    profile?.woreda || farms[0]?.woreda,
    profile?.zone || farms[0]?.zone,
    profile?.region || farms[0]?.region,
  );

  // Main farm information.
  const mainFarm = farms[0];

  const mainFarmName =
    mainFarm?.name || profile?.farmName || "No farm registered";

  const mainFarmLocation = mainFarm
    ? buildLocation(
        mainFarm.kebele,
        mainFarm.woreda,
        mainFarm.zone,
        mainFarm.region,
      )
    : farmerLocation;

  const mainFarmSize = mainFarm
    ? formatArea(mainFarm.sizeHectares)
    : formatArea(profile?.farmSizeHectares);

  const mainFarmCrops =
    (mainFarm?.crops?.length ? mainFarm.crops : profile?.crops ?? []).join(
      ", ",
    ) || "No crops listed";

  const farmStatus = farms.length
    ? "Registered"
    : profile
      ? "Profile only"
      : "Not registered";

  // Logout.
  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    const refreshToken = sessionStorage.getItem("refreshToken");

    try {
      if (API_URL && refreshToken) {
        await fetch(`${API_URL.replace(/\/+$/, "")}/auth/logout`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ refreshToken }),
        });
      }
    } catch {
      // Continue with local logout if the API is unavailable.
    } finally {
      sessionStorage.removeItem("accessToken");
      sessionStorage.removeItem("refreshToken");
      sessionStorage.removeItem("user");

      window.location.replace("/login");
    }
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#f5f7f2] text-slate-800">
        {/* Mobile navigation overlay */}
        {menuOpen && (
          <button
            aria-label="Close navigation"
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
            onClick={() => setMenuOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#173f2b] text-white transition-transform lg:translate-x-0 ${
            menuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-white/10 p-2">
                <Leaf size={25} />
              </div>

              <div>
                <p className="text-xl font-bold tracking-tight">
                  AgriBridge
                </p>
                <p className="text-xs text-green-200">Ethiopia</p>
              </div>
            </div>

            <button
              aria-label="Close menu"
              className="lg:hidden"
              onClick={() => setMenuOpen(false)}
            >
              <X size={22} />
            </button>
          </div>

          <div className="px-4 py-6">
            <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-widest text-green-200/70">
              Main menu
            </p>

            <nav className="space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.label}
                    onClick={() => setMenuOpen(false)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${
                      item.active
                        ? "bg-[#d8edb5] font-semibold text-[#173f2b]"
                        : "text-green-50/85 hover:bg-white/10"
                    }`}
                  >
                    <Icon size={19} />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-auto p-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="mb-2 flex items-center gap-2 text-green-200">
                <CloudSun size={20} />
                <span className="text-sm font-semibold">
                  Farming insights
                </span>
              </div>

              <p className="text-xs leading-5 text-green-50/75">
                Stay informed about market conditions and agricultural updates
                in your area.
              </p>
            </div>

            <p className="mt-5 text-center text-xs text-green-200/50">
              AgriBridge Ethiopia © 2026
            </p>
          </div>
        </aside>

        {/* Main content */}
        <main className="min-h-screen lg:ml-64">
          {/* Header */}
          <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-8">
            <div className="flex items-center gap-3">
              <button
                aria-label="Open navigation"
                className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
                onClick={() => setMenuOpen(true)}
              >
                <Menu size={23} />
              </button>

              <div>
                <p className="text-sm text-slate-500">Farmer workspace</p>
                <h1 className="text-lg font-bold text-slate-900">
                  Dashboard
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-5">
              <button
                aria-label="Search"
                className="hidden rounded-full p-2 text-slate-500 hover:bg-slate-100 sm:block"
              >
                <Search size={20} />
              </button>

              <button
                aria-label="Notifications"
                className="relative rounded-full p-2 text-slate-500 hover:bg-slate-100"
              >
                <Bell size={21} />
                <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-orange-500" />
              </button>

              <div className="flex items-center gap-2 border-l border-slate-200 pl-3 sm:pl-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e4efda] font-bold text-[#285c36]">
                  {farmerName
                    .split(" ")
                    .filter(Boolean)
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>

                <div className="hidden sm:block">
                  <p className="text-sm font-semibold">{farmerName}</p>
                  <p className="text-xs text-slate-500">Farmer account</p>
                </div>

                <ChevronDown
                  size={16}
                  className="hidden text-slate-400 sm:block"
                />
              </div>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogOut size={17} />
                <span className="hidden sm:inline">
                  {loggingOut ? "Signing out..." : "Logout"}
                </span>
              </button>
            </div>
          </header>

          <div className="mx-auto max-w-7xl space-y-7 p-4 sm:p-8">
            {/* Welcome section */}
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-medium text-[#54804c]">
                  WELCOME TO AGRIBRIDGE
                </p>

                <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Good day, {farmerName} <span>🌱</span>
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Here is an overview of your agricultural activities.
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm">
                <CloudSun size={19} className="text-amber-500" />
                <span>{farmerLocation}</span>
                <span className="font-semibold text-slate-800">Today</span>
              </div>
            </section>

            {/* Summary cards */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <SummaryCard
                title="Registered Farms"
                value={
                  loadingFarmerData ? "..." : String(farms.length)
                }
                note="Your registered farms"
                icon={Sprout}
                color="green"
              />

              <SummaryCard
                title="Total Farm Area"
                value={
                  loadingFarmerData
                    ? "..."
                    : `${totalFarmArea.toFixed(2)} ha`
                }
                note="Total registered land"
                icon={Tractor}
                color="blue"
              />

              <SummaryCard
                title="Marketplace"
                value="Explore"
                note="Agricultural products"
                icon={ShoppingBag}
                color="orange"
              />

              <SummaryCard
                title="Community"
                value="Updates"
                note="Local announcements"
                icon={MessageSquare}
                color="purple"
              />
            </section>

            {/* Farm and updates */}
            <section className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900">My farm</h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Your registered agricultural land
                    </p>
                  </div>

                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                    {loadingFarmerData ? "Loading" : farmStatus}
                  </span>
                </div>

                {loadingFarmerData ? (
                  <p className="mt-5 rounded-xl bg-[#f0f5e9] p-5 text-sm text-slate-600">
                    Loading your farm information...
                  </p>
                ) : farmerDataError ? (
                  <p className="mt-5 rounded-xl bg-red-50 p-5 text-sm text-red-700">
                    {farmerDataError}
                  </p>
                ) : !profile && farms.length === 0 ? (
                  <p className="mt-5 rounded-xl bg-[#f0f5e9] p-5 text-sm text-slate-600">
                    No farmer profile or registered farms found. Complete
                    your farmer profile to get started.
                  </p>
                ) : (
                  <div className="mt-5 rounded-xl bg-[#f0f5e9] p-5">
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-white p-3 text-[#387044]">
                        <Sprout size={25} />
                      </div>

                      <div>
                        <h4 className="font-bold text-slate-900">
                          {mainFarmName}
                        </h4>
                        <p className="text-sm text-slate-500">
                          {mainFarmLocation}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-4 border-t border-green-900/10 pt-4">
                      <div>
                        <p className="text-xs text-slate-500">Farm size</p>
                        <p className="mt-1 text-lg font-bold text-slate-900">
                          {mainFarmSize}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500">Main crops</p>
                        <p className="mt-1 text-lg font-bold text-slate-900">
                          {mainFarmCrops}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Farm updates */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex items-center gap-2">
                  <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
                    <CloudSun size={20} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900">
                      Farm updates
                    </h3>
                    <p className="text-xs text-slate-500">Your local area</p>
                  </div>
                </div>

                <div className="mt-5 space-y-4">
                  <UpdateItem
                    title="Weather information"
                    description="Weather data will appear here when connected."
                  />

                  <UpdateItem
                    title="Crop health"
                    description="Submit crop reports to track field issues."
                  />

                  <UpdateItem
                    title="Community announcements"
                    description="Stay informed about local farming advisories."
                  />
                </div>
              </div>
            </section>

            {/* Market prices */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-bold text-slate-900">Market prices</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Example crop prices — not live market data
                  </p>
                </div>

                <span className="text-xs font-medium text-[#54804c]">
                  Illustrative values
                </span>
              </div>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[480px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                      <th className="pb-3 font-semibold">Crop</th>
                      <th className="pb-3 font-semibold">Market</th>
                      <th className="pb-3 font-semibold">Price</th>
                      <th className="pb-3 font-semibold">Change</th>
                    </tr>
                  </thead>

                  <tbody>
                    {marketPrices.map((item) => (
                      <tr
                        key={item.crop}
                        className="border-b border-slate-50 last:border-0"
                      >
                        <td className="py-4 font-semibold text-slate-800">
                          {item.crop}
                        </td>

                        <td className="py-4 text-slate-500">
                          {item.market}
                        </td>

                        <td className="py-4 font-semibold text-slate-800">
                          {item.price}
                        </td>

                        <td
                          className={`py-4 font-semibold ${
                            item.change.startsWith("+")
                              ? "text-green-600"
                              : "text-red-500"
                          }`}
                        >
                          {item.change}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Footer */}
            <footer className="pb-4 text-center text-xs text-slate-400">
              AgriBridge Ethiopia · Connecting farmers, markets, and
              agricultural services
            </footer>
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}

function SummaryCard({
  title,
  value,
  note,
  icon: Icon,
  color,
}: {
  title: string;
  value: string;
  note: string;
  icon: typeof Sprout;
  color: "green" | "blue" | "orange" | "purple";
}) {
  const colors = {
    green: "bg-green-50 text-green-700",
    blue: "bg-blue-50 text-blue-700",
    orange: "bg-orange-50 text-orange-700",
    purple: "bg-purple-50 text-purple-700",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>

        <div className={`rounded-xl p-2.5 ${colors[color]}`}>
          <Icon size={21} />
        </div>
      </div>

      <p className="mt-4 text-2xl font-bold text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{note}</p>
    </div>
  );
}

function UpdateItem({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0">
      <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#76a65b]" />

      <div>
        <p className="text-sm font-semibold text-slate-800">{title}</p>
        <p className="mt-1 text-xs leading-5 text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}
