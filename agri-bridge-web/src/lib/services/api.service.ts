import {
  apiRequest,
  publicApiRequest,
} from "@/lib/api-client";

type ApiErrorResponse = {
  message?: string | string[];
  error?: string;
};

async function parseResponse<T>(response: Response): Promise<T> {
  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const errorData = data as ApiErrorResponse | null;

    const message = errorData?.message
      ? Array.isArray(errorData.message)
        ? errorData.message.join(", ")
        : errorData.message
      : errorData?.error ?? `Request failed (${response.status}).`;

    throw new Error(message);
  }

  return data as T;
}

export async function apiGet<T>(path: string): Promise<T> {
  const response = await apiRequest(path, { method: "GET" });
  return parseResponse<T>(response);
}

export async function publicApiGet<T>(path: string): Promise<T> {
  const response = await publicApiRequest(path, {
    method: "GET",
  });

  return parseResponse<T>(response);
}

export async function apiPost<T>(
  path: string,
  body?: unknown,
): Promise<T> {
  const response = await apiRequest(path, {
    method: "POST",
    ...(body !== undefined
      ? { body: JSON.stringify(body) }
      : {}),
  });

  return parseResponse<T>(response);
}

export async function apiPatch<T>(
  path: string,
  body?: unknown,
): Promise<T> {
  const response = await apiRequest(path, {
    method: "PATCH",
    ...(body !== undefined
      ? { body: JSON.stringify(body) }
      : {}),
  });

  return parseResponse<T>(response);
}

export async function apiDelete<T = void>(
  path: string,
): Promise<T> {
  const response = await apiRequest(path, {
    method: "DELETE",
  });

  return parseResponse<T>(response);
}

export async function apiUpload<T>(
  path: string,
  formData: FormData,
): Promise<T> {
  const response = await apiRequest(path, {
    method: "POST",
    body: formData,
  });

  return parseResponse<T>(response);
}

export function buildQuery(
  params: Record<string, string | number | boolean | null | undefined>,
): string {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      query.set(key, String(value));
    }
  }

  const result = query.toString();
  return result ? `?${result}` : "";
}
