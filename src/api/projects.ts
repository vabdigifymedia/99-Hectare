// ============================================================================
// 99 HECTARES — PROJECTS SERVICE
// Endpoints: /api/v1/projects/*
// Strictly follows OpenAPI specification.
// ============================================================================

import { http } from './client';
import type {
  ApiResponse,
  PaginatedResponse,
  ProjectResponse,
  ProjectDetailResponse,
  ProjectCreate,
  ProjectListParams,
} from './types';

export const projectsService = {
  // ── Public ──────────────────────────────────────────────────────────────

  /**
   * List and search projects with filters (GET /api/v1/projects).
   */
  list(params?: ProjectListParams): Promise<PaginatedResponse<ProjectResponse>> {
    return http.getPaginated<ProjectResponse>('/api/v1/projects', params as Record<string, unknown>, { public: true });
  },

  /**
   * Get project details by ID or slug (GET /api/v1/projects/{id}).
   */
  get(idOrSlug: string | number): Promise<ApiResponse<ProjectDetailResponse>> {
    return http.get<ProjectDetailResponse>(`/api/v1/projects/${idOrSlug}`, undefined, { public: true });
  },

  // ── Authenticated ────────────────────────────────────────────────────────

  /**
   * Create a new project (POST /api/v1/projects).
   */
  create(data: ProjectCreate): Promise<ApiResponse<ProjectDetailResponse>> {
    return http.post<ProjectDetailResponse>('/api/v1/projects', data);
  },
};
