// ============================================================================
// 99 HECTARES — PROPERTIES SERVICE
// Endpoints: /api/v1/properties/*
// ============================================================================

import { http } from './client';
import type {
  ApiResponse,
  PaginatedResponse,
  PropertyResponse,
  PropertyDetailResponse,
  PropertyCreate,
  PropertyUpdate,
  PropertyListParams,
  PropertyMediaResponse,
  PropertyMediaCreateInput,
  PropertyAmenitiesAssignRequest,
  AmenityResponse,
} from './types';

export const propertiesService = {
  // ── Public ──────────────────────────────────────────────────────────────

  /**
   * List / search properties with optional filters, sorting, and pagination.
   * Returns a paginated envelope.
   */
  list(params?: PropertyListParams): Promise<PaginatedResponse<PropertyResponse>> {
    return http.getPaginated<PropertyResponse>('/api/v1/properties', params as Record<string, unknown>, { public: true });
  },

  /**
   * Retrieve a single property by numeric ID or slug.
   * The backend accepts either form as a path string.
   */
  get(idOrSlug: string | number): Promise<ApiResponse<PropertyDetailResponse>> {
    return http.get<PropertyDetailResponse>(`/api/v1/properties/${idOrSlug}`, undefined, { public: true });
  },

  // ── Authenticated ────────────────────────────────────────────────────────

  /**
   * Create a new property listing.
   * The newly created property will have status PENDING_VERIFICATION by default.
   */
  create(data: PropertyCreate): Promise<ApiResponse<PropertyDetailResponse>> {
    return http.post<PropertyDetailResponse>('/api/v1/properties', data);
  },

  /**
   * Update an existing property. Only the owner / agent / admin may do this.
   * id must be the numeric database ID.
   */
  update(id: number, data: PropertyUpdate): Promise<ApiResponse<PropertyDetailResponse>> {
    return http.put<PropertyDetailResponse>(`/api/v1/properties/${id}`, data);
  },

  /** Permanently remove a property. */
  remove(id: number): Promise<ApiResponse<null>> {
    return http.delete<null>(`/api/v1/properties/${id}`);
  },

  // ── Media & amenities sub-resources ────────────────────────────────────

  /** Upload / attach a media item (image, video, floor plan, brochure) to a property. */
  addMedia(propertyId: number, data: PropertyMediaCreateInput): Promise<ApiResponse<PropertyMediaResponse>> {
    return http.post<PropertyMediaResponse>(`/api/v1/properties/${propertyId}/media`, data);
  },

  /** Replace the amenity assignment for a property. */
  setAmenities(propertyId: number, data: PropertyAmenitiesAssignRequest): Promise<ApiResponse<AmenityResponse[]>> {
    return http.post<AmenityResponse[]>(`/api/v1/properties/${propertyId}/amenities`, data);
  },
};
