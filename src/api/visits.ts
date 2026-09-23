// ============================================================================
// 99 HECTARES — VISITS SERVICE
// Endpoints: /api/v1/visits/*
// Strictly follows OpenAPI specification.
// ============================================================================

import { http } from './client';
import type {
  ApiResponse,
  VisitResponse,
  VisitListResponse,
  VisitCreate,
  VisitStatusUpdate,
} from './types';

export const visitsService = {
  /**
   * Submit a request to schedule a visit (POST /api/v1/visits).
   */
  create(data: VisitCreate): Promise<ApiResponse<VisitResponse>> {
    return http.post<VisitResponse>('/api/v1/visits', data);
  },

  /**
   * Retrieve the details of a specific visit using its ID (GET /api/v1/visits/{id}).
   */
  get(visitId: number): Promise<ApiResponse<VisitResponse>> {
    return http.get<VisitResponse>(`/api/v1/visits/${visitId}`);
  },

  /**
   * Retrieve all visits scheduled by or for a specific user
   * (GET /api/v1/visits/user/{user_id}).
   */
  listByUser(userId: number): Promise<ApiResponse<VisitResponse[]>> {
    return http.get<VisitResponse[]>(`/api/v1/visits/user/${userId}`);
  },

  /**
   * Retrieve all visits scheduled by or for a specific agent
   * (GET /api/v1/visits/agent/{agent_id}).
   */
  listByAgent(agentId: number): Promise<ApiResponse<VisitListResponse>> {
    return http.get<VisitListResponse>(`/api/v1/visits/agent/${agentId}`);
  },

  /**
   * Update the status of a visit (PATCH /api/v1/visits/{id}/status).
   */
  updateStatus(visitId: number, data: VisitStatusUpdate): Promise<ApiResponse<VisitResponse>> {
    return http.patch<VisitResponse>(`/api/v1/visits/${visitId}/status`, data);
  },

  /**
   * Delete a visit request (DELETE /api/v1/visits/{id}).
   */
  delete(visitId: number): Promise<ApiResponse<string>> {
    return http.delete<string>(`/api/v1/visits/${visitId}`);
  },
};
