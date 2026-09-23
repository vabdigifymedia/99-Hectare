// ============================================================================
// 99 HECTARES — AMENITIES SERVICE
// Endpoint: GET /api/v1/amenities  (public, read-only)
// ============================================================================

import { http } from './client';
import type { ApiResponse, AmenityResponse } from './types';

export const amenitiesService = {
  /** Return all platform amenities. Used by PostPropertyWizard and filter panels. */
  list(): Promise<ApiResponse<AmenityResponse[]>> {
    return http.get<AmenityResponse[]>('/api/v1/amenities', undefined, { public: true });
  },
};
