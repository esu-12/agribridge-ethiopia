const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

type RefreshResponse = {
  accessToken?: unknown;
  refreshToken?: unknown;
};

let refreshPromise: Promise<string | null> | null = null;

function clearAuthSession() {
  sessionStorage.removeItem("accessToken");
  sessionStorage.removeItem("refreshToken");
  sessionStorage.removeItem("user");
}

function redirectToLogin() {
  clearAuthSession();

  if (window.location.pathname !== "/login") {
    window.location.replace("/login");
  }
}

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      if (!API_URL) {
        return null;
      }

      const refreshToken = sessionStorage.getItem("refreshToken");

      if (!refreshToken) {
        return null;
      }

      const response = await fetch(`${API_URL}/auth/refresh`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refreshToken }),
        cache: "no-store",
      });

      if (!response.ok) {
        return null;
      }

      const data: RefreshResponse = await response.json();

      if (
        typeof data.accessToken !== "string" ||
        typeof data.refreshToken !== "string"
      ) {
        return null;
      }

      sessionStorage.setItem("accessToken", data.accessToken);
      sessionStorage.setItem("refreshToken", data.refreshToken);

      return data.accessToken;
    } catch {
      return null;
    }
  })().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
}

export async function apiRequest(
  path: string,
  options: RequestInit = {},
): Promise<Response> {
  if (!API_URL) {
    throw new Error("API configuration is missing.");
  }

  let accessToken = sessionStorage.getItem("accessToken");

  if (!accessToken) {
    accessToken = await refreshAccessToken();

    if (!accessToken) {
      redirectToLogin();
      throw new Error("Authentication required. Please log in again.");
    }
  }

  const headers = new Headers(options.headers);

  headers.set("Authorization", `Bearer ${accessToken}`);

  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const url = `${API_URL.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;

  const requestOptions: RequestInit = {
    ...options,
    headers,
    cache: options.cache ?? "no-store",
  };

  let response = await fetch(url, requestOptions);

  if (response.status !== 401) {
    return response;
  }

  const newAccessToken = await refreshAccessToken();

  if (!newAccessToken) {
    redirectToLogin();
    throw new Error("Your session has expired. Please log in again.");
  }

  const retryHeaders = new Headers(options.headers);
  retryHeaders.set("Authorization", `Bearer ${newAccessToken}`);

  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !retryHeaders.has("Content-Type")
  ) {
    retryHeaders.set("Content-Type", "application/json");
  }

  response = await fetch(url, {
    ...options,
    headers: retryHeaders,
    cache: options.cache ?? "no-store",
  });

  if (response.status === 401) {
    redirectToLogin();
    throw new Error("Your session has expired. Please log in again.");
  }

  return response;
}
