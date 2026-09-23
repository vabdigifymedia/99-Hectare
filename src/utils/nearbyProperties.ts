import { calculateDistanceInKm, formatDistance } from './distance';
import { getCityCoordinates } from './reverseGeocode';

export interface UserLocation {
  latitude: number;
  longitude: number;
  city?: string;
  district?: string;
  locality?: string;
  accuracy?: number;
  source: 'browser' | 'manual';
  updatedAt: number;
}

export interface NearbyPropertyResult<T> {
  items: (T & { distanceKm?: number; distanceDisplay?: string })[];
  totalCount: number;
  radiusUsedKm: number;
  isCityFallback: boolean;
  detectedCity?: string;
}

/**
 * Extracts coordinate points from any property item object
 */
function getItemCoordinates(item: any): { lat: number; lng: number } {
  if (item.coordinates && typeof item.coordinates.lat === 'number' && typeof item.coordinates.lng === 'number') {
    return { lat: item.coordinates.lat, lng: item.coordinates.lng };
  }
  if (typeof item.latitude === 'number' && typeof item.longitude === 'number') {
    return { lat: item.latitude, lng: item.longitude };
  }
  // Fallback to coordinates of the property's city/location
  const cityName = item.city || (typeof item.location === 'string' ? item.location.split(',').pop() : '') || 'Gurgaon';
  const locality = item.locality || '';
  return getCityCoordinates(cityName, locality);
}

/**
 * Sorts and filters properties based on proximity to userLocation with progressive radius tiers (25km -> 50km -> 100km -> all).
 */
export function getNearbyProperties<T extends Record<string, any>>(
  userLocation: UserLocation | null,
  properties: T[],
  options?: {
    initialRadiusKm?: number;
    maxRadiusKm?: number;
    minResultsThreshold?: number;
    fallbackCity?: string;
  }
): NearbyPropertyResult<T> {
  const initialRadius = options?.initialRadiusKm ?? 25;
  const minThreshold = options?.minResultsThreshold ?? 3;
  const targetCity = userLocation?.city || options?.fallbackCity || 'Gurgaon';

  // Calculate distance for all properties
  const enrichedProperties = properties.map((prop) => {
    let distanceKm: number | undefined;
    let distanceDisplay: string | undefined;

    if (userLocation) {
      const coords = getItemCoordinates(prop);
      distanceKm = calculateDistanceInKm(
        userLocation.latitude,
        userLocation.longitude,
        coords.lat,
        coords.lng
      );
      distanceDisplay = formatDistance(distanceKm);
    } else {
      // If userLocation is not provided, use default fallback city coordinates
      const fallbackCoords = getCityCoordinates(targetCity);
      const coords = getItemCoordinates(prop);
      distanceKm = calculateDistanceInKm(
        fallbackCoords.lat,
        fallbackCoords.lng,
        coords.lat,
        coords.lng
      );
      distanceDisplay = formatDistance(distanceKm);
    }

    return {
      ...prop,
      distanceKm,
      distanceDisplay,
    };
  });

  // Sort by ascending distance
  const sortedProperties = [...enrichedProperties].sort((a, b) => {
    const distA = a.distanceKm ?? Infinity;
    const distB = b.distanceKm ?? Infinity;
    return distA - distB;
  });

  // Tier 1: 25 km
  const tier1 = sortedProperties.filter((p) => (p.distanceKm ?? Infinity) <= initialRadius);
  if (tier1.length >= minThreshold) {
    return {
      items: tier1,
      totalCount: tier1.length,
      radiusUsedKm: initialRadius,
      isCityFallback: false,
      detectedCity: userLocation?.city,
    };
  }

  // Tier 2: 50 km
  const tier2 = sortedProperties.filter((p) => (p.distanceKm ?? Infinity) <= 50);
  if (tier2.length >= minThreshold) {
    return {
      items: tier2,
      totalCount: tier2.length,
      radiusUsedKm: 50,
      isCityFallback: false,
      detectedCity: userLocation?.city,
    };
  }

  // Tier 3: 100 km
  const tier3 = sortedProperties.filter((p) => (p.distanceKm ?? Infinity) <= 100);
  if (tier3.length > 0) {
    return {
      items: tier3,
      totalCount: tier3.length,
      radiusUsedKm: 100,
      isCityFallback: false,
      detectedCity: userLocation?.city,
    };
  }

  // Tier 4: City matching or all sorted
  const cityMatches = sortedProperties.filter(
    (p) => (p.city && p.city.toLowerCase() === targetCity.toLowerCase())
  );

  if (cityMatches.length > 0) {
    return {
      items: cityMatches,
      totalCount: cityMatches.length,
      radiusUsedKm: 100,
      isCityFallback: true,
      detectedCity: targetCity,
    };
  }

  // Final fallback: all properties sorted by distance
  return {
    items: sortedProperties,
    totalCount: sortedProperties.length,
    radiusUsedKm: 500,
    isCityFallback: true,
    detectedCity: targetCity,
  };
}
