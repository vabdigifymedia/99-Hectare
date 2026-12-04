// ============================================================================
// 99 HECTARES — BACKEND API TYPES  (OpenAPI v1.0.0 aligned)
// Do NOT invent fields. Every definition here maps 1-to-1 to the backend
// OpenAPI specification served at /docs.
// ============================================================================

// ---------------------------------------------------------------------------
// Generic Response Envelopes
// ---------------------------------------------------------------------------

/** Single-item success envelope returned by all non-paginated endpoints. */
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

/** Paginated list envelope returned by list endpoints. */
export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

/** One entry in an HTTP 422 validation error detail array. */
export interface ValidationErrorDetail {
  loc: (string | number)[];
  msg: string;
  type: string;
  input?: unknown;
  ctx?: Record<string, unknown>;
}

/** Normalised error thrown by the HTTP client. */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly detail?: ValidationErrorDetail[],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export interface UserResponse {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  role: string;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  role: string;
  user: UserResponse | null;
}

export interface RegisterRequest {
  full_name: string;
  email: string;
  password: string;
  phone?: string | null;
  /** default "buyer" */
  role?: string;
  agency_name?: string | null;
  license_number?: string | null;
  rera_registration_number?: string | null;
  /** default 0 */
  experience_years?: number;
  company_name?: string | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RefreshTokenRequest {
  refresh_token: string;
}

export interface BecomeAgentRequest {
  agency_name?: string | null;
  license_number?: string | null;
  rera_registration_number?: string | null;
  experience_years?: number;
  phone?: string | null;
  website?: string | null;
  description?: string | null;
}

export interface RequestOTPRequest {
  email: string;
}

export interface VerifyOTPRequest {
  email: string;
  otp: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  email: string;
  otp: string;
  new_password: string;
}

export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}

export interface GoogleAuthRequest {
  credential?: string;
  access_token?: string;
  role?: string;
}

export interface SendOTPRequest {
  /** Phone number or email address */
  identifier: string;
  /** default "login" */
  purpose?: string;
}

export interface VerifyOTPAuthRequest {
  identifier: string;
  otp: string;
  full_name?: string | null;
  /** default "buyer" */
  role?: string;
}

// ---------------------------------------------------------------------------
// Locations
// ---------------------------------------------------------------------------

export interface CountryResponse {
  id: number;
  name: string;
  iso_code: string | null;
  phone_code: string | null;
  created_at: string;
}

export interface StateResponse {
  id: number;
  country_id: number;
  name: string;
  state_code: string | null;
  created_at: string;
}

export interface CityResponse {
  id: number;
  state_id: number;
  name: string;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
}

export interface LocalityResponse {
  id: number;
  city_id: number;
  name: string;
  pincode: string | null;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
}

export interface SubLocalityResponse {
  id: number;
  locality_id: number;
  name: string;
  pincode: string | null;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
}

// ---------------------------------------------------------------------------
// Amenities
// ---------------------------------------------------------------------------

export interface AmenityResponse {
  id: number;
  name: string;
  description: string | null;
  icon: string | null;
  category: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ---------------------------------------------------------------------------
// Properties
// ---------------------------------------------------------------------------

export interface PropertyMediaResponse {
  id: number;
  property_id: number;
  media_type: string;
  url: string;
  thumbnail_url: string | null;
  title: string | null;
  sort_order: number;
  is_primary: boolean;
  created_at: string;
  updated_at: string;
}

/** Brief shape returned inside list responses. */
export interface PropertyResponse {
  id: number;
  slug: string;
  title: string;
  description: string | null;
  property_type: string;
  listing_type: string;
  status: string;
  is_verified: boolean;
  is_featured: boolean;
  is_premium: boolean;
  is_active: boolean;
  is_price_negotiable?: boolean;
price: string;
  price_per_sqft: string | null;
  maintenance_charge: string | null;
  security_deposit: string | null;
  booking_amount: string | null;
  carpet_area: string | null;
  built_up_area: string | null;
  super_built_up_area: string | null;
  plot_area: string | null;
  area_unit: string;
  bedrooms: number | null;
  bathrooms: number | null;
  balconies: number | null;
  floor_number: number | null;
  total_floors: number | null;
  furnishing_status: string | null;
  facing: string | null;
  parking_spaces: number | null;
  property_age: number | null;
  year_built: number | null;
  construction_status: string | null;
  possession_date: string | null;
  city_id: number | null;
  locality_id: number | null;
  address: string | null;
  landmark: string | null;
  pincode: string | null;
  latitude: number | null;
  longitude: number | null;
  owner_id: number | null;
  agent_id: number | null;
  builder_id: number | null;
  project_id: number | null;
  rera_number: string | null;
  ownership_type: string | null;
  rejection_reason: string | null;
  media: PropertyMediaResponse[];
  amenities: AmenityResponse[];
  city: CityResponse | null;
  locality: LocalityResponse | null;
  created_at: string;
  updated_at: string;
}

/** Extended shape with nested owner / agent / builder / project. */
export interface PropertyDetailResponse extends PropertyResponse {
  owner: UserResponse | null;
  agent: AgentResponse | null;
  builder: BuilderResponse | null;
  project: ProjectResponse | null;
  residential_details: Record<string, unknown> | null;
  commercial_details: Record<string, unknown> | null;
  plot_details: Record<string, unknown> | null;
}

export interface PropertyCreate {
  title: string;
  property_type: string;
  listing_type: string;
  price: number | string;
  description?: string | null;
  price_per_sqft?: number | null;
  maintenance_charge?: number | null;
  security_deposit?: number | null;
  booking_amount?: number | null;
  is_price_negotiable?: boolean;
  carpet_area?: number | null;
  built_up_area?: number | null;
  super_built_up_area?: number | null;
  plot_area?: number | null;
  area_unit?: string;
  bedrooms?: number | null;
  bathrooms?: number | null;
  balconies?: number | null;
  floor_number?: number | null;
  total_floors?: number | null;
  furnishing_status?: string | null;
  facing?: string | null;
  parking_spaces?: number | null;
  property_age?: number | null;
  year_built?: number | null;
  construction_status?: string | null;
  possession_date?: string | null;
  country_id?: number | null;
  state_id?: number | null;
  city_id?: number | null;
  locality_id?: number | null;
  sub_locality_id?: number | null;
  address?: string | null;
  landmark?: string | null;
  pincode?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  owner_id?: number | null;
  agent_id?: number | null;
  builder_id?: number | null;
  project_id?: number | null;
  rera_number?: string | null;
  ownership_type?: string | null;
  status?: string;
  amenity_ids?: number[];
}

export interface PropertyUpdate {
  title?: string | null;
  description?: string | null;
  price?: number | string | null;
  price_per_sqft?: number | null;
  maintenance_charge?: number | null;
  security_deposit?: number | null;
  booking_amount?: number | null;
  is_price_negotiable?: boolean | null;
  carpet_area?: number | null;
  built_up_area?: number | null;
  super_built_up_area?: number | null;
  plot_area?: number | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  balconies?: number | null;
  floor_number?: number | null;
  total_floors?: number | null;
  furnishing_status?: string | null;
  facing?: string | null;
  parking_spaces?: number | null;
  construction_status?: string | null;
  possession_date?: string | null;
  locality_id?: number | null;
  sub_locality_id?: number | null;
  address?: string | null;
  landmark?: string | null;
  pincode?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  status?: string | null;
  is_active?: boolean | null;
  rera_number?: string | null;
  ownership_type?: string | null;
}

export interface PropertyMediaCreateInput {
  media_type: string;
  url: string;
  thumbnail_url?: string | null;
  title?: string | null;
  sort_order?: number;
  is_primary?: boolean;
}

export interface PropertyAmenitiesAssignRequest {
  amenity_ids?: number[];
}

export interface PropertyListParams {
  search?: string;
  location?: string;
  city?: string;
  property_type?: string;
  listing_type?: string;
  status?: string;
  city_id?: number;
  locality_id?: number;
  state_id?: number;
  sub_locality_id?: number;
  min_price?: number;
  max_price?: number;
  bedrooms?: number;
  bathrooms?: number;
  furnishing_status?: string;
  builder_id?: number;
  project_id?: number;
  agent_id?: number;
  owner_id?: number;
  is_featured?: boolean;
  is_verified?: boolean;
  sort_by?: 'newest' | 'price_asc' | 'price_desc' | 'area_asc' | 'area_desc';
  page?: number;
  page_size?: number;
}

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------

export interface ProjectUnitResponse {
  id: number;
  project_id: number;
  name: string | null;
  configuration: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  area: string | null;
  area_unit: string | null;
  price_from: string | null;
  price_to: string | null;
  total_units: number | null;
  available_units: number | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectMediaResponse {
  id: number;
  project_id: number;
  media_type: string;
  url: string;
  thumbnail_url: string | null;
  title: string | null;
  sort_order: number;
  is_primary: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProjectResponse {
  id: number;
  slug: string | null;
  name: string;
  builder_id: number;
  project_type: string;
  status: string;
  description: string | null;
  price_from: string | null;
  price_to: string | null;
  total_units: number | null;
  total_towers: number | null;
  possession_date: string | null;
  country_id: number | null;
  state_id: number | null;
  city_id: number | null;
  locality_id: number | null;
  address: string | null;
  landmark: string | null;
  pincode: string | null;
  latitude: number | null;
  longitude: number | null;
  rera_number: string | null;
  media?: ProjectMediaResponse[];
  amenities?: AmenityResponse[];
  city?: CityResponse | null;
  locality?: LocalityResponse | null;
  builder?: BuilderResponse | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectDetailResponse extends ProjectResponse {
  units: ProjectUnitResponse[];
  media: ProjectMediaResponse[];
  amenities: AmenityResponse[];
}

export interface ProjectCreate {
  builder_id: number;
  name: string;
  project_type: string;
  status: string;
  description?: string | null;
  price_from?: number | null;
  price_to?: number | null;
  total_units?: number | null;
  total_towers?: number | null;
  possession_date?: string | null;
  country_id?: number | null;
  state_id?: number | null;
  city_id?: number | null;
  locality_id?: number | null;
  address?: string | null;
  landmark?: string | null;
  pincode?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  rera_number?: string | null;
}

export interface ProjectListParams {
  search?: string;
  builder_id?: number;
  city_id?: number;
  locality_id?: number;
  status?: string;
  project_type?: string;
  min_price?: number;
  max_price?: number;
  sort_by?: string;
  page?: number;
  page_size?: number;
}

// ---------------------------------------------------------------------------
// Agents
// ---------------------------------------------------------------------------

export interface AgentResponse {
  id: number;
  user_id: number;
  agency_name: string | null;
  company_name?: string | null;
  description: string | null;
  license_number: string | null;
  experience_years: number;
  profile_image: string | null;
  verification_status: string;
  verification_document?: string | null;
  rera_registration_number: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  is_featured: boolean;
  is_active: boolean;
  active_listings_count?: number;
  total_leads_count?: number;
  rating?: number | null;
  reviews_count?: number;
  user?: UserResponse | null;
  created_at: string;
  updated_at: string;
}

export interface AgentProfileCreate {
  agency_name?: string | null;
  description?: string | null;
  license_number?: string | null;
  experience_years?: number;
  rera_registration_number?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
}

export interface AgentUpdate {
  agency_name?: string | null;
  description?: string | null;
  license_number?: string | null;
  experience_years?: number | null;
  rera_registration_number?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  profile_image?: string | null;
}

export interface AgentBulkPropertyCreate {
  properties: PropertyCreate[];
}

export interface AgentBulkPropertyResponse {
  created_count: number;
  properties: PropertyResponse[];
}

export interface AgentListParams {
  search?: string;
  is_active?: boolean;
  is_featured?: boolean;
  verification_status?: string;
  page?: number;
  page_size?: number;
}

export interface AgentPropertyListParams {
  status?: string;
  page?: number;
  page_size?: number;
}

// ---------------------------------------------------------------------------
// Builders
// ---------------------------------------------------------------------------

export interface BuilderResponse {
  id: number;
  user_id: number | null;
  company_name: string;
  description: string | null;
  website: string | null;
  email: string | null;
  phone: string | null;
  logo: string | null;
  license_number: string | null;
  rera_registration_number: string | null;
  established_year: number | null;
  verification_status: string;
  verification_document?: string | null;
  is_featured: boolean;
  is_active: boolean;
  projects_count?: number;
  created_at: string;
  updated_at: string;
}

export interface BuilderUpdate {
  company_name?: string | null;
  description?: string | null;
  website?: string | null;
  email?: string | null;
  phone?: string | null;
  license_number?: string | null;
  rera_registration_number?: string | null;
  established_year?: number | null;
  logo?: string | null;
}

export interface BuilderListParams {
  search?: string;
  is_active?: boolean;
  is_featured?: boolean;
  verification_status?: string;
  page?: number;
  page_size?: number;
}

// ---------------------------------------------------------------------------
// Inquiries
// ---------------------------------------------------------------------------

export interface InquiryResponse {
  id: number;
  user_id: number;
  property_id: number | null;
  project_id: number | null;
  agent_id: number | null;
  builder_id: number | null;
  name: string | null;
  email: string | null;
  phone: string | null;
  message: string | null;
  status: string;
  source: string | null;
  is_admin_approved: boolean;
  admin_notes: string | null;
  property: PropertyResponse | null;
  agent: AgentResponse | null;
  created_at: string;
  updated_at: string;
}

export interface InquiryCreate {
  property_id?: number | null;
  project_id?: number | null;
  agent_id?: number | null;
  builder_id?: number | null;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  message?: string | null;
  source?: string | null;
}

export interface InquiryUpdate {
  status?: string;
  message?: string | null;
}

export interface InquiryAdminActionRequest {
  admin_notes?: string | null;
}

export interface AdminInquiryListParams {
  status?: string;
  is_admin_approved?: boolean;
  page?: number;
  page_size?: number;
}

// ---------------------------------------------------------------------------
// Visits
// ---------------------------------------------------------------------------

export interface VisitResponse {
  id: number;
  user_id: number;
  property_id: number;
  requested_date: string;
  confirmed_date: string | null;
  status: string;
  user_notes: string | null;
  agent_notes: string | null;
  cancellation_reason: string | null;
  property: PropertyResponse | null;
  user: UserResponse | null;
  created_at: string;
  updated_at: string;
}

export interface VisitListResponse {
  items: VisitResponse[];
  total: number;
}

export interface VisitCreate {
  property_id: number;
  /** ISO datetime string e.g. "2026-10-01T10:00:00" */
  requested_date: string;
  user_notes?: string | null;
}

export interface VisitStatusUpdate {
  status: string;
  confirmed_date?: string | null;
  agent_notes?: string | null;
  cancellation_reason?: string | null;
}

// ---------------------------------------------------------------------------
// Reports
// ---------------------------------------------------------------------------

export interface ReportResponse {
  id: number;
  reporter_id: number;
  property_id: number | null;
  agent_id: number | null;
  builder_id: number | null;
  reported_user_id: number | null;
  reason: string;
  description: string | null;
  status: string;
  admin_notes: string | null;
  resolved_by: number | null;
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReportCreate {
  reason: string;
  property_id?: number | null;
  agent_id?: number | null;
  builder_id?: number | null;
  reported_user_id?: number | null;
  description?: string | null;
}

export interface ReportResolveRequest {
  admin_notes?: string | null;
}

export interface AdminReportListParams {
  status?: string;
  reason?: string;
  property_id?: number;
  agent_id?: number;
  page?: number;
  page_size?: number;
}

// ---------------------------------------------------------------------------
// Favorites
// ---------------------------------------------------------------------------

export interface FavoriteCreate {
  property_id: number;
}

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------

export interface UserUpdate {
  full_name?: string | null;
  phone?: string | null;
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

export interface VerificationUpdateRequest {
  /** default "VERIFIED" */
  verification_status?: string;
}

export interface PropertyRejectRequest {
  reason?: string | null;
}

export interface AdminUserListParams {
  role?: string;
  is_active?: boolean;
  is_verified?: boolean;
  search?: string;
  page?: number;
  page_size?: number;
}

export interface AdminPropertyListParams {
  status?: string;
  property_type?: string;
  listing_type?: string;
  agent_id?: number;
  builder_id?: number;
  owner_id?: number;
  is_verified?: boolean;
  search?: string;
  page?: number;
  page_size?: number;
}

export interface PlatformSettingsResponse {
  official_inquiry_phone: string | null;
  updated_at?: string | null;
}

export interface PlatformSettingsUpdateRequest {
  official_inquiry_phone: string | null;
}

export interface AdminMeResponse {
  id: number;
  user_id: number;
  full_name: string;
  email: string;
  phone: string | null;
  admin_level: string;
  department: string | null;
  is_active: boolean;
  is_super_admin: boolean;
  last_login_at: string | null;
  created_at: string;
}

export interface SubadminResponse {
  id: number;
  user_id: number;
  full_name: string;
  email: string;
  phone: string | null;
  admin_level: string;
  department: string | null;
  is_active: boolean;
  is_super_admin: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SubadminCreateRequest {
  full_name: string;
  email: string;
  password: string;
  phone?: string | null;
  department?: string | null;
  admin_level?: 'SUB_ADMIN' | 'MODERATOR';
}

export interface SubadminUpdateRequest {
  full_name?: string | null;
  department?: string | null;
  admin_level?: 'SUB_ADMIN' | 'MODERATOR';
  is_active?: boolean;
}
