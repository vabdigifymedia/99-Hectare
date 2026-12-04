import { PropertyMode } from '../types';

export type MarketplaceRoute = 
  | 'home' 
  | 'buy' 
  | 'rent' 
  | 'projects' 
  | 'commercial' 
  | 'land' 
  | 'property' 
  | 'insights'
  | 'project-detail'
  | 'builder-detail'
  | 'location-detail'
  | 'agent-detail'
  | 'login'
  | 'agent-login'
  | 'admin'
  | 'dashboard'
  | 'agent-dashboard'
  | 'admin-dashboard'
  | 'not-found';

export type CommercialType = 'Office' | 'Shop' | 'Showroom' | 'Warehouse' | 'Industrial' | 'Commercial Building' | 'SCO Plot';
export type LandType = 'Residential Plot' | 'Agricultural Land' | 'Commercial Land' | 'Farmhouse Plot' | 'Industrial Land';
export type ResidentialType = 'Apartment' | 'Villa' | 'Independent House' | 'Plot' | 'Builder Floor' | 'Studio' | 'Penthouse';

export type ViewMode = 'grid' | 'list' | 'map';

export type SortOption = 
  | 'relevance' 
  | 'newest' 
  | 'price_asc' 
  | 'price_desc' 
  | 'area_asc' 
  | 'area_desc';

export interface FloorPlanDimension {
  room: string;
  size: string;
  area: string;
}

export interface FloorPlanItem {
  id: string;
  name?: string;
  bhk: string;
  builtUpArea?: string;
  carpetArea?: string;
  area?: string;
  dimensions?: string | FloorPlanDimension[];
  facing?: string;
  price?: string;
  priceEstimate?: string;
  image: string;
  bedrooms?: number;
  bathrooms?: number;
  balconies?: number;
  roomsDescription?: string[];
}

export interface PropertyDocument {
  id: string;
  title: string;
  type: string;
  size: string;
  fileSize?: string;
  status: 'Available' | 'Verified' | 'Pending';
  url: string;
  fileUrl?: string;
  verifiedBy?: string;
}

export interface PropertyAgent {
  name: string;
  role: string;
  agency: string;
  verified: boolean;
  rating: number;
  reviewsCount: number;
  activeListings: number;
  propertiesListed?: number;
  responseTime: string;
  phone: string;
  whatsapp: string;
  avatar: string;
  experienceYears?: number;
}

export interface PropertyReview {
  id: string;
  author: string;
  avatar?: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  helpfulCount: number;
  verifiedResident: boolean;
  userType?: 'Resident Owner' | 'Tenant' | 'Investor';
  tag?: string;
}

export interface NearbyPlace {
  category: 'Metro' | 'School' | 'Hospital' | 'Mall' | 'Airport' | 'Highway' | 'IT Park' | string;
  name: string;
  distance: string;
  time: string;
  icon?: string;
}

export interface PriceTrendPoint {
  year: string;
  pricePerSqFt: number;
  localityAvg: number;
}

export interface PriceInsightData {
  propertyPrice: number;
  priceDisplay: string;
  pricePerSqFt: string;
  numericPricePerSqFt: number;
  localityAverage: string;
  numericLocalityAverage: number;
  growth1Yr: string;
  growth3Yr: string;
  investmentScore: number;
  trend: PriceTrendPoint[];
  historicalPrices?: { year: string; price: number }[];
}

export interface DetailedProperty extends MarketplaceProperty {
  carpetArea?: number;
  carpetAreaDisplay?: string;
  pricePerSqft?: string;
  numericPricePerSqft?: number;
  totalFloors?: number;
  floorNumber?: string;
  ownership?: 'Freehold' | 'Leasehold' | 'Power of Attorney';
  balconies?: number;
  waterSupply?: string;
  powerBackup?: string;
  overlooking?: string;
  subLocation?: string;
  aboutParagraphs?: string[];
  featuresGrid?: { label: string; value: string }[];
  floorPlans?: FloorPlanItem[];
  galleryCategories?: {
    category: 'All' | 'Exterior' | 'Living Room' | 'Bedroom' | 'Kitchen' | 'Bathroom' | 'Amenities' | 'View' | string;
    images: string[];
  }[];
  virtualTourUrl?: string;
  documents?: PropertyDocument[];
  agent?: PropertyAgent;
  reviews?: PropertyReview[];
  nearbyPlaces?: NearbyPlace[];
  priceInsight?: PriceInsightData;
}

export interface MarketplaceProperty {
  id: string;
  slug: string;
  title: string;
  description: string;
  propertyType: ResidentialType | CommercialType | LandType | string;
  listingType: 'sale' | 'rent' | 'project' | 'commercial' | 'land';
  status: 'Ready to Move' | 'Under Construction' | 'New Launch' | 'Upcoming';
  price: number; // in Rupees, e.g., 12500000 (1.25 Cr) or 45000 (45k/mo)
  priceDisplay: string;
  pricePerSqFt?: string;
  area: number; // in sq.ft or sq.yd
  areaUnit: 'sq.ft' | 'sq.yd' | 'acres';
  areaDisplay: string;
  bhk?: number | string; // e.g. 1, 2, 3, 4, 5+
  bathrooms?: number;
  parking?: number;
  location: string;
  locality: string;
  city: string;
  state: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  images: string[];
  amenities: string[];
  features?: string[];
  postedBy: 'Owner' | 'Agent' | 'Builder';
  verified: boolean;
  featured: boolean;
  reraApproved?: boolean;
  reraId?: string;
  furnishing?: 'Unfurnished' | 'Semi-Furnished' | 'Fully Furnished';
  facing?: 'North' | 'South' | 'East' | 'West' | 'North-East' | 'North-West' | 'South-East' | 'South-West';
  floor?: string;
  totalFloors?: number;
  ageOfProperty?: '0-1 Years' | '1-5 Years' | '5-10 Years' | '10+ Years';
  roadAccessWidth?: string; // for Land
  ownershipType?: 'Freehold' | 'Leasehold' | 'Power of Attorney'; // for Land
  commercialUse?: string; // for Commercial
  builderName?: string;
  possessionDate?: string;
  createdAt: string;
  distanceKm?: number;
  distanceDisplay?: string;
}

export interface MarketplaceProject {
  id: string;
  slug: string;
  name: string;
  builder: string;
  location: string;
  locality: string;
  city: string;
  state: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  priceRange: string;
  minPrice: number;
  maxPrice: number;
  configurations: string[]; // e.g. ['2 BHK', '3 BHK', '4 BHK']
  possession: string;
  status: 'New Launch' | 'Under Construction' | 'Ready to Move' | 'Upcoming';
  reraApproved: boolean;
  reraId: string;
  image: string;
  gallery: string[];
  description: string;
  totalTowers?: string;
  totalUnits?: string;
  landArea?: string;
  highlightPoints: string[];
  amenities: string[];
  postedBy?: 'Builder';
  featured?: boolean;
  verified?: boolean;
  createdAt: string;
  distanceKm?: number;
  distanceDisplay?: string;
}

export interface MarketplaceFilterState {
  route: MarketplaceRoute;
  location: string;
  query: string;
  transactionType: 'Buy' | 'Rent';
  minPrice: number | null;
  maxPrice: number | null;
  bhk: string[]; // ['1 BHK', '2 BHK', etc.]
  propertyTypes: string[];
  minArea: number | null;
  maxArea: number | null;
  status: string[]; // ['Ready to Move', 'Under Construction', etc.]
  amenities: string[];
  postedBy: string[]; // ['Owner', 'Agent', 'Builder']
  categoryTab: string; // e.g. 'All', 'Apartments', 'Villas', etc.
  
  // More filters
  bathrooms: string[];
  parking: string[];
  furnishing: string[];
  facing: string[];
  floor: string[];
  ageOfProperty: string[];
  reraApprovedOnly: boolean;

  // For Projects
  builder?: string;
}
