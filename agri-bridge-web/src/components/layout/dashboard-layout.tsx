"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  Bell,
  BrainCircuit,
  CloudSun,
  Handshake,
  Home,
  Leaf,
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  Sprout,
  Tractor,
  TrendingUp,
  Truck,
  Users,
  X,
  UserRound,
} from "lucide-react";

import AuthGuard from "@/components/auth-guard";
import { getStoredUser, logout } from "@/lib/services/auth.service";
import type { UserRole } from "@/types/auth";

type NavigationItem = {
  label: string;
  href: string;
  icon: typeof Home;
  roles?: UserRole[];
};

const allRoles: UserRole[] = [
  "FARMER",
  "BUYER",
  "COOPERATIVE",
  "AGRICULTURAL_EXPERT",
  "EXTENSION_WORKER",
  "TRANSPORT_PROVIDER",
  "REGIONAL_ADMIN",
  "NATIONAL_ADMIN",
];

const staffRoles: UserRole[] = [
  "AGRICULTURAL_EXPERT",
  "EXTENSION_WORKER",
  "REGIONAL_ADMIN",
  "NATIONAL_ADMIN",
];

const adminRoles: UserRole[] = [
  "REGIONAL_ADMIN",
  "NATIONAL_ADMIN",
];

const navigation: NavigationItem[] = [
  { label: "Overview", href: "/", icon: Home },
  {
    label: "My Farms",
    href: "/farms",
    icon: Sprout,
    roles: ["FARMER"],
  },
  {
    label: "Marketplace",
    href: "/marketplace",
    icon: ShoppingBag,
    roles: allRoles,
  },
  {
    label: "Market Prices",
    href: "/market-prices",
    icon: TrendingUp,
    roles: allRoles,
  },
  {
    label: "Crop Reports",
    href: "/crop-reports",
    icon: Activity,
    roles: ["FARMER", ...staffRoles],
  },
  {
    label: "Agricultural Services",
    href: "/agricultural-services",
    icon: Tractor,
    roles: ["FARMER", ...staffRoles],
  },
  {
    label: "Agricultural Inputs",
    href: "/agricultural-inputs",
    icon: Package,
    roles: ["FARMER", "COOPERATIVE"],
  },
  {
    label: "Community",
    href: "/community",
    icon: Users,
    roles: allRoles,
  },
  {
    label: "Cooperatives",
    href: "/cooperatives",
    icon: Handshake,
    roles: ["FARMER", "COOPERATIVE", ...adminRoles],
  },
  {
    label: "Transport",
    href: "/transport",
    icon: Truck,
    roles: ["FARMER", "COOPERATIVE", "TRANSPORT_PROVIDER"],
  },
  {
    label: "Weather",
    href: "/weather",
    icon: CloudSun,
    roles: allRoles,
  },
  {
    label: "Crop Recommendations",
    href: "/crop-recommendations",
    icon: Sprout,
    roles: ["FARMER"],
  },
  {
    label: "AI Assistant",
    href: "/ai-assistant",
    icon: BrainCircuit,
    roles: ["FARMER"],
  },
  {
    label: "Analytics",
    href: "/analytics",
    icon: BarChart3,
    roles: ["NATIONAL_ADMIN"],
  },
];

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

type DashboardLayoutProps = {
  children: React.ReactNode;
  title?: string;
};

export default function DashboardLayout({
  children,
  title,
}: DashboardLayoutProps) {
  const pathname = usePathname();

  const [menuOpen, setMenuOpen] = useState(false);
  const [userName, setUserName] = useState("User");
  const [userRoles, setUserRoles] = useState<UserRole[]>([]);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const user = getStoredUser();

    if (user?.fullName) {
      setUserName(user.fullName);
    }

    if (user?.roles?.length) {
      setUserRoles(user.roles);
    }
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    await logout();
  }

  const primaryRole = userRoles[0];
  const accountLabel = primaryRole
    ? roleLabels[primaryRole]
    : "AgriBridge account";

  const visibleNavigation = navigation.filter(
    (item) =>
      !item.roles ||
      item.roles.some((role) => userRoles.includes(role)),
  );

  const initials = userName
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  function isActive(href: string) {
    return href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#f5f7f2] text-slate-800">
        {menuOpen && (
          <button
            aria-label="Close navigation"
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
            onClick={() => setMenuOpen(false)}
          />
        )}

        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#173f2b] text-white transition-transform lg:translate-x-0 ${
            menuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
            <Link href="/" className="flex items-center gap-3">
              <div className="rounded-xl bg-white/10 p-2">
                <Leaf size={25} />
              </div>
              <div>
                <p className="text-xl font-bold tracking-tight">
                  AgriBridge
                </p>
                <p className="text-xs text-green-200">Ethiopia</p>
              </div>
            </Link>

            <button
              aria-label="Close menu"
              className="lg:hidden"
              onClick={() => setMenuOpen(false)}
            >
              <X size={22} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-6">
            <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-widest text-green-200/70">
              Main menu
            </p>

            <nav className="space-y-1">
              {visibleNavigation.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${
                      active
                        ? "bg-[#d8edb5] font-semibold text-[#173f2b]"
                        : "text-green-50/85 hover:bg-white/10"
                    }`}
                  >
                    <Icon size={19} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-7 border-t border-white/10 pt-5">
              <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-widest text-green-200/70">
                Your account
              </p>

              <Link
                href="/notifications"
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
                  isActive("/notifications")
                    ? "bg-[#d8edb5] font-semibold text-[#173f2b]"
                    : "text-green-50/85 hover:bg-white/10"
                }`}
              >
                <Bell size={19} />
                Notifications
              </Link>

              <Link
                href="/profile"
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
                  isActive("/profile")
                    ? "bg-[#d8edb5] font-semibold text-[#173f2b]"
                    : "text-green-50/85 hover:bg-white/10"
                }`}
              >
                <UserRound size={19} />
                My Profile
              </Link>
            </div>
          </div>

          <div className="p-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="mb-2 flex items-center gap-2 text-green-200">
                <CloudSun size={20} />
                <span className="text-sm font-semibold">
                  Farming insights
                </span>
              </div>
              <p className="text-xs leading-5 text-green-50/75">
                Stay informed about market conditions and agricultural
                updates in your area.
              </p>
            </div>

            <p className="mt-5 text-center text-xs text-green-200/50">
              AgriBridge Ethiopia © 2026
            </p>
          </div>
        </aside>

        <main className="min-h-screen lg:ml-64">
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
                <p className="text-sm text-slate-500">
                  {accountLabel} workspace
                </p>
                <h1 className="text-lg font-bold text-slate-900">
                  {title}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-5">
              <Link
                href="/notifications"
                aria-label="View notifications"
                className="relative rounded-full p-2 text-slate-500 transition hover:bg-slate-100"
              >
                <Bell size={21} />
              </Link>

              <Link
                href="/profile"
                className="flex items-center gap-2 border-l border-slate-200 pl-3 sm:pl-5"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e4efda] font-bold text-[#285c36]">
                  {initials}
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-semibold">{userName}</p>
                  <p className="text-xs text-slate-500">
                    {accountLabel} account
                  </p>
                </div>
              </Link>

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

          <div className="mx-auto max-w-7xl p-4 sm:p-8">
            {children}
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
