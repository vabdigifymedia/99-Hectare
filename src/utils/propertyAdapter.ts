import type {
  PropertyResponse,
  PropertyDetailResponse,
  ProjectResponse,
  ProjectDetailResponse,
  CityResponse,
  LocalityResponse,
  BuilderResponse,
} from '../api/types';
import type { DetailedProperty, MarketplaceProperty, MarketplaceProject } from '../types/marketplace';
import type { Property as HomeProperty, BuilderProject as HomeBuilderProject } from '../types';
import type { Property as ModelProperty } from '../types/models';

export const DEFAULT_PROPERTY_IMAGE =
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80';

export const DEFAULT_PROJECT_IMAGE =
  'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1800&auto=format&fit=crop&q=85';

export function formatPriceDisplay(price: string | number, listingType?: string): string {
  const priceValue = typeof price === 'number' ? price : parseFloat(String(price));
  if (isNaN(priceValue)) return 'Price on Request';
  if ((listingType || '').toLowerCase() === 'rent') {
    return `₹ ${priceValue.toLocaleString('en-IN')} / mo`;
  }
  if (priceValue >= 10000000) {
    return `₹ ${(priceValue / 10000000).toFixed(2)} Cr`;
  }
  if (priceValue >= 100000) {
    return `₹ ${(priceValue / 100000).toFixed(2)} Lakh`;
  }
  return `₹ ${priceValue.toLocaleString('en-IN')}`;
}

function parseArea(value: string | null | undefined): number {
  if (value === null || value === undefined || value === '') return 0;
  const num = parseFloat(value);
  return isNaN(num) ? 0 : num;
}

function normalizeAreaUnit(unit: string | undefined): 'sq.ft' | 'sq.yd' | 'acres' {
  const u = (unit || 'SQFT').toUpperCase();
  if (u === 'SQFT' || u === 'SQ.FT' || u === 'SQFT.') return 'sq.ft';
  if (u === 'SQ.YD' || u === 'SQYD' || u === 'SQ.YARDS') return 'sq.yd';
  if (u === 'ACRE' || u === 'ACRES') return 'acres';
  return 'sq.ft';
}

function mapListingType(backendValue: string | undefined): 'sale' | 'rent' | 'project' | 'commercial' | 'land' {
  const v = (backendValue || '').toLowerCase();
  if (v === 'rent' || v === 'lease') return 'rent';
  if (v === 'commercial') return 'commercial';
  if (v === 'land' || v === 'plot') return 'land';
  return 'sale';
}

function mapStatus(backendValue: string | undefined): 'Ready to Move' | 'Under Construction' | 'New Launch' | 'Upcoming' {
  const v = (backendValue || '').toLowerCase();
  if (v === 'ready_to_move' || v === 'ready to move' || v === 'active' || v === 'approved') return 'Ready to Move';
  if (v === 'under_construction' || v === 'under construction') return 'Under Construction';
  if (v === 'new_launch' || v === 'new launch') return 'New Launch';
  if (v === 'upcoming') return 'Upcoming';
  return 'Ready to Move';
}

function mapFurnishing(backendValue: string | null | undefined): 'Unfurnished' | 'Semi-Furnished' | 'Fully Furnished' | undefined {
  if (!backendValue) return undefined;
  const v = backendValue.toLowerCase();
  if (v.includes('fully')) return 'Fully Furnished';
  if (v.includes('semi')) return 'Semi-Furnished';
  if (v.includes('unfurnished') || v === 'empty') return 'Unfurnished';
  return undefined;
}

function mapFacing(backendValue: string | null | undefined): 'North' | 'South' | 'East' | 'West' | 'North-East' | 'North-West' | 'South-East' | 'South-West' | undefined {
  if (!backendValue) return undefined;
  const v = backendValue.toLowerCase().replace(/[^a-z-]/g, '');
  const facingMap: Record<string, 'North' | 'South' | 'East' | 'West' | 'North-East' | 'North-West' | 'South-East' | 'South-West'> = {
    'north': 'North',
    'south': 'South',
    'east': 'East',
    'west': 'West',
    'north-east': 'North-East',
    'north-west': 'North-West',
    'south-east': 'South-East',
    'south-west': 'South-West',
  };
  return facingMap[v];
}

function mapOwnership(backendValue: string | null | undefined): 'Freehold' | 'Leasehold' | 'Power of Attorney' | undefined {
  if (!backendValue) return undefined;
  const v = backendValue.toLowerCase();
  if (v.includes('freehold')) return 'Freehold';
  if (v.includes('leasehold')) return 'Leasehold';
  if (v.includes('power')) return 'Power of Attorney';
  return undefined;
}

export function mapPropertyResponseToMarketplace(res: PropertyResponse): MarketplaceProperty {
  const priceNum = typeof res.price === 'string' ? parseFloat(res.price) : (res.price || 0);
  const carpetAreaNum = parseArea(res.carpet_area);
  const builtUpAreaNum = parseArea(res.built_up_area);
  const superBuiltUpAreaNum = parseArea(res.super_built_up_area);
  const plotAreaNum = parseArea(res.plot_area);
  const areaNum = carpetAreaNum || builtUpAreaNum || superBuiltUpAreaNum || plotAreaNum || 1000;
  const areaUnit = normalizeAreaUnit(res.area_unit);

  const images =
    res.media && res.media.length > 0
      ? res.media.map((m) => m.url)
      : [DEFAULT_PROPERTY_IMAGE];

  const amenities =
    res.amenities && res.amenities.length > 0
      ? res.amenities.map((a) => a.name)
      : ['Power Backup', '24x7 Security', 'Car Parking'];

  const localityName = res.locality?.name || res.landmark || res.address || 'Prime Location';
  const cityName = res.city?.name || 'Gurgaon';

  return {
    id: String(res.id),
    slug: res.slug || `property-${res.id}`,
    title: res.title,
    description: res.description || '',
    propertyType: res.property_type || 'Apartment',
    listingType: mapListingType(res.listing_type),
    status: mapStatus(res.construction_status || res.status),
    price: priceNum,
    priceDisplay: formatPriceDisplay(priceNum, res.listing_type),
    pricePerSqFt: res.price_per_sqft
      ? `₹ ${Number(res.price_per_sqft).toLocaleString('en-IN')} / ${areaUnit}`
      : `₹ ${Math.round(priceNum / areaNum).toLocaleString('en-IN')} / ${areaUnit}`,
    area: areaNum,
    areaUnit,
    areaDisplay: `${areaNum.toLocaleString('en-IN')} ${areaUnit}`,
    bhk: res.bedrooms ? `${res.bedrooms} BHK` : undefined,
    bathrooms: res.bathrooms !== null && res.bathrooms !== undefined ? res.bathrooms : undefined,
    parking: res.parking_spaces !== null && res.parking_spaces !== undefined ? res.parking_spaces : undefined,
    location: `${localityName}, ${cityName}`,
    locality: localityName,
    city: cityName,
    state: 'India',
    coordinates: {
      lat: res.latitude ?? 28.4595,
      lng: res.longitude ?? 77.0266,
    },
    images,
    amenities,
    postedBy: res.agent_id ? 'Agent' : res.builder_id ? 'Builder' : 'Owner',
    verified: res.is_verified ?? true,
    featured: res.is_featured ?? false,
    reraApproved: !!res.rera_number,
    reraId: res.rera_number || undefined,
    furnishing: mapFurnishing(res.furnishing_status),
    facing: mapFacing(res.facing),
    floor: res.floor_number ? `${res.floor_number}th Floor` : undefined,
    totalFloors: res.total_floors || undefined,
    createdAt: res.created_at || new Date().toISOString(),
  };
}

export function mapPropertyDetailToDetailed(res: PropertyDetailResponse): DetailedProperty {
  const base = mapPropertyResponseToMarketplace(res);
  const priceNum = base.price;
  const areaNum = base.area;

  return {
    ...base,
    carpetArea: parseArea(res.carpet_area) || undefined,
    carpetAreaDisplay: res.carpet_area
      ? `${parseArea(res.carpet_area).toLocaleString('en-IN')} ${normalizeAreaUnit(res.area_unit)}`
      : undefined,
    pricePerSqft: base.pricePerSqFt,
    numericPricePerSqft:
      res.price_per_sqft ? Number(res.price_per_sqft) : Math.round(priceNum / areaNum),
    totalFloors: res.total_floors || undefined,
    floorNumber: res.floor_number
      ? `${res.floor_number} of ${res.total_floors || 20}`
      : undefined,
    ownership: mapOwnership(res.ownership_type),
    balconies: res.balconies !== null && res.balconies !== undefined ? res.balconies : undefined,
    aboutParagraphs: res.description
      ? res.description.split('\n\n').filter(Boolean)
      : [res.title],
    featuresGrid: [
      { label: 'Property Type', value: res.property_type || 'Residential' },
      { label: 'Listing Type', value: (res.listing_type || '').toLowerCase() === 'rent' ? 'For Rent' : 'For Sale' },
      { label: 'Facing', value: res.facing || 'East' },
      { label: 'Furnishing', value: res.furnishing_status || 'Semi-Furnished' },
      { label: 'Flooring', value: 'Vitrified Tiles' },
      { label: 'Water Supply', value: '24 Hours Available' },
      { label: 'Status', value: res.status || 'Active' },
      { label: 'RERA Number', value: res.rera_number || 'Verified & Compliant' },
    ],
    agent: res.agent
      ? {
          name: res.agent.user?.full_name || res.agent.agency_name || 'Verified Advisor',
          role: 'Verified Property Consultant',
          agency: res.agent.agency_name || '99 HECTARES Advisory',
          verified: res.agent.verification_status === 'VERIFIED',
          rating: res.agent.rating || 4.8,
          reviewsCount: res.agent.reviews_count || 24,
          activeListings: res.agent.active_listings_count || 12,
          responseTime: 'Within 30 minutes',
          phone: res.agent.phone || '+91 98101 23456',
          whatsapp: res.agent.phone ? res.agent.phone.replace(/\D/g, '') : '+919810123456',
          avatar:
            res.agent.profile_image ||
            'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=256&q=80',
          experienceYears: res.agent.experience_years || 5,
        }
      : res.owner
      ? {
          name: res.owner.full_name || 'Individual Owner',
          role: 'Property Owner',
          agency: 'Direct Owner Listing',
          verified: res.owner.is_verified ?? true,
          rating: 4.9,
          reviewsCount: 8,
          activeListings: 1,
          responseTime: 'Within 1 hour',
          phone: res.owner.phone || '+91 98101 23456',
          whatsapp: res.owner.phone ? res.owner.phone.replace(/\D/g, '') : '+919810123456',
          avatar:
            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80',
          experienceYears: 1,
        }
      : undefined,
  };
}

export interface ProjectLookupMaps {
  cities?: Map<number, CityResponse>;
  localities?: Map<number, LocalityResponse>;
  builders?: Map<number, BuilderResponse>;
}

export function mapProjectResponseToMarketplace(
  res: ProjectResponse | ProjectDetailResponse,
  lookups?: ProjectLookupMaps
): MarketplaceProject {
  const minPrice = Number(res.price_from) || 5000000;
  const maxPrice = Number(res.price_to) || 20000000;
  const localityObj = res.locality || (res.locality_id ? lookups?.localities?.get(res.locality_id) : undefined);
  const cityObj = res.city || (res.city_id ? lookups?.cities?.get(res.city_id) : undefined);
  const builderObj = res.builder || (res.builder_id ? lookups?.builders?.get(res.builder_id) : undefined);

  const localityName = localityObj?.name || res.landmark || res.address || 'Prime Location';
  const cityName = cityObj?.name || 'Gurgaon';
  const builderName = builderObj?.company_name || 'Verified Developer';

  const mediaUrls = res.media && res.media.length > 0 ? res.media.map((m) => m.url) : [DEFAULT_PROJECT_IMAGE];
  const amenityNames =
    res.amenities && res.amenities.length > 0
      ? res.amenities.map((a) => a.name)
      : ['Clubhouse', 'Swimming Pool', 'Gymnasium', 'Landscaped Gardens'];

  const unitConfigs =
    'units' in res && Array.isArray(res.units) && res.units.length > 0
      ? Array.from(new Set(res.units.map((u) => u.configuration || (u.bedrooms ? `${u.bedrooms} BHK` : '')).filter(Boolean)))
      : ['2 BHK', '3 BHK', '4 BHK'];

  return {
    id: String(res.id),
    slug: res.slug || `project-${res.id}`,
    name: res.name,
    builder: builderName,
    location: `${localityName}, ${cityName}`,
    locality: localityName,
    city: cityName,
    state: 'India',
    coordinates: {
      lat: (res.latitude ?? cityObj?.latitude ?? 28.4595) as number,
      lng: (res.longitude ?? cityObj?.longitude ?? 77.0266) as number,
    },
    priceRange:
      res.price_from && res.price_to
        ? `${formatPriceDisplay(minPrice)} - ${formatPriceDisplay(maxPrice)}`
        : 'Price On Request',
    minPrice,
    maxPrice,
    configurations: unitConfigs,
    possession: res.possession_date || 'Under Construction',
    status: mapStatus(res.status),
    reraApproved: !!res.rera_number,
    reraId: res.rera_number || 'Applied',
    image: mediaUrls[0],
    gallery: mediaUrls,
    description: res.description || res.name,
    totalTowers: res.total_towers ? `${res.total_towers} Towers` : '4 Towers',
    totalUnits: res.total_units ? `${res.total_units} Units` : '240 Units',
    highlightPoints: ['RERA Registered Development', 'Prime Connectivity', 'Modern Clubhouse & Greens'],
    amenities: amenityNames,
    postedBy: 'Builder',
    featured: true,
    verified: true,
    createdAt: res.created_at || new Date().toISOString(),
  };
}

export function mapPropertyResponseToHomeProperty(res: PropertyResponse): HomeProperty {
  const mp = mapPropertyResponseToMarketplace(res);
  const lt = (res.listing_type || '').toUpperCase();
  const pt = (res.property_type || '').toLowerCase();

  let mode: HomeProperty['mode'] = 'Buy';
  if (lt === 'RENT') mode = 'Rent';
  else if (lt === 'COMMERCIAL' || pt === 'commercial') mode = 'Commercial';
  else if (lt === 'PLOT' || pt === 'plot') mode = 'Land';

  let type: HomeProperty['type'] = 'Apartment';
  if (pt.includes('villa')) type = 'Villa';
  else if (pt.includes('plot') || pt.includes('land')) type = 'Plot';
  else if (pt.includes('commercial') || pt.includes('office')) type = 'Commercial';
  else if (pt.includes('penthouse')) type = 'Penthouse';

  const statusRaw = mp.status;
  const status: HomeProperty['status'] =
    statusRaw === 'Under Construction'
      ? 'Under Construction'
      : statusRaw === 'New Launch'
      ? 'New Launch'
      : 'Ready to Move';

  return {
    id: String(res.id),
    slug: res.slug || `property-${res.id}`,
    title: res.title,
    location: mp.location,
    city: mp.city,
    priceDisplay: mp.priceDisplay,
    numericPriceLakhs: mp.price ? mp.price / 100000 : undefined,
    price: mp.price,
    area: mp.areaDisplay,
    bhk: typeof mp.bhk === 'number' ? (mp.bhk > 0 ? `${mp.bhk} BHK` : '') : String(mp.bhk || ''),
    baths: mp.bathrooms,
    parking: mp.parking,
    type,
    status,
    mode,
    image: mp.images[0] || DEFAULT_PROPERTY_IMAGE,
    gallery: mp.images,
    galleryImages: mp.images,
    featured: res.is_featured,
    isFeatured: res.is_featured,
    freehold: (res.ownership_type || '').toLowerCase().includes('freehold'),
    gated: true,
    description: res.description || '',
    amenities: mp.amenities,
    possession: res.possession_date || undefined,
    reraApproved: mp.reraApproved,
    reraId: mp.reraId,
    furnishing: mp.furnishing,
    latitude: res.latitude ?? undefined,
    longitude: res.longitude ?? undefined,
    coordinates: mp.coordinates,
  };
}

export function mapProjectResponseToHomeProject(
  res: ProjectResponse,
  lookups?: ProjectLookupMaps
): HomeBuilderProject {
  const mp = mapProjectResponseToMarketplace(res, lookups);
  return {
    id: String(res.id),
    name: mp.name,
    builder: mp.builder,
    location: mp.location,
    city: mp.city,
    priceRange: mp.priceRange,
    configurations: mp.configurations.join(', '),
    possession: mp.possession,
    reraApproved: mp.reraApproved,
    reraId: mp.reraId,
    image: mp.image,
    gallery: mp.gallery,
    description: mp.description,
    totalTowers: mp.totalTowers,
    highlightPoints: mp.highlightPoints,
    reraNumber: res.rera_number || undefined,
    latitude: res.latitude ?? undefined,
    longitude: res.longitude ?? undefined,
    coordinates: mp.coordinates,
  };
}

export function mapPropertyResponseToModel(p: PropertyResponse): ModelProperty {
  const lt = (p.listing_type || '').toLowerCase();
  return {
    id: p.id,
    user_id: p.owner_id || undefined,
    owner_id: p.owner_id || undefined,
    agent_id: p.agent_id || undefined,
    builder_id: p.builder_id || undefined,
    project_id: p.project_id || undefined,
    title: p.title,
    slug: p.slug || `property-${p.id}`,
    description: p.description || '',
    property_type: (p.property_type?.toLowerCase() as any) || 'apartment',
    listing_type: lt === 'rent' ? 'rent' : lt === 'lease' ? 'lease' : 'sell',
    status: (p.status as any) || 'ACTIVE',
    price: typeof p.price === 'string' ? parseFloat(p.price) || 0 : p.price,
    price_per_sqft:
      typeof p.price_per_sqft === 'string' ? parseFloat(p.price_per_sqft) || undefined : p.price_per_sqft || undefined,
    carpet_area: typeof p.carpet_area === 'string' ? parseFloat(p.carpet_area) || 0 : p.carpet_area || 0,
    built_up_area:
      typeof p.built_up_area === 'string' ? parseFloat(p.built_up_area) || undefined : p.built_up_area || undefined,
    area_unit: (p.area_unit as any) || 'SQFT',
    bedrooms: p.bedrooms || 0,
    bathrooms: p.bathrooms || 0,
    balconies: p.balconies || 0,
    furnishing_status: (p.furnishing_status?.toLowerCase() as any) || 'unfurnished',
    facing: (p.facing as any) || undefined,
    floor_number: p.floor_number || undefined,
    total_floors: p.total_floors || undefined,
    parking_spaces: p.parking_spaces || undefined,
    construction_status: (p.construction_status as any) || 'ready_to_move',
    possession_date: p.possession_date || undefined,
    property_age: p.property_age || undefined,
    city_name: p.city?.name || 'Gurugram',
    locality_name: p.locality?.name || p.landmark || p.address || 'Prime Sector',
    address: p.address || undefined,
    pincode: p.pincode || undefined,
    latitude: p.latitude || undefined,
    longitude: p.longitude || undefined,
    cover_image: p.media && p.media.length > 0 ? p.media[0].url : DEFAULT_PROPERTY_IMAGE,
    amenity_ids: p.amenities?.map((a) => a.id) || [],
    rera_number: p.rera_number || undefined,
    ownership_type: (p.ownership_type as any) || 'Freehold',
    is_price_negotiable: Boolean(p.is_price_negotiable),
    is_verified: p.is_verified,
    is_featured: p.is_featured,
    is_premium: p.is_premium,
    is_active: p.is_active,
    gallery_images: p.media?.map((m) => m.url) || [],
    rejection_reason: p.rejection_reason || undefined,
    created_at: p.created_at,
    updated_at: p.updated_at,
  };
}
