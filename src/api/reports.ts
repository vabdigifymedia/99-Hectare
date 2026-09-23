// ============================================================================
// 99 HECTARES — REPORTS SERVICE
// Endpoints: /api/v1/reports/*
// Strictly follows OpenAPI specification.
// ============================================================================

import { http } from './client';
import type { ApiResponse, ReportResponse, ReportCreate } from './types';

export const reportsService = {
  /**
   * Submit a report against a property, agent, builder, or user
   * (POST /api/v1/reports).
   */
  create(data: ReportCreate): Promise<ApiResponse<ReportResponse>> {
    return http.post<ReportResponse>('/api/v1/reports', data);
  },

  /**
   * Retrieve all reports submitted by the current authenticated user
   * (GET /api/v1/reports/my).
   */
  listMine(): Promise<ApiResponse<ReportResponse[]>> {
    return http.get<ReportResponse[]>('/api/v1/reports/my');
  },
};
