// ============================================================================
// 99 HECTARES — USERS SERVICE
// Endpoints: /api/v1/users/*
// Strictly follows OpenAPI specification.
// ============================================================================

import { http } from './client';
import type { ApiResponse, UserResponse, UserUpdate } from './types';

export const usersService = {
  /**
   * Return the profile of the currently authenticated user
   * (GET /api/v1/users/me).
   */
  getMe(): Promise<ApiResponse<UserResponse>> {
    return http.get<UserResponse>('/api/v1/users/me');
  },

  /**
   * Update the current user's profile (PUT /api/v1/users/me).
   */
  updateMe(data: UserUpdate): Promise<ApiResponse<UserResponse>> {
    return http.put<UserResponse>('/api/v1/users/me', data);
  },

  /**
   * Get user profile by numeric ID (GET /api/v1/users/{id}).
   */
  get(userId: number): Promise<ApiResponse<UserResponse>> {
    return http.get<UserResponse>(`/api/v1/users/${userId}`);
  },
};
