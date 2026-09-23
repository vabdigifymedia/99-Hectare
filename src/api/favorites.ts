// ============================================================================
// 99 HECTARES — FAVORITES SERVICE
// Endpoints: /api/v1/favorites/*
// Strictly follows OpenAPI specification.
// ============================================================================

import { http } from './client';
import type { ApiResponse, FavoriteCreate, PropertyResponse } from './types';

export const favoritesService = {
  /**
   * Retrieve the total count of favorites for current user
   * (GET /api/v1/favorites/count).
   */
  getCount(): Promise<ApiResponse<number>> {
    return http.get<number>('/api/v1/favorites/count');
  },

  /**
   * Retrieve a list of favorite properties
   * (GET /api/v1/favorites/).
   */
  list(): Promise<ApiResponse<PropertyResponse[]>> {
    return http.get<PropertyResponse[]>('/api/v1/favorites/');
  },

  /**
   * Create a new favorite (POST /api/v1/favorites/).
   */
  create(data: FavoriteCreate): Promise<ApiResponse<PropertyResponse>> {
    return http.post<PropertyResponse>('/api/v1/favorites/', data);
  },

  /**
   * Retrieve a favorite property by property ID
   * (GET /api/v1/favorites/{id}).
   */
  get(propertyId: number): Promise<ApiResponse<PropertyResponse>> {
    return http.get<PropertyResponse>(`/api/v1/favorites/${propertyId}`);
  },

  /**
   * Delete a favorite by property ID
   * (DELETE /api/v1/favorites/{id}).
   */
  delete(propertyId: number): Promise<ApiResponse<PropertyResponse>> {
    return http.delete<PropertyResponse>(`/api/v1/favorites/${propertyId}`);
  },
};
