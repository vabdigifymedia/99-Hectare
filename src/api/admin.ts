// ============================================================================
// 99 HECTARES — ADMIN SERVICE
// Endpoints: /api/v1/admin/*  (requires admin JWT)
// Strictly follows OpenAPI specification.
// ============================================================================

import { http } from './client';
import type {
  ApiResponse,
  PaginatedResponse,
  UserResponse,
  PropertyResponse,
  PropertyDetailResponse,
  AgentResponse,
  BuilderResponse,
  InquiryResponse,
  ReportResponse,
  AdminUserListParams,
  AdminPropertyListParams,
  AdminInquiryListParams,
  AdminReportListParams,
  AgentListParams,
  BuilderListParams,
  VerificationUpdateRequest,
  PropertyRejectRequest,
  InquiryAdminActionRequest,
  ReportResolveRequest,
} from './types';

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------

export const adminUsersService = {
  /** Paginated list of all platform users (GET /api/v1/admin/users). */
  list(params?: AdminUserListParams): Promise<PaginatedResponse<UserResponse>> {
    return http.getPaginated<UserResponse>('/api/v1/admin/users', params as Record<string, unknown>);
  },

  /** Get a single user by numeric ID (GET /api/v1/users/{id}). */
  get(userId: number): Promise<ApiResponse<UserResponse>> {
    return http.get<UserResponse>(`/api/v1/users/${userId}`);
  },
};

// ---------------------------------------------------------------------------
// Properties
// ---------------------------------------------------------------------------

export const adminPropertiesService = {
  /** Full property list visible to admins (GET /api/v1/admin/properties). */
  list(params?: AdminPropertyListParams): Promise<PaginatedResponse<PropertyResponse>> {
    return http.getPaginated<PropertyResponse>('/api/v1/admin/properties', params as Record<string, unknown>);
  },

  /** Approve a pending property (PATCH /api/v1/admin/properties/{id}/approve). */
  approve(propertyId: number): Promise<ApiResponse<PropertyDetailResponse>> {
    return http.patch<PropertyDetailResponse>(`/api/v1/admin/properties/${propertyId}/approve`);
  },

  /** Reject a property with optional reason (PATCH /api/v1/admin/properties/{id}/reject). */
  reject(propertyId: number, data?: PropertyRejectRequest): Promise<ApiResponse<PropertyDetailResponse>> {
    return http.patch<PropertyDetailResponse>(`/api/v1/admin/properties/${propertyId}/reject`, data);
  },
};

// ---------------------------------------------------------------------------
// Agents
// ---------------------------------------------------------------------------

export const adminAgentsService = {
  /** Full agent list with verification filters (GET /api/v1/agents). */
  list(params?: AgentListParams): Promise<PaginatedResponse<AgentResponse>> {
    return http.getPaginated<AgentResponse>('/api/v1/agents', params as Record<string, unknown>);
  },

  /**
   * Update an agent's verification status
   * (PATCH /api/v1/admin/agents/{id}/verify).
   */
  verify(agentId: number, data?: VerificationUpdateRequest): Promise<ApiResponse<AgentResponse>> {
    return http.patch<AgentResponse>(`/api/v1/admin/agents/${agentId}/verify`, data);
  },
};

// ---------------------------------------------------------------------------
// Builders
// ---------------------------------------------------------------------------

export const adminBuildersService = {
  /** Full builder list with verification filters (GET /api/v1/builders). */
  list(params?: BuilderListParams): Promise<PaginatedResponse<BuilderResponse>> {
    return http.getPaginated<BuilderResponse>('/api/v1/builders', params as Record<string, unknown>);
  },

  /**
   * Update a builder's verification status
   * (PATCH /api/v1/admin/builders/{id}/verify).
   */
  verify(builderId: number, data?: VerificationUpdateRequest): Promise<ApiResponse<BuilderResponse>> {
    return http.patch<BuilderResponse>(`/api/v1/admin/builders/${builderId}/verify`, data);
  },
};

// ---------------------------------------------------------------------------
// Inquiries
// ---------------------------------------------------------------------------

export const adminInquiriesService = {
  /** Full inquiry list visible to admins (GET /api/v1/admin/inquiries). */
  list(params?: AdminInquiryListParams): Promise<PaginatedResponse<InquiryResponse>> {
    return http.getPaginated<InquiryResponse>('/api/v1/admin/inquiries', params as Record<string, unknown>);
  },

  /**
   * Approve an inquiry (PATCH /api/v1/admin/inquiries/{id}/approve).
   */
  approve(inquiryId: number, data?: InquiryAdminActionRequest): Promise<ApiResponse<InquiryResponse>> {
    return http.patch<InquiryResponse>(`/api/v1/admin/inquiries/${inquiryId}/approve`, data);
  },

  /**
   * Reject an inquiry (PATCH /api/v1/admin/inquiries/{id}/reject).
   */
  reject(inquiryId: number, data?: InquiryAdminActionRequest): Promise<ApiResponse<InquiryResponse>> {
    return http.patch<InquiryResponse>(`/api/v1/admin/inquiries/${inquiryId}/reject`, data);
  },
};

// ---------------------------------------------------------------------------
// Reports
// ---------------------------------------------------------------------------

export const adminReportsService = {
  /** Full reports list visible to admins (GET /api/v1/admin/reports). */
  list(params?: AdminReportListParams): Promise<PaginatedResponse<ReportResponse>> {
    return http.getPaginated<ReportResponse>('/api/v1/admin/reports', params as Record<string, unknown>);
  },

  /** Mark a report as RESOLVED (PATCH /api/v1/admin/reports/{id}/resolve). */
  resolve(reportId: number, data?: ReportResolveRequest): Promise<ApiResponse<ReportResponse>> {
    return http.patch<ReportResponse>(`/api/v1/admin/reports/${reportId}/resolve`, data);
  },
};

// ---------------------------------------------------------------------------
// Unified admin service export
// ---------------------------------------------------------------------------

export const adminService = {
  users: adminUsersService,
  properties: adminPropertiesService,
  agents: adminAgentsService,
  builders: adminBuildersService,
  inquiries: adminInquiriesService,
  reports: adminReportsService,
};
