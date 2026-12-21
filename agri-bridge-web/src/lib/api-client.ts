export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

type RefreshResponse = {
  accessToken?: unknown;
  refreshToken?: unknown;
};

let refreshPromise: Promise<string | null> | null = null;

function buildUrl(path: string): string {
  if (!API_BASE_URL) {
    throw new Error("API configuration is missing.");
  }

  return `${API_BASE_URL.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}

function prepareHeaders(options: RequestInit): Headers {
  const headers = new Headers(options.headers);

  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  return headers;
}

/**
 * Requests public API endpoints without requiring authentication.
 * Use for login, registration, and other public routes.
 */
export async function publicApiRequest(
  path: string,
  options: RequestInit = {},
): Promise<Response> {
  const headers = prepareHeaders(options);

  return fetch(buildUrl(path), {
    ...options,
    headers,
    cache: options.cache ?? "no-store",
  });
}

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
      if (!API_BASE_URL) {
        return null;
      }

      const refreshToken = sessionStorage.getItem("refreshToken");

      if (!refreshToken) {
        return null;
      }

      const response = await fetch(buildUrl("/auth/refresh"), {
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

/**
 * Requests authenticated API endpoints.
 * Automatically refreshes the access token once after a 401 response.
 */
export async function apiRequest(
  path: string,
  options: RequestInit = {},
): Promise<Response> {
  let accessToken = sessionStorage.getItem("accessToken");

  if (!accessToken) {
    accessToken = await refreshAccessToken();

    if (!accessToken) {
      redirectToLogin();
      throw new Error("Authentication required. Please log in again.");
    }
  }

  const url = buildUrl(path);
  const headers = prepareHeaders(options);

  headers.set("Authorization", `Bearer ${accessToken}`);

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

  const retryHeaders = prepareHeaders(options);
  retryHeaders.set("Authorization", `Bearer ${newAccessToken}`);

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
