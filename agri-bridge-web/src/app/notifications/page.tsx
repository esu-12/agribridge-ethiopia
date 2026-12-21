"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import {
  AlertCircle,
  Bell,
  Check,
  CheckCheck,
  Clock,
  Loader2,
  RefreshCw,
  Trash2,
  Wifi,
  WifiOff,
} from "lucide-react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { API_BASE_URL } from "@/lib/api-client";
import {
  deleteNotification,
  getMyNotifications,
  getUnreadNotificationCount,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "@/lib/services/notifications.service";
import type {
  AppNotification,
  NotificationType,
} from "@/types/notifications";

type NotificationFilter = "ALL" | "UNREAD" | "READ";

const TYPE_LABELS: Record<NotificationType, string> = {
  GENERAL: "General",
  MARKET_PRICE: "Market prices",
  CROP_REPORT: "Crop reports",
  ORDER: "Marketplace orders",
  TRANSPORT: "Transport",
  SYSTEM: "System",
  COMMUNITY_ANNOUNCEMENT: "Community",
  DISEASE_OUTBREAK: "Disease outbreak",
  WEATHER_ADVISORY: "Weather advisory",
};

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown date";
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getTypeStyle(type: NotificationType) {
  switch (type) {
    case "DISEASE_OUTBREAK":
      return "bg-red-100 text-red-700";
    case "WEATHER_ADVISORY":
      return "bg-sky-100 text-sky-700";
    case "ORDER":
      return "bg-violet-100 text-violet-700";
    case "MARKET_PRICE":
      return "bg-amber-100 text-amber-700";
    case "CROP_REPORT":
      return "bg-orange-100 text-orange-700";
    case "TRANSPORT":
      return "bg-indigo-100 text-indigo-700";
    case "COMMUNITY_ANNOUNCEMENT":
      return "bg-emerald-100 text-emerald-700";
    case "SYSTEM":
      return "bg-slate-100 text-slate-700";
    default:
      return "bg-blue-100 text-blue-700";
  }
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState<NotificationFilter>("ALL");
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [socketConnected, setSocketConnected] = useState(false);
  const [socketReady, setSocketReady] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [items, count] = await Promise.all([
        getMyNotifications(),
        getUnreadNotificationCount(),
      ]);
      setNotifications(items);
      setUnreadCount(count.count);
      setSocketReady(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load notifications.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  // The API request above can refresh an expired access token before
  // the realtime connection is established.
  useEffect(() => {
    if (!socketReady || !API_BASE_URL) return;

    const token = sessionStorage.getItem("accessToken");
    if (!token) return;

    const socketBase = API_BASE_URL.replace(/\/api\/v1\/?$/, "");

    const socket = io(`${socketBase}/notifications`, {
      auth: { token },
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10000,
    });

    socketRef.current = socket;

    socket.on("connect", () => setSocketConnected(true));
    socket.on("disconnect", () => setSocketConnected(false));
    socket.on("connect_error", () => setSocketConnected(false));

    socket.on(
      "notification",
      (incoming: {
        id: string;
        type: NotificationType;
        title: string;
        message: string;
        createdAt: string;
      }) => {
        const newNotification: AppNotification = {
          ...incoming,
          userId: "",
          isRead: false,
          readAt: null,
          updatedAt: incoming.createdAt,
        };

        setNotifications((current) => {
          if (current.some((item) => item.id === incoming.id)) {
            return current;
          }
          return [newNotification, ...current];
        });

        setUnreadCount((current) => current + 1);
      },
    );

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setSocketConnected(false);
    };
  }, [socketReady]);

  const visibleNotifications = notifications.filter((item) => {
    if (filter === "UNREAD") return !item.isRead;
    if (filter === "READ") return item.isRead;
    return true;
  });

  async function handleMarkRead(item: AppNotification) {
    if (item.isRead) return;

    setActionId(item.id);
    setError("");
    setSuccess("");

    try {
      const updated = await markNotificationAsRead(item.id);
      setNotifications((current) =>
        current.map((notification) =>
          notification.id === item.id ? updated : notification,
        ),
      );
      setUnreadCount((current) => Math.max(0, current - 1));
      setSuccess("Notification marked as read.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update notification.");
    } finally {
      setActionId(null);
    }
  }

  async function handleMarkAllRead() {
    if (unreadCount === 0) return;

    setMarkingAll(true);
    setError("");
    setSuccess("");

    try {
      await markAllNotificationsAsRead();
      setNotifications((current) =>
        current.map((item) => ({
          ...item,
          isRead: true,
          readAt: new Date().toISOString(),
        })),
      );
      setUnreadCount(0);
      setSuccess("All notifications marked as read.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to mark all as read.");
    } finally {
      setMarkingAll(false);
    }
  }

  async function handleDelete(item: AppNotification) {
    if (!window.confirm(`Delete "${item.title}"?`)) return;

    setActionId(item.id);
    setError("");
    setSuccess("");

    try {
      await deleteNotification(item.id);
      setNotifications((current) =>
        current.filter((notification) => notification.id !== item.id),
      );
      if (!item.isRead) {
        setUnreadCount((current) => Math.max(0, current - 1));
      }
      setSuccess("Notification deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete notification.");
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
                <Bell size={20} />
                <span className="text-sm font-medium">AgriBridge updates</span>
              </div>
              <h1 className="text-2xl font-bold sm:text-3xl">
                Notifications
              </h1>
              <p className="mt-2 text-sm text-emerald-50 sm:text-base">
                Stay up to date with your farming activities and important
                community announcements.
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs text-emerald-100">
                {socketConnected ? (
                  <>
                    <Wifi size={15} />
                    Realtime connection active
                  </>
                ) : (
                  <>
                    <WifiOff size={15} />
                    Realtime connection unavailable
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-white/10 p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15">
                <Bell size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold">{unreadCount}</p>
                <p className="text-xs text-emerald-100">Unread notifications</p>
              </div>
            </div>
          </div>
        </section>

        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["ALL", "All"],
                  ["UNREAD", "Unread"],
                  ["READ", "Read"],
                ] as [NotificationFilter, string][]
              ).map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => setFilter(value)}
                  className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                    filter === value
                      ? "bg-emerald-700 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {label}
                  {value === "UNREAD" && unreadCount > 0 && (
                    <span className="ml-2 rounded-full bg-white/20 px-2 py-0.5 text-xs">
                      {unreadCount}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => void loadNotifications()}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
                Refresh
              </button>
              <button
                onClick={() => void handleMarkAllRead()}
                disabled={markingAll || unreadCount === 0}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {markingAll ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <CheckCheck size={15} />
                )}
                Mark all as read
              </button>
            </div>
          </div>
        </section>

        {loading ? (
          <div className="flex min-h-52 items-center justify-center rounded-2xl border border-slate-200 bg-white">
            <Loader2 size={30} className="animate-spin text-emerald-700" />
          </div>
        ) : visibleNotifications.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <Bell size={25} />
            </div>
            <h2 className="font-semibold text-slate-800">
              {filter === "UNREAD"
                ? "You're all caught up"
                : filter === "READ"
                  ? "No read notifications"
                  : "No notifications yet"}
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              New updates from AgriBridge will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {visibleNotifications.map((item) => (
              <article
                key={item.id}
                className={`rounded-2xl border bg-white p-5 shadow-sm transition hover:shadow-md ${
                  item.isRead
                    ? "border-slate-200"
                    : "border-emerald-200 bg-emerald-50/30"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      item.isRead
                        ? "bg-slate-100 text-slate-500"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    <Bell size={20} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold text-slate-900">
                        {item.title}
                      </h2>
                      {!item.isRead && (
                        <span className="h-2 w-2 rounded-full bg-emerald-600" />
                      )}
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getTypeStyle(item.type)}`}>
                        {TYPE_LABELS[item.type] ?? item.type}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                        <Clock size={13} />
                        {formatDate(item.createdAt)}
                      </span>
                    </div>

                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                      {item.message}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {!item.isRead && (
                        <button
                          onClick={() => void handleMarkRead(item)}
                          disabled={actionId === item.id}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                        >
                          {actionId === item.id ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <Check size={14} />
                          )}
                          Mark as read
                        </button>
                      )}
                      {item.isRead && (
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-500">
                          <CheckCheck size={14} />
                          Read
                        </span>
                      )}
                      <button
                        onClick={() => void handleDelete(item)}
                        disabled={actionId === item.id}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-60"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
