import type { PropertyResponse, PropertyDetailResponse, ProjectResponse } from '../api/types';
import type { DetailedProperty, MarketplaceProperty, MarketplaceProject } from '../types/marketplace';

export const DEFAULT_PROPERTY_IMAGE =
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80';

export function formatPriceDisplay(price: number, listingType?: string): string {
  if (listingType === 'rent') {
    return `₹ ${price.toLocaleString('en-IN')} / mo`;
  }
  if (price >= 10000000) {
    return `₹ ${(price / 10000000).toFixed(2)} Cr`;
  }
  if (price >= 100000) {
    return `₹ ${(price / 100000).toFixed(2)} Lakh`;
  }
  return `₹ ${price.toLocaleString('en-IN')}`;
}

/**
 * Maps a backend PropertyResponse (from list / search endpoints)
 * into the frontend MarketplaceProperty shape used across UI cards and maps.
 */
export function mapPropertyResponseToMarketplace(res: PropertyResponse): MarketplaceProperty {
  const priceNum = typeof res.price === 'string' ? parseFloat(res.price) : (res.price || 0);
  const areaNum =
    res.carpet_area ||
    res.built_up_area ||
    res.super_built_up_area ||
    res.plot_area ||
    1000;
  const areaUnit = (res.area_unit as 'sq.ft' | 'sq.yd' | 'acres') || 'sq.ft';

  const images =
    res.media && res.media.length > 0
      ? res.media.map((m) => m.url)
      : [DEFAULT_PROPERTY_IMAGE];

  const amenities =
    res.amenities && res.amenities.length > 0
      ? res.amenities.map((a) => a.name)
      : ['Power Backup', '24x7 Security', 'Car Parking'];

  const localityName = res.locality?.name || res.landmark || 'Prime Location';
  const cityName = res.city?.name || 'Gurgaon';

  return {
    id: String(res.id),
    slug: res.slug || `property-${res.id}`,
    title: res.title,
    description: res.description || '',
    propertyType: res.property_type || 'Apartment',
    listingType: (res.listing_type as any) || 'sale',
    status: (res.construction_status as any) || (res.status === 'ACTIVE' ? 'Ready to Move' : 'Ready to Move'),
    price: priceNum,
    priceDisplay: formatPriceDisplay(priceNum, res.listing_type),
    pricePerSqFt: res.price_per_sqft
      ? `₹ ${res.price_per_sqft.toLocaleString('en-IN')} / ${areaUnit}`
      : `₹ ${Math.round(priceNum / (areaNum || 1)).toLocaleString('en-IN')} / ${areaUnit}`,
    area: areaNum,
    areaUnit,
    areaDisplay: `${areaNum.toLocaleString('en-IN')} ${areaUnit}`,
    bhk: res.bedrooms ? `${res.bedrooms} BHK` : undefined,
    bathrooms: res.bathrooms || undefined,
    parking: res.parking_spaces || undefined,
    location: `${localityName}, ${cityName}`,
    locality: localityName,
    city: cityName,
    state: 'India',
    coordinates: {
      lat: res.latitude || 28.4595,
      lng: res.longitude || 77.0266,
    },
    images,
    amenities,
    postedBy: res.agent_id ? 'Agent' : res.builder_id ? 'Builder' : 'Owner',
    verified: res.is_verified ?? true,
    featured: res.is_featured ?? false,
    reraApproved: !!res.rera_number,
    reraId: res.rera_number || undefined,
    furnishing: (res.furnishing_status as any) || undefined,
    facing: (res.facing as any) || undefined,
    floor: res.floor_number ? `${res.floor_number}th Floor` : undefined,
    totalFloors: res.total_floors || undefined,
    createdAt: res.created_at || new Date().toISOString(),
  };
}

/**
 * Maps a backend PropertyDetailResponse (with nested relations)
 * into the rich DetailedProperty shape required by PropertyDetailPage.
 */
export function mapPropertyDetailToDetailed(res: PropertyDetailResponse): DetailedProperty {
  const base = mapPropertyResponseToMarketplace(res);
  const priceNum = base.price;
  const areaNum = base.area;

  return {
    ...base,
    carpetArea: res.carpet_area || undefined,
    carpetAreaDisplay: res.carpet_area
      ? `${res.carpet_area.toLocaleString('en-IN')} ${res.area_unit || 'sq.ft'}`
      : undefined,
    pricePerSqft: base.pricePerSqFt,
    numericPricePerSqft:
      res.price_per_sqft || Math.round(priceNum / (areaNum || 1)),
    totalFloors: res.total_floors || undefined,
    floorNumber: res.floor_number
      ? `${res.floor_number} of ${res.total_floors || 20}`
      : undefined,
    ownership: (res.ownership_type as any) || 'Freehold',
    balconies: res.balconies || undefined,
    aboutParagraphs: res.description
      ? res.description.split('\n\n').filter(Boolean)
      : [res.title],
    featuresGrid: [
      { label: 'Property Type', value: res.property_type || 'Residential' },
      { label: 'Listing Type', value: res.listing_type === 'rent' ? 'For Rent' : 'For Sale' },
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

export function mapProjectResponseToMarketplace(res: ProjectResponse): MarketplaceProject {
  const minPrice = res.price_from || 5000000;
  const maxPrice = res.price_to || 20000000;
  const localityName = res.locality?.name || res.landmark || 'Prime Location';
  const cityName = res.city?.name || 'Gurgaon';

  return {
    id: String(res.id),
    slug: res.slug || `project-${res.id}`,
    name: res.name,
    builder: res.builder?.company_name || 'Premium Builder',
    location: `${localityName}, ${cityName}`,
    locality: localityName,
    city: cityName,
    state: 'India',
    coordinates: {
      lat: res.latitude || 28.4595,
      lng: res.longitude || 77.0266,
    },
    priceRange: `${formatPriceDisplay(minPrice)} - ${formatPriceDisplay(maxPrice)}`,
    minPrice,
    maxPrice,
    configurations: ['2 BHK', '3 BHK', '4 BHK'],
    possession: res.possession_date || 'Under Construction',
    status: (res.status as any) || 'Under Construction',
    reraApproved: !!res.rera_number,
    reraId: res.rera_number || 'Applied',
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1800&auto=format&fit=crop&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1800&auto=format&fit=crop&q=85',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1800&auto=format&fit=crop&q=85',
    ],
    description: res.description || res.name,
    totalTowers: res.total_towers ? String(res.total_towers) : '4 Towers',
    totalUnits: res.total_units ? String(res.total_units) : '240 Units',
    highlightPoints: ['Vastu Compliant', 'Prime Expressway Connectivity', 'Rooftop Clubhouse'],
    amenities: ['Clubhouse', 'Swimming Pool', 'Gymnasium', 'Landscaped Gardens'],
    postedBy: 'Builder',
    featured: true,
    verified: true,
    createdAt: res.created_at || new Date().toISOString(),
  };
}
