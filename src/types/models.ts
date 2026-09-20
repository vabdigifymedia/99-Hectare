// ============================================================================
// 99 HECTARES — FRONTEND DATA MODELS & TYPE SPECIFICATIONS
// Derived directly from FRONTEND_FIELD_SPECIFICATION_AND_ROLES_GUIDE.md
// ============================================================================

export type UserRole = 'buyer' | 'seller' | 'agent' | 'builder' | 'admin';

export interface User {
  id: number;
  full_name: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  is_active: boolean;
  is_verified: boolean;
  avatar_url?: string;
  bio?: string;
  created_at: string;
  updated_at: string;
}

export type AgentVerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED';
export type VerificationStatus = AgentVerificationStatus;

export interface Agent {
  id: number;
  user_id: number;
  agency_name: string;
  company_name?: string;
  description?: string;
  license_number?: string;
  experience_years: number;
  profile_image?: string;
  verification_status: AgentVerificationStatus;
  verification_document?: string;
  rera_registration_number?: string;
  rera_number?: string;
  office_address?: string;
  bio?: string;
  logo_url?: string;
  subscription_plan?: string;
  listings_count?: number;
  phone: string;
  email: string;
  website?: string;
  is_featured: boolean;
  is_active: boolean;
  active_listings_count?: number;
  total_leads_count?: number;
  rating?: number;
  reviews_count?: number;
  review_count?: number;
}

export type AdminLevel = 'MODERATOR' | 'SUPER_ADMIN';

export interface AdminProfile {
  id: number;
  user_id: number;
  admin_level: AdminLevel;
  department?: string;
  is_active: boolean;
  last_login_at?: string | null;
}

export interface AdminActionLog {
  id: number;
  admin_id: number;
  admin_name: string;
  action: 'APPROVE_PROPERTY' | 'REJECT_PROPERTY' | 'VERIFY_AGENT' | 'REJECT_AGENT' | 'SUSPEND_AGENT' | 'RESOLVE_REPORT' | 'REJECT_REPORT' | 'APPROVE_INQUIRY' | 'REJECT_INQUIRY' | 'UPDATE_USER_STATUS' | 'UPDATE_PLAN';
  entity_type: 'property' | 'agent' | 'builder' | 'report' | 'inquiry' | 'user' | 'subscription';
  entity_id: number;
  description: string;
  details?: string;
  ip_address: string;
  created_at: string;
}

// ----------------------------------------------------------------------------
// Property Entities
// ----------------------------------------------------------------------------

export type PropertyType = 'apartment' | 'villa' | 'plot' | 'house' | 'commercial' | 'project';
export type ListingType = 'sell' | 'rent' | 'lease';
export type PropertyStatus = 
  | 'DRAFT' 
  | 'PENDING_VERIFICATION' 
  | 'PENDING_APPROVAL'
  | 'APPROVED' 
  | 'REJECTED' 
  | 'PUBLISHED' 
  | 'ACTIVE' 
  | 'SOLD' 
  | 'RENTED' 
  | 'EXPIRED' 
  | 'ARCHIVED';

export type AreaUnit = 'SQFT' | 'SQYD' | 'SQM' | 'ACRES' | 'HECTARE';
export type FurnishingStatus = 'unfurnished' | 'semi-furnished' | 'fully-furnished';
export type DirectionFacing = 'North' | 'South' | 'East' | 'West' | 'North-East' | 'North-West' | 'South-East' | 'South-West';
export type ConstructionStatus = 'ready_to_move' | 'under_construction';

export interface ResidentialPropertyDetails {
  servant_room: boolean;
  study_room: boolean;
  pooja_room: boolean;
  store_room: boolean;
  other_room?: string | null;
  electricity_available: boolean;
  water_supply?: 'Corporation' | 'Borewell' | 'Both' | null;
  gas_pipeline: boolean;
}

export interface CommercialPropertyDetails {
  commercial_sub_type?: 'Office' | 'Retail Shop' | 'Showroom' | 'Warehouse' | null;
  washrooms?: number | null;
  conference_rooms?: number | null;
  cabins?: number | null;
  pantry: boolean;
  reception_area: boolean;
  power_backup: boolean;
}

export interface PlotPropertyDetails {
  plot_length?: number;
  plot_width?: number;
  road_width?: number;
  boundary_wall: boolean;
  corner_plot: boolean;
  gated_community: boolean;
}

export interface Property {
  id: number;
  slug: string;
  title: string;
  description?: string;
  property_type: PropertyType;
  listing_type: ListingType;
  status: PropertyStatus;
  is_verified: boolean;
  is_featured: boolean;
  is_premium: boolean;
  is_active: boolean;
  user_id?: number;

  // Pricing
  price: number;
  price_per_sqft?: number;
  maintenance_charge?: number;
  security_deposit?: number;
  booking_amount?: number;
  is_price_negotiable: boolean;

  // Area & Space
  carpet_area?: number;
  built_up_area?: number;
  super_built_up_area?: number;
  plot_area?: number;
  area_unit: AreaUnit;

  // Configuration
  bedrooms?: number;
  bathrooms?: number;
  balconies?: number;
  floor_number?: number;
  total_floors?: number;
  furnishing_status?: FurnishingStatus;
  facing?: DirectionFacing;
  parking_spaces?: number;
  property_age?: number;
  year_built?: number;
  construction_status?: ConstructionStatus;
  possession_date?: string;

  // Location Hierarchy
  country_id?: number;
  state_id?: number;
  city_id?: number;
  locality_id?: number;
  sub_locality_id?: number;
  country_name?: string;
  state_name?: string;
  city_name: string;
  locality_name: string;
  sub_locality_name?: string;
  address?: string;
  landmark?: string;
  pincode?: string;
  latitude?: number;
  longitude?: number;

  // Ownership & Legal
  owner_id?: number;
  agent_id?: number;
  builder_id?: number;
  project_id?: number;
  agent_name?: string;
  agent_phone?: string;
  builder_name?: string;
  rera_number?: string;
  ownership_type?: string;
  amenity_ids: number[];

  // Rejection & Review
  rejection_reason?: string;

  // Sub-details
  residential_details?: ResidentialPropertyDetails;
  commercial_details?: CommercialPropertyDetails;
  plot_details?: PlotPropertyDetails;

  // Primary Image & Gallery shortcuts
  cover_image: string;
  gallery_images: string[];
  created_at: string;
  updated_at: string;
}

// ----------------------------------------------------------------------------
// Media & Legal Documents
// ----------------------------------------------------------------------------

export type MediaType = 'IMAGE' | 'VIDEO' | 'FLOOR_PLAN' | 'BROCHURE' | 'VIRTUAL_TOUR';

export interface PropertyMedia {
  id: number;
  property_id: number;
  media_type: MediaType;
  url: string;
  thumbnail_url?: string;
  title?: string;
  sort_order: number;
  is_primary: boolean;
}

export type DocumentType = 'title_deed' | 'rera_certificate' | 'occupancy_certificate' | 'tax_receipt' | 'other';
export type DocumentVerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export interface PropertyDocument {
  id: number;
  property_id: number;
  document_type: DocumentType;
  document_url: string;
  verification_status: DocumentVerificationStatus;
  remarks?: string;
}

// ----------------------------------------------------------------------------
// Inquiries & Lead Gatekeeper Flow
// ----------------------------------------------------------------------------

export type InquiryStatus = 
  | 'NEW' 
  | 'CONTACTED' 
  | 'INTERESTED' 
  | 'VISITED' 
  | 'CONVERTED' 
  | 'CLOSED' 
  | 'CANCELLED' 
  | 'APPROVED' 
  | 'REJECTED' 
  | 'PENDING_APPROVAL';

export interface Inquiry {
  id: number;
  user_id: number;
  property_id?: number;
  project_id?: number;
  agent_id?: number;
  builder_id?: number;
  property_title?: string;
  project_name?: string;
  agent_name?: string;
  builder_name?: string;

  // Contact Info (Masked for Agents until is_admin_approved == true)
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  message?: string | null;

  status: InquiryStatus;
  source?: string;

  // Gatekeeper flag
  is_admin_approved: boolean;
  admin_notes?: string | null;
  created_at: string;
}

// ----------------------------------------------------------------------------
// Site Visits
// ----------------------------------------------------------------------------

export type VisitStatus = 'REQUESTED' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'RESCHEDULED';
export type SiteVisitStatus = VisitStatus;

export interface Visit {
  id: number;
  user_id: number;
  user_name?: string;
  user_phone?: string;
  property_id: number;
  property_title: string;
  property_location: string;
  agent_id?: number;
  agent_name?: string;
  requested_date: string;
  visit_date?: string;
  time_slot?: string;
  confirmed_date?: string | null;
  status: VisitStatus;
  user_notes?: string;
  agent_notes?: string;
  cancellation_reason?: string;
  created_at: string;
}

export type SiteVisit = Visit;

// ----------------------------------------------------------------------------
// Reviews & Ratings
// ----------------------------------------------------------------------------

export interface Review {
  id: number;
  user_id: number;
  user_name: string;
  agent_id?: number;
  builder_id?: number;
  agent_name?: string;
  builder_name?: string;
  title?: string;
  status?: string;
  rating: number; // 1 to 5
  comment?: string;
  is_verified: boolean;
  is_published: boolean;
  created_at: string;
}

// ----------------------------------------------------------------------------
// Reports & Complaints
// ----------------------------------------------------------------------------

export type ReportReason = 'FAKE_LISTING' | 'WRONG_PRICE' | 'SOLD_ALREADY' | 'FRAUD' | 'UNRESPONSIVE_AGENT' | 'OTHER';
export type ReportStatus = 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'REJECTED';

export interface Report {
  id: number;
  reporter_id: number;
  reported_by?: number;
  reporter_name: string;
  property_id?: number;
  property_title?: string;
  reported_property_title?: string;
  agent_id?: number;
  agent_name?: string;
  builder_id?: number;
  reported_user_id?: number;
  reason: ReportReason;
  description?: string;
  status: ReportStatus;
  admin_notes?: string | null;
  resolution_notes?: string;
  resolved_by?: number | null;
  resolved_at?: string | null;
  created_at: string;
}

// ----------------------------------------------------------------------------
// Subscriptions & Monetization
// ----------------------------------------------------------------------------

export interface SubscriptionPlan {
  id: number;
  name: string;
  description: string;
  price: number;
  duration_days: number;
  max_listings: number;
  max_inquiries: number;
  max_saved_searches: number;
  featured_listing_allowed: boolean;
  featured_listings?: number;
  features?: string[];
  priority_support: boolean;
  is_active: boolean;
}

export interface UserSubscription {
  id: number;
  user_id: number;
  plan_id: number;
  plan_name: string;
  start_date: string;
  end_date: string;
  status: 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
  auto_renew: boolean;
  remaining_inquiries: number;
  remaining_listings: number;
}

// ----------------------------------------------------------------------------
// Payments & Transactions
// ----------------------------------------------------------------------------

export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED' | 'COMPLETED';
export type PaymentMethod = 'UPI' | 'CREDIT_CARD' | 'DEBIT_CARD' | 'NETBANKING' | 'CARD' | 'UPI / NetBanking' | string;

export interface Payment {
  id: number;
  user_id: number;
  agent_id?: number;
  user_name?: string;
  subscription_id?: number;
  amount: number;
  currency: string;
  payment_gateway?: 'RAZORPAY' | 'STRIPE';
  gateway_payment_id?: string;
  gateway_order_id?: string;
  transaction_id?: string;
  description?: string;
  status: PaymentStatus;
  payment_method?: PaymentMethod;
  created_at: string;
}

// ----------------------------------------------------------------------------
// Saved Searches & Favorites
// ----------------------------------------------------------------------------

export interface SavedSearch {
  id: number;
  user_id: number;
  name: string;
  city_id?: number;
  locality_id?: number;
  city_name?: string;
  locality_name?: string;
  property_type?: string;
  listing_type?: string;
  min_price?: number;
  max_price?: number;
  min_area?: number;
  max_area?: number;
  bedrooms?: number;
  furnishing_status?: string;
  filters?: Record<string, any>;
  notify_new_listings: boolean;
  is_active: boolean;
  matching_count: number;
  created_at: string;
}

export interface Favorite {
  id: number;
  user_id: number;
  property_id: number;
  created_at: string;
}

// ----------------------------------------------------------------------------
// In-App Notifications
// ----------------------------------------------------------------------------

export type NotificationType = 'VISIT' | 'INQUIRY' | 'PROPERTY' | 'SYSTEM';

export interface AppNotification {
  id: number;
  user_id: number;
  title: string;
  message: string;
  body?: string;
  type?: string;
  notification_type: NotificationType;
  is_read: boolean;
  action_url?: string;
  created_at: string;
}

// ----------------------------------------------------------------------------
// Locations Hierarchy
// ----------------------------------------------------------------------------

export interface Country {
  id: number;
  name: string;
  iso_code: string;
  phone_code: string;
}

export interface StateLocation {
  id: number;
  country_id: number;
  name: string;
  state_code: string;
}

export interface CityLocation {
  id: number;
  state_id: number;
  state_name?: string;
  name: string;
  slug?: string;
  latitude?: number;
  longitude?: number;
}

export interface LocalityLocation {
  id: number;
  city_id: number;
  city_name?: string;
  name: string;
  slug?: string;
  pincode: string;
  latitude?: number;
  longitude?: number;
}

export interface SubLocalityLocation {
  id: number;
  locality_id: number;
  name: string;
  pincode?: string;
  latitude?: number;
  longitude?: number;
}

// ----------------------------------------------------------------------------
// Amenities
// ----------------------------------------------------------------------------

export type AmenityCategory = 'Sports' | 'Safety & Security' | 'Convenience' | 'Eco-friendly';

export interface Amenity {
  id: number;
  name: string;
  category: AmenityCategory;
  description?: string;
  icon: string;
  is_active: boolean;
}

// ----------------------------------------------------------------------------
// Builders & Projects
// ----------------------------------------------------------------------------

export interface Builder {
  id: number;
  company_name: string;
  description?: string;
  website?: string;
  email?: string;
  phone?: string;
  logo?: string;
  license_number?: string;
  rera_registration_number?: string;
  verification_status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  verification_document?: string;
  established_year: number;
  is_featured: boolean;
  is_active: boolean;
  projects_count?: number;
}

export interface Project {
  id: number;
  slug: string;
  name: string;
  builder_id: number;
  builder_name: string;
  project_type: 'residential' | 'commercial' | 'township';
  status: 'upcoming' | 'under_construction' | 'ready_to_move' | 'completed';
  price_from: number;
  price_to: number;
  total_units: number;
  total_towers: number;
  possession_date: string;
  country_id?: number;
  state_id?: number;
  city_id?: number;
  locality_id?: number;
  city_name: string;
  locality_name: string;
  address: string;
  landmark?: string;
  pincode: string;
  latitude?: number;
  longitude?: number;
  rera_number: string;
  image: string;
  gallery: string[];
  description: string;
  amenities: string[];
}

export interface ProjectUnit {
  id: number;
  project_id: number;
  name: string;
  configuration: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  area_unit: AreaUnit;
  price_from: number;
  price_to: number;
  total_units: number;
  available_units: number;
}
