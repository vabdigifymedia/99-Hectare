// ============================================================================
// 99 HECTARES — INQUIRIES SERVICE
// Endpoints: /api/v1/inquiries/*
// Strictly follows OpenAPI specification.
// ============================================================================

import { http } from './client';
import type {
  ApiResponse,
  InquiryResponse,
  InquiryCreate,
  InquiryUpdate,
} from './types';

export const inquiriesService = {
  /**
   * Submit an inquiry for a property, project, agent, or builder
   * (POST /api/v1/inquiries).
   */
  create(data: InquiryCreate): Promise<ApiResponse<InquiryResponse>> {
    return http.post<InquiryResponse>('/api/v1/inquiries', data);
  },

  /**
   * Retrieve all inquiries in the system (GET /api/v1/inquiries).
   */
  listAll(): Promise<ApiResponse<InquiryResponse[]>> {
    return http.get<InquiryResponse[]>('/api/v1/inquiries');
  },

  /**
   * Retrieve all inquiries submitted by the current authenticated user
   * (GET /api/v1/inquiries/my).
   */
  listMine(): Promise<ApiResponse<InquiryResponse[]>> {
    return http.get<InquiryResponse[]>('/api/v1/inquiries/my');
  },

  /**
   * Retrieve inquiries received for properties owned/listed by user
   * (GET /api/v1/inquiries/received).
   */
  listReceived(): Promise<ApiResponse<InquiryResponse[]>> {
    return http.get<InquiryResponse[]>('/api/v1/inquiries/received');
  },

  /**
   * Retrieve inquiries received by a specific agent
   * (GET /api/v1/inquiries/agent/{agent_id}).
   */
  listByAgent(agentId: number): Promise<ApiResponse<InquiryResponse[]>> {
    return http.get<InquiryResponse[]>(`/api/v1/inquiries/agent/${agentId}`);
  },

  /**
   * Retrieve inquiries received by a specific builder
   * (GET /api/v1/inquiries/builder/{builder_id}).
   */
  listByBuilder(builderId: number): Promise<ApiResponse<InquiryResponse[]>> {
    return http.get<InquiryResponse[]>(`/api/v1/inquiries/builder/${builderId}`);
  },

  /**
   * Retrieve details of a specific inquiry by its ID
   * (GET /api/v1/inquiries/{id}).
   */
  get(inquiryId: number): Promise<ApiResponse<InquiryResponse>> {
    return http.get<InquiryResponse>(`/api/v1/inquiries/${inquiryId}`);
  },

  /**
   * Update the status or message of an inquiry
   * (PATCH /api/v1/inquiries/{id}).
   */
  update(inquiryId: number, data: InquiryUpdate): Promise<ApiResponse<InquiryResponse>> {
    return http.patch<InquiryResponse>(`/api/v1/inquiries/${inquiryId}`, data);
  },

  /**
   * Delete an inquiry by its ID (DELETE /api/v1/inquiries/{id}).
   */
  delete(inquiryId: number): Promise<ApiResponse<null>> {
    return http.delete<null>(`/api/v1/inquiries/${inquiryId}`);
  },

  /**
   * Retrieve the current status of an inquiry
   * (GET /api/v1/inquiries/{id}/status).
   */
  getStatus(inquiryId: number): Promise<ApiResponse<string>> {
    return http.get<string>(`/api/v1/inquiries/${inquiryId}/status`);
  },
};
