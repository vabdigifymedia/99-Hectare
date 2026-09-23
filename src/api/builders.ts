// ============================================================================
// 99 HECTARES — BUILDERS SERVICE
// Endpoints: /api/v1/builders/*
// Strictly follows OpenAPI specification.
// ============================================================================

import { http } from './client';
import type {
  ApiResponse,
  PaginatedResponse,
  BuilderResponse,
  BuilderUpdate,
  BuilderListParams,
} from './types';

export const buildersService = {
  // ── Public ──────────────────────────────────────────────────────────────

  /** Paginated list of builders (GET /api/v1/builders). */
  list(params?: BuilderListParams): Promise<PaginatedResponse<BuilderResponse>> {
    return http.getPaginated<BuilderResponse>('/api/v1/builders', params as Record<string, unknown>, { public: true });
  },

  /** Single builder profile by numeric ID (GET /api/v1/builders/{id}). */
  get(builderId: number): Promise<ApiResponse<BuilderResponse>> {
    return http.get<BuilderResponse>(`/api/v1/builders/${builderId}`, undefined, { public: true });
  },

  // ── Authenticated (own profile) ──────────────────────────────────────────

  /** Get the current builder's own profile (GET /api/v1/builders/me). */
  getMe(): Promise<ApiResponse<BuilderResponse>> {
    return http.get<BuilderResponse>('/api/v1/builders/me');
  },

  /** Update the current builder's own profile (PUT /api/v1/builders/me). */
  updateMe(data: BuilderUpdate): Promise<ApiResponse<BuilderResponse>> {
    return http.put<BuilderResponse>('/api/v1/builders/me', data);
  },
};
