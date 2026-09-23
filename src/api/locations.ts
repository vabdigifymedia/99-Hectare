// ============================================================================
// 99 HECTARES — LOCATIONS SERVICE
// Endpoints: /api/v1/locations/*  (all public, read-only)
// ============================================================================

import { http } from './client';
import type {
  ApiResponse,
  CountryResponse,
  StateResponse,
  CityResponse,
  LocalityResponse,
  SubLocalityResponse,
} from './types';

export const locationsService = {
  /** List all countries. */
  listCountries(): Promise<ApiResponse<CountryResponse[]>> {
    return http.get<CountryResponse[]>('/api/v1/locations/countries', undefined, { public: true });
  },

  /** List states, optionally filtered by country. */
  listStates(params?: { country_id?: number }): Promise<ApiResponse<StateResponse[]>> {
    return http.get<StateResponse[]>('/api/v1/locations/states', params as Record<string, unknown>, { public: true });
  },

  /** List cities, optionally filtered by state or searched by name. */
  listCities(params?: { state_id?: number; search?: string }): Promise<ApiResponse<CityResponse[]>> {
    return http.get<CityResponse[]>('/api/v1/locations/cities', params as Record<string, unknown>, { public: true });
  },

  /** List localities, optionally filtered by city or searched by name. */
  listLocalities(params?: { city_id?: number; search?: string }): Promise<ApiResponse<LocalityResponse[]>> {
    return http.get<LocalityResponse[]>('/api/v1/locations/localities', params as Record<string, unknown>, { public: true });
  },

  /** List sub-localities, optionally filtered by locality or searched by name. */
  listSubLocalities(params?: { locality_id?: number; search?: string }): Promise<ApiResponse<SubLocalityResponse[]>> {
    return http.get<SubLocalityResponse[]>('/api/v1/locations/sub-localities', params as Record<string, unknown>, { public: true });
  },
};
