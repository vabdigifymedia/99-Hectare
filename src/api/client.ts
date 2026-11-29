// ============================================================================
// 99 HECTARES — BASE HTTP CLIENT
// Wraps native fetch with:
//  - Base URL from VITE_API_URL env (falls back to Vite dev-proxy /api/v1)
//  - Automatic Bearer token injection from localStorage
//  - Silent JWT refresh on 401 (one retry)
//  - Typed ApiError propagation
//  - Query-string serialisation (skips null/undefined/empty)
// ============================================================================

import { ApiError, ApiResponse, PaginatedResponse, ValidationErrorDetail } from './types';

// ---------------------------------------------------------------------------
// Token storage helpers — single source of truth for the whole app
// ---------------------------------------------------------------------------

const TOKEN_KEY = '99h_access_token';
const REFRESH_KEY = '99h_refresh_token';
const ROLE_KEY = '99h_role';

export const tokenStorage = {
  getAccess(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },
  getAccessToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },
  getRefresh(): string | null {
    return localStorage.getItem(REFRESH_KEY);
  },
  getRole(): string | null {
    return localStorage.getItem(ROLE_KEY);
  },
  set(access: string, refresh: string, role: string) {
    localStorage.setItem(TOKEN_KEY, access);
    localStorage.setItem(REFRESH_KEY, refresh);
    localStorage.setItem(ROLE_KEY, role);
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(ROLE_KEY);
  },
};

// ---------------------------------------------------------------------------
// Base URL (centralized from VITE_API_BASE_URL env variable)
// ---------------------------------------------------------------------------

const rawBaseUrl =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  'http://200.141.14.212:8000';

export const API_BASE_URL = String(rawBaseUrl).replace(/\/+$/, '');
const BASE_URL = API_BASE_URL;

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/** Convert a params object to a URL query string, omitting null/undefined/''. */
function buildQuery(params?: Record<string, unknown>): string {
  if (!params) return '';
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === null || v === undefined || v === '') continue;
    qs.append(k, String(v));
  }
  const str = qs.toString();
  return str ? `?${str}` : '';
}

/** Build the full URL for an endpoint path. */
function url(path: string, params?: Record<string, unknown>): string {
  return `${BASE_URL}${path}${buildQuery(params)}`;
}

// ---------------------------------------------------------------------------
// Token refresh (called once on 401, then retried)
// ---------------------------------------------------------------------------

let refreshPromise: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
  // Deduplicate concurrent refresh calls
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const rt = tokenStorage.getRefresh();
    if (!rt) {
      tokenStorage.clear();
      throw new ApiError(401, 'Session expired. Please log in again.');
    }

    const res = await fetch(url('/api/v1/auth/refresh'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: rt }),
    });

    if (!res.ok) {
      tokenStorage.clear();
      throw new ApiError(401, 'Session expired. Please log in again.');
    }

    const json = (await res.json()) as ApiResponse<{ access_token: string; refresh_token: string; token_type: string; role: string }>;
    tokenStorage.set(json.data.access_token, json.data.refresh_token, json.data.role);
    return json.data.access_token;
  })().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
}

// ---------------------------------------------------------------------------
// Core request function
// ---------------------------------------------------------------------------

interface RequestOptions {
  method?: string;
  body?: unknown;
  params?: Record<string, unknown>;
  /** Skip injecting Authorization header (public endpoints). */
  public?: boolean;
  /** Internal flag — prevents infinite refresh loop. */
  _isRetry?: boolean;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, params, _isRetry = false } = options;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (!options.public) {
    const token = tokenStorage.getAccess();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(url(path, params as Record<string, unknown>), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Network error: unable to connect to the server. Please check your internet connection.');
  }

  // ----- 401: attempt token refresh once (only for non-public / non-auth-login calls) ----
  const isAuthCredentialEndpoint =
    path.includes('/auth/login') ||
    path.includes('/auth/register') ||
    path.includes('/auth/refresh') ||
    path.includes('/auth/otp/');

  if (res.status === 401 && !_isRetry && !options.public && !isAuthCredentialEndpoint) {
    try {
      const newToken = await refreshAccessToken();
      headers['Authorization'] = `Bearer ${newToken}`;
      const retryRes = await fetch(url(path, params as Record<string, unknown>), {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
      return parseResponse<T>(retryRes);
    } catch {
      tokenStorage.clear();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('99h:session-expired'));
      }
      throw new ApiError(401, 'Session expired. Please log in again.');
    }
  }

  return parseResponse<T>(res);
}

async function parseResponse<T>(res: Response): Promise<T> {
  let json: unknown;

  try {
    json = await res.json();
  } catch {
    if (!res.ok) {
      throw new ApiError(res.status, res.statusText || 'Unknown error');
    }
    return undefined as T;
  }

  if (!res.ok) {
    // HTTP 422 Validation Error
    if (res.status === 422) {
      const body = json as { detail?: ValidationErrorDetail[] };
      const msg = body?.detail?.[0]?.msg ?? 'Validation error';
      throw new ApiError(422, msg, body?.detail);
    }

    // Generic JSON error envelope { detail: string } or { message: string }
    const body = json as { detail?: string; message?: string };
    const msg = body?.detail ?? body?.message ?? `HTTP ${res.status}`;
    throw new ApiError(res.status, msg);
  }

  return json as T;
}

// ---------------------------------------------------------------------------
// Public API — typed convenience methods
// ---------------------------------------------------------------------------

export const http = {
  /** GET → ApiResponse<T> */
  get<T>(path: string, params?: Record<string, unknown>, opts?: Pick<RequestOptions, 'public'>): Promise<ApiResponse<T>> {
    return request<ApiResponse<T>>(path, { method: 'GET', params, public: opts?.public });
  },

  /** GET → PaginatedResponse<T> */
  getPaginated<T>(path: string, params?: Record<string, unknown>, opts?: Pick<RequestOptions, 'public'>): Promise<PaginatedResponse<T>> {
    return request<PaginatedResponse<T>>(path, { method: 'GET', params, public: opts?.public });
  },

  /** POST */
  post<T>(path: string, body?: unknown, opts?: Pick<RequestOptions, 'public'>): Promise<ApiResponse<T>> {
    return request<ApiResponse<T>>(path, { method: 'POST', body, public: opts?.public });
  },

  /** PUT */
  put<T>(path: string, body?: unknown): Promise<ApiResponse<T>> {
    return request<ApiResponse<T>>(path, { method: 'PUT', body });
  },

  /** PATCH */
  patch<T>(path: string, body?: unknown): Promise<ApiResponse<T>> {
    return request<ApiResponse<T>>(path, { method: 'PATCH', body });
  },

  /** DELETE */
  delete<T>(path: string): Promise<ApiResponse<T>> {
    return request<ApiResponse<T>>(path, { method: 'DELETE' });
  },
};
