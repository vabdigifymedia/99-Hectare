// ============================================================================
// 99 HECTARES — AGENTS SERVICE
// Endpoints: /api/v1/agents/*
// Strictly follows OpenAPI specification.
// ============================================================================

import { http } from './client';
import type {
  ApiResponse,
  PaginatedResponse,
  AgentResponse,
  AgentUpdate,
  AgentProfileCreate,
  AgentListParams,
  AgentPropertyListParams,
  AgentBulkPropertyCreate,
  AgentBulkPropertyResponse,
  PropertyResponse,
  PropertyCreate,
  PropertyDetailResponse,
} from './types';

export const agentsService = {
  // ── Public ──────────────────────────────────────────────────────────────

  /**
   * List agents with filters and pagination (GET /api/v1/agents).
   */
  list(params?: AgentListParams): Promise<PaginatedResponse<AgentResponse>> {
    return http.getPaginated<AgentResponse>('/api/v1/agents', params as Record<string, unknown>, { public: true });
  },

  /**
   * Get agent by numeric ID (GET /api/v1/agents/{id}).
   */
  get(agentId: number): Promise<ApiResponse<AgentResponse>> {
    return http.get<AgentResponse>(`/api/v1/agents/${agentId}`, undefined, { public: true });
  },

  /**
   * Get active public properties of an agent (GET /api/v1/agents/{id}/properties).
   */
  listProperties(agentId: number, params?: AgentPropertyListParams): Promise<PaginatedResponse<PropertyResponse>> {
    return http.getPaginated<PropertyResponse>(
      `/api/v1/agents/${agentId}/properties`,
      params as Record<string, unknown>,
      { public: true },
    );
  },

  // ── Authenticated ────────────────────────────────────────────────────────

  /**
   * Create or initialize agent profile (POST /api/v1/agents).
   */
  createProfile(data: AgentProfileCreate): Promise<ApiResponse<AgentResponse>> {
    return http.post<AgentResponse>('/api/v1/agents', data);
  },

  /**
   * Get current agent profile (GET /api/v1/agents/me).
   */
  getMe(): Promise<ApiResponse<AgentResponse>> {
    return http.get<AgentResponse>('/api/v1/agents/me');
  },

  /**
   * Update current agent profile (PUT /api/v1/agents/me).
   */
  updateMe(data: AgentUpdate): Promise<ApiResponse<AgentResponse>> {
    return http.put<AgentResponse>('/api/v1/agents/me', data);
  },

  /**
   * Get current agent's property listings (GET /api/v1/agents/me/properties).
   */
  listMyProperties(params?: AgentPropertyListParams): Promise<PaginatedResponse<PropertyResponse>> {
    return http.getPaginated<PropertyResponse>('/api/v1/agents/me/properties', params as Record<string, unknown>);
  },

  /**
   * Agent creates single property (POST /api/v1/agents/me/properties).
   */
  createProperty(data: PropertyCreate): Promise<ApiResponse<PropertyDetailResponse>> {
    return http.post<PropertyDetailResponse>('/api/v1/agents/me/properties', data);
  },

  /**
   * Agent adds multiple properties in bulk (POST /api/v1/agents/me/properties/bulk).
   */
  bulkCreateProperties(data: AgentBulkPropertyCreate): Promise<ApiResponse<AgentBulkPropertyResponse>> {
    return http.post<AgentBulkPropertyResponse>('/api/v1/agents/me/properties/bulk', data);
  },
};
