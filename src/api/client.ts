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
// Base URL (centralized from VITE_API_BASE_URL, defaults to live HTTPS backend)
// ---------------------------------------------------------------------------

const DEFAULT_BACKEND_ORIGIN = 'https://interest-experience-plants-airport.trycloudflare.com';
const REQUEST_TIMEOUT_MS = 25000;

const envBaseUrl = String(
  import.meta.env.VITE_API_BASE_URL ||
    import.meta.env.VITE_API_URL ||
    ''
).trim();

const isLocalhostUrl = (value: string): boolean =>
  /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?(\/|$)/i.test(value);

const resolvedBaseUrl = import.meta.env.PROD
  ? (envBaseUrl && !isLocalhostUrl(envBaseUrl) ? envBaseUrl : DEFAULT_BACKEND_ORIGIN)
  : (envBaseUrl || DEFAULT_BACKEND_ORIGIN);

export const API_BASE_URL = resolvedBaseUrl.replace(/\/+$/, '');
const BASE_URL = API_BASE_URL;

function createNetworkApiError(requestUrl: string, err: unknown): ApiError {
  const isTimeout = err instanceof DOMException && err.name === 'AbortError'
    || (err instanceof Error && err.name === 'AbortError');

  if (isTimeout) {
    return new ApiError(408, 'Request timed out. The server took too long to respond. Please try again.');
  }

  const reason = err instanceof Error && err.message ? err.message : String(err || 'Failed to fetch');
  const isHttpsPage = typeof window !== 'undefined' && window.location.protocol === 'https:';
  const isHttpTarget = /^http:\/\//i.test(requestUrl);

  console.error('[API Network Error]', {
    url: requestUrl,
    origin: typeof window !== 'undefined' ? window.location.origin : 'non-browser',
    reason,
    error: err,
  });

  if (isHttpsPage && isHttpTarget) {
    return new ApiError(
      0,
      'Connection blocked: this site uses HTTPS while the configured API URL uses HTTP. Please configure an HTTPS backend URL.'
    );
  }

  return new ApiError(
    0,
    'Network error: unable to connect to the server. Please check your internet connection and try again.'
  );
}

async function fetchWithTimeout(input: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } catch (err) {
    throw createNetworkApiError(input, err);
  } finally {
    clearTimeout(timeoutId);
  }
}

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

    const refreshUrl = url('/api/v1/auth/refresh');
    const res = await fetchWithTimeout(refreshUrl, {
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

  const targetUrl = url(path, params as Record<string, unknown>);
  const res = await fetchWithTimeout(targetUrl, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  // ----- 401: attempt token refresh once (only for non-public / non-auth-login calls) ----
  const isAuthCredentialEndpoint =
    path.includes('/auth/login') ||
    path.includes('/auth/register') ||
    path.includes('/auth/refresh') ||
    path.includes('/auth/otp/') ||
    path.includes('/auth/email/') ||
    path.includes('/auth/phone/') ||
    path.includes('/auth/google');

  if (res.status === 401 && !_isRetry && !options.public && !isAuthCredentialEndpoint) {
    try {
      const newToken = await refreshAccessToken();
      headers['Authorization'] = `Bearer ${newToken}`;
      const retryRes = await fetchWithTimeout(targetUrl, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
      return parseResponse<T>(retryRes);
    } catch (err) {
      if (err instanceof ApiError && (err.status === 0 || err.status === 408)) {
        throw err;
      }
      tokenStorage.clear();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('99h:session-expired'));
      }
      throw new ApiError(401, 'Your session has expired. Please sign in again.');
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
      if (res.status >= 500) {
        console.error('[API Server Error]', { status: res.status, statusText: res.statusText });
        throw new ApiError(res.status, 'Something went wrong on the server. Please try again shortly.');
      }
      throw new ApiError(res.status, res.statusText || 'Unexpected response from server.');
    }
    return undefined as T;
  }

  if (!res.ok) {
    // HTTP 422 Validation Error
    if (res.status === 422) {
      const body = json as { detail?: ValidationErrorDetail[]; message?: string };
      const first = Array.isArray(body?.detail) ? body.detail[0] : undefined;
      const field = first?.loc?.filter((part) => part !== 'body').slice(-1)[0];
      const msg = first?.msg
        ? (field ? `${String(field).replace(/_/g, ' ')}: ${first.msg}` : first.msg)
        : (body?.message || 'Please check the submitted form details and try again.');
      throw new ApiError(422, msg, body?.detail);
    }

    const body = json as { detail?: string; message?: string };
    const rawMsg = typeof body?.detail === 'string'
      ? body.detail
      : typeof body?.message === 'string'
        ? body.message
        : '';

    if (res.status === 503) {
      console.error('[API Service Unavailable]', { status: res.status, detail: rawMsg || body });
      throw new ApiError(503, 'Service temporarily unavailable. Please try again in a few moments.');
    }
    if (res.status >= 500) {
      console.error('[API Server Error]', { status: res.status, detail: rawMsg || body });
      throw new ApiError(res.status, 'Something went wrong on the server. Please try again shortly.');
    }
    if (res.status === 401) {
      throw new ApiError(401, rawMsg || 'Authentication failed or session expired. Please sign in again.');
    }
    if (res.status === 403) {
      throw new ApiError(403, rawMsg || 'You do not have permission to perform this action.');
    }
    if (res.status === 404) {
      throw new ApiError(404, rawMsg || 'The requested item could not be found.');
    }
    if (res.status === 400) {
      throw new ApiError(400, rawMsg || 'Invalid request. Please check your input and try again.');
    }

    throw new ApiError(res.status, rawMsg || `Request failed (HTTP ${res.status}).`);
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
