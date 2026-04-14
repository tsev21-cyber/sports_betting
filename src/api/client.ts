const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";

const ACCESS_TOKEN_KEY = "patinho_access_token";
const REFRESH_TOKEN_KEY = "patinho_refresh_token";

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function setTokens(access: string, refresh?: string) {
  localStorage.setItem(ACCESS_TOKEN_KEY, access);
  if (refresh) localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  auth?: boolean;
  query?: Record<string, string | number | undefined>;
}

export class ApiError extends Error {
  status: number;
  detail: unknown;
  constructor(status: number, detail: unknown, message: string) {
    super(message);
    this.status = status;
    this.detail = detail;
  }
}

export async function apiFetch<T>(
  path: string,
  { method = "GET", body, auth = true, query }: RequestOptions = {}
): Promise<T> {
  const qs = query
    ? "?" +
      Object.entries(query)
        .filter(([, v]) => v !== undefined)
        .map(
          ([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`
        )
        .join("&")
    : "";

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (auth) {
    const token = getAccessToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}${qs}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let detail: unknown = null;
    try {
      detail = await res.json();
    } catch {
      detail = await res.text();
    }

    let message = `Erro ${res.status}`;
    if (detail && typeof detail === "object" && "detail" in detail) {
      const d = (detail as { detail: unknown }).detail;
      if (typeof d === "string") {
        message = d;
      } else if (Array.isArray(d)) {
        // Pydantic validation error list
        message = d
          .map((item: unknown) => {
            if (item && typeof item === "object") {
              const obj = item as { msg?: string; loc?: unknown[] };
              const field = Array.isArray(obj.loc) ? obj.loc[obj.loc.length - 1] : undefined;
              return field && obj.msg ? `${field}: ${obj.msg}` : obj.msg || JSON.stringify(item);
            }
            return String(item);
          })
          .join(" · ");
      } else if (d) {
        message = JSON.stringify(d);
      }
    }
    throw new ApiError(res.status, detail, message);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}
