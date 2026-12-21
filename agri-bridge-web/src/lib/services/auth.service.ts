import { publicApiRequest } from "@/lib/api-client";

import type {
  AuthUser,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
} from "@/types/auth";

function saveSession(data: LoginResponse): void {
  sessionStorage.setItem("accessToken", data.accessToken);
  sessionStorage.setItem("refreshToken", data.refreshToken);
  sessionStorage.setItem("user", JSON.stringify(data.user));
}

export function getStoredUser(): AuthUser | null {
  const storedUser = sessionStorage.getItem("user");

  if (!storedUser) {
    return null;
  }

  try {
    return JSON.parse(storedUser) as AuthUser;
  } catch {
    sessionStorage.removeItem("user");
    return null;
  }
}

export async function logout(): Promise<void> {
  const refreshToken = sessionStorage.getItem("refreshToken");

  try {
    if (refreshToken) {
      await publicApiRequest("/auth/logout", {
        method: "POST",
        body: JSON.stringify({ refreshToken }),
      });
    }
  } catch {
    // Clear the local session even if the API is unavailable.
  } finally {
    sessionStorage.removeItem("accessToken");
    sessionStorage.removeItem("refreshToken");
    sessionStorage.removeItem("user");
    window.location.replace("/login");
  }
}

export async function login(
  email: string,
  password: string,
): Promise<LoginResponse> {
  const response = await publicApiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  const data: LoginResponse | { message?: string | string[] } =
    await response.json();

  if (!response.ok) {
    const message =
      "message" in data && data.message
        ? Array.isArray(data.message)
          ? data.message.join(", ")
          : data.message
        : "Login failed. Please check your credentials.";

    throw new Error(message);
  }

  if (
    !("accessToken" in data) ||
    !("refreshToken" in data) ||
    !("user" in data)
  ) {
    throw new Error("The server returned an invalid login response.");
  }

  saveSession(data as LoginResponse);

  return data as LoginResponse;
}

export async function register(
  input: RegisterRequest,
): Promise<RegisterResponse> {
  const response = await publicApiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });

  const data: RegisterResponse | { message?: string | string[] } =
    await response.json();

  if (!response.ok) {
    const message =
      "message" in data && data.message
        ? Array.isArray(data.message)
          ? data.message.join(", ")
          : data.message
        : "Registration failed. Please try again.";

    throw new Error(message);
  }

  return data as RegisterResponse;
}
