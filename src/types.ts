export type PropertyMode = 'Buy' | 'Rent' | 'Projects' | 'Commercial' | 'Land';
export type PropertyType = 'Apartment' | 'Villa' | 'Plot' | 'Commercial' | 'Penthouse';

export interface Property {
  id: string;
  slug?: string;
  title: string;
  location: string;
  city: string;
  priceDisplay: string;
  numericPriceLakhs?: number;
  price?: number;
  area: string;
  bhk?: string;
  baths?: number;
  parking?: number;
  type: PropertyType;
  status: 'Ready to Move' | 'Under Construction' | 'New Launch';
  mode: PropertyMode;
  image: string;
  gallery?: string[];
  galleryImages?: string[];
  featured?: boolean;
  isFeatured?: boolean;
  freehold?: boolean;
  gated?: boolean;
  description: string;
  amenities: string[];
  builder?: string;
  developer?: string;
  possession?: string;
  reraApproved?: boolean;
  reraId?: string;
  furnishing?: 'Unfurnished' | 'Semi-Furnished' | 'Fully Furnished';
  latitude?: number;
  longitude?: number;
  coordinates?: { lat: number; lng: number };
  distanceKm?: number;
  distanceDisplay?: string;
}

export interface BuilderProject {
  id: string;
  name: string;
  builder: string;
  location: string;
  city: string;
  priceRange: string;
  configurations: string;
  possession: string;
  reraApproved: boolean;
  reraId: string;
  image: string;
  gallery?: string[];
  description: string;
  totalTowers?: string;
  landArea?: string;
  highlightPoints?: string[];
  reraNumber?: string;
  latitude?: number;
  longitude?: number;
  coordinates?: { lat: number; lng: number };
  distanceKm?: number;
  distanceDisplay?: string;
}

export interface CitySpotlight {
  id: string;
  name: string;
  state: string;
  propertiesCount: string;
  avgPrice: string;
  newProjectsCount: string;
  image: string;
  popularTypes: string[];
  description: string;
  growthRate: string;
  topLocalities: string[];
}

export interface FilterState {
  mode: PropertyMode;
  query: string;
  propertyType: string;
  budget: string;
  bhk: string;
  city?: string;
}

export interface LocalityGuide {
  id: string;
  title: string;
  city: string;
  summary?: string;
  description?: string;
  priceAppreciation: string;
  connectivity: string;
  socialInfra: string;
  keyHighlights: string[];
  highlights?: string[];
  image?: string;
}

export interface AuthUser {
  name: string;
  email?: string;
  phone?: string;
  role?: 'user' | 'agent' | 'admin';
  agency?: string;
}
