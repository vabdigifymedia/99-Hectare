// ============================================================================
// 99 HECTARES — API SERVICE BARREL
// Import everything from here: import { authService, propertiesService, … } from '@/src/api'
// ============================================================================

// ── Core client & token helpers ──────────────────────────────────────────────
export { http, tokenStorage, API_BASE_URL } from './client';

// ── Typed error class ─────────────────────────────────────────────────────────
export { ApiError } from './types';

// ── All types ─────────────────────────────────────────────────────────────────
export type {
  // Envelopes
  ApiResponse,
  PaginatedResponse,
  ValidationErrorDetail,

  // Auth
  UserResponse,
  TokenResponse,
  RegisterRequest,
  LoginRequest,
  RefreshTokenRequest,
  BecomeAgentRequest,
  RequestOTPRequest,
  VerifyOTPRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  ChangePasswordRequest,
  SendOTPRequest,
  VerifyOTPAuthRequest,

  // Locations
  CountryResponse,
  StateResponse,
  CityResponse,
  LocalityResponse,
  SubLocalityResponse,

  // Amenities
  AmenityResponse,

  // Properties
  PropertyResponse,
  PropertyDetailResponse,
  PropertyMediaResponse,
  PropertyCreate,
  PropertyUpdate,
  PropertyMediaCreateInput,
  PropertyAmenitiesAssignRequest,
  PropertyListParams,

  // Projects
  ProjectResponse,
  ProjectDetailResponse,
  ProjectUnitResponse,
  ProjectMediaResponse,
  ProjectCreate,
  ProjectListParams,

  // Agents
  AgentResponse,
  AgentUpdate,
  AgentProfileCreate,
  AgentBulkPropertyCreate,
  AgentBulkPropertyResponse,
  AgentListParams,
  AgentPropertyListParams,

  // Builders
  BuilderResponse,
  BuilderUpdate,
  BuilderListParams,

  // Inquiries
  InquiryResponse,
  InquiryCreate,
  InquiryUpdate,
  InquiryAdminActionRequest,
  AdminInquiryListParams,

  // Visits
  VisitResponse,
  VisitCreate,
  VisitStatusUpdate,

  // Reports
  ReportResponse,
  ReportCreate,
  ReportResolveRequest,
  AdminReportListParams,

  // Favorites
  FavoriteCreate,

  // Users
  UserUpdate,

  // Admin
  VerificationUpdateRequest,
  PropertyRejectRequest,
  AdminUserListParams,
  AdminPropertyListParams,
  PlatformSettingsResponse,
  PlatformSettingsUpdateRequest,
  AdminMeResponse,
  SubadminResponse,
  SubadminCreateRequest,
  SubadminUpdateRequest,
} from './types';

// ── Service objects ───────────────────────────────────────────────────────────
export { authService } from './auth';
export { locationsService } from './locations';
export { amenitiesService } from './amenities';
export { propertiesService } from './properties';
export { projectsService } from './projects';
export { agentsService } from './agents';
export { buildersService } from './builders';
export { inquiriesService } from './inquiries';
export { visitsService } from './visits';
export { favoritesService } from './favorites';
export { reportsService } from './reports';
export { usersService } from './users';
export {
  adminService,
  adminUsersService,
  adminPropertiesService,
  adminAgentsService,
  adminBuildersService,
  adminInquiriesService,
  adminReportsService,
  adminSettingsService,
  adminSubadminsService,
} from './admin';
