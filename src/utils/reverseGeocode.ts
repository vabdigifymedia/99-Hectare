import { calculateDistanceInKm } from './distance';

export interface ApproximateLocation {
  city: string;
  district?: string;
  locality?: string;
  state?: string;
}

interface KnownLocationPoint {
  city: string;
  district?: string;
  locality?: string;
  state: string;
  lat: number;
  lng: number;
  radiusKm?: number;
}

// Comprehensive registry of major Indian metro hubs & localities
const KNOWN_LOCATIONS: KnownLocationPoint[] = [
  // --- Gurgaon / Gurugram & Key Localities ---
  { city: 'Gurgaon', locality: 'Sector 57', district: 'Gurugram', state: 'Haryana', lat: 28.4326, lng: 77.0866 },
  { city: 'Gurgaon', locality: 'DLF Phase 1', district: 'Gurugram', state: 'Haryana', lat: 28.4789, lng: 77.0982 },
  { city: 'Gurgaon', locality: 'Cyber City', district: 'Gurugram', state: 'Haryana', lat: 28.4952, lng: 77.0892 },
  { city: 'Gurgaon', locality: 'Golf Course Extension Road', district: 'Gurugram', state: 'Haryana', lat: 28.4115, lng: 77.0754 },
  { city: 'Gurgaon', locality: 'Sector 49', district: 'Gurugram', state: 'Haryana', lat: 28.4215, lng: 77.0542 },
  { city: 'Gurgaon', locality: 'Sector 65', district: 'Gurugram', state: 'Haryana', lat: 28.3985, lng: 77.0782 },
  { city: 'Gurgaon', locality: 'Sohna Road', district: 'Gurugram', state: 'Haryana', lat: 28.3842, lng: 77.0421 },
  { city: 'Gurgaon', locality: 'Dwarka Expressway', district: 'Gurugram', state: 'Haryana', lat: 28.4682, lng: 76.9924 },
  { city: 'Gurgaon', district: 'Gurugram', state: 'Haryana', lat: 28.4595, lng: 77.0266, radiusKm: 30 },

  // --- Noida & Key Localities ---
  { city: 'Noida', locality: 'Sector 104', district: 'Gautam Buddha Nagar', state: 'Uttar Pradesh', lat: 28.5355, lng: 77.3685 },
  { city: 'Noida', locality: 'Sector 137', district: 'Gautam Buddha Nagar', state: 'Uttar Pradesh', lat: 28.5085, lng: 77.4042 },
  { city: 'Noida', locality: 'Sector 62', district: 'Gautam Buddha Nagar', state: 'Uttar Pradesh', lat: 28.6284, lng: 77.3688 },
  { city: 'Noida', locality: 'Sector 150', district: 'Gautam Buddha Nagar', state: 'Uttar Pradesh', lat: 28.4412, lng: 77.4782 },
  { city: 'Noida', locality: 'Noida Expressway', district: 'Gautam Buddha Nagar', state: 'Uttar Pradesh', lat: 28.5142, lng: 77.3824 },
  { city: 'Noida', district: 'Gautam Buddha Nagar', state: 'Uttar Pradesh', lat: 28.5355, lng: 77.391, radiusKm: 25 },

  // --- Greater Noida ---
  { city: 'Greater Noida', locality: 'Pari Chowk', district: 'Gautam Buddha Nagar', state: 'Uttar Pradesh', lat: 28.4744, lng: 77.504 },
  { city: 'Greater Noida', locality: 'Techzone 4', district: 'Gautam Buddha Nagar', state: 'Uttar Pradesh', lat: 28.5824, lng: 77.4582 },
  { city: 'Greater Noida', district: 'Gautam Buddha Nagar', state: 'Uttar Pradesh', lat: 28.4744, lng: 77.504, radiusKm: 25 },

  // --- Delhi / New Delhi ---
  { city: 'Delhi', locality: 'South Delhi', district: 'South Delhi', state: 'Delhi', lat: 28.5494, lng: 77.2001 },
  { city: 'Delhi', locality: 'Connaught Place', district: 'New Delhi', state: 'Delhi', lat: 28.6304, lng: 77.2177 },
  { city: 'Delhi', locality: 'Dwarka', district: 'South West Delhi', state: 'Delhi', lat: 28.5921, lng: 77.046 },
  { city: 'Delhi', locality: 'Vasant Kunj', district: 'South West Delhi', state: 'Delhi', lat: 28.5244, lng: 77.1558 },
  { city: 'Delhi', locality: 'Saket', district: 'South Delhi', state: 'Delhi', lat: 28.5245, lng: 77.2066 },
  { city: 'Delhi', district: 'Delhi NCR', state: 'Delhi', lat: 28.6139, lng: 77.209, radiusKm: 30 },

  // --- Faridabad ---
  { city: 'Faridabad', locality: 'Sector 82', district: 'Faridabad', state: 'Haryana', lat: 28.4089, lng: 77.3178 },
  { city: 'Faridabad', locality: 'Neharpar', district: 'Faridabad', state: 'Haryana', lat: 28.4215, lng: 77.3482 },
  { city: 'Faridabad', district: 'Faridabad', state: 'Haryana', lat: 28.4089, lng: 77.3178, radiusKm: 20 },

  // --- Ghaziabad ---
  { city: 'Ghaziabad', locality: 'Indirapuram', district: 'Ghaziabad', state: 'Uttar Pradesh', lat: 28.6385, lng: 77.3685 },
  { city: 'Ghaziabad', locality: 'Vaishali', district: 'Ghaziabad', state: 'Uttar Pradesh', lat: 28.6442, lng: 77.3421 },
  { city: 'Ghaziabad', district: 'Ghaziabad', state: 'Uttar Pradesh', lat: 28.6692, lng: 77.4538, radiusKm: 20 },

  // --- Mumbai & MMR ---
  { city: 'Mumbai', locality: 'Worli Sea Face', district: 'Mumbai City', state: 'Maharashtra', lat: 18.9986, lng: 72.8174 },
  { city: 'Mumbai', locality: 'Bandra West', district: 'Mumbai Suburban', state: 'Maharashtra', lat: 19.0596, lng: 72.8295 },
  { city: 'Mumbai', locality: 'Juhu', district: 'Mumbai Suburban', state: 'Maharashtra', lat: 19.1075, lng: 72.8263 },
  { city: 'Mumbai', locality: 'Andheri West', district: 'Mumbai Suburban', state: 'Maharashtra', lat: 19.1197, lng: 72.8468 },
  { city: 'Mumbai', locality: 'Powai', district: 'Mumbai Suburban', state: 'Maharashtra', lat: 19.1176, lng: 72.906 },
  { city: 'Mumbai', locality: 'Thane', district: 'Thane', state: 'Maharashtra', lat: 19.2183, lng: 72.9781 },
  { city: 'Mumbai', locality: 'Navi Mumbai', district: 'Thane', state: 'Maharashtra', lat: 19.033, lng: 73.0297 },
  { city: 'Mumbai', district: 'Mumbai Metropolitan', state: 'Maharashtra', lat: 19.076, lng: 72.8777, radiusKm: 35 },

  // --- Bengaluru / Bangalore ---
  { city: 'Bengaluru', locality: 'Indiranagar', district: 'Bengaluru Urban', state: 'Karnataka', lat: 12.9784, lng: 77.6408 },
  { city: 'Bengaluru', locality: 'Whitefield', district: 'Bengaluru Urban', state: 'Karnataka', lat: 12.9698, lng: 77.75 },
  { city: 'Bengaluru', locality: 'Koramangala', district: 'Bengaluru Urban', state: 'Karnataka', lat: 12.9352, lng: 77.6245 },
  { city: 'Bengaluru', locality: 'HSR Layout', district: 'Bengaluru Urban', state: 'Karnataka', lat: 12.9121, lng: 77.6446 },
  { city: 'Bengaluru', locality: 'Electronic City', district: 'Bengaluru Urban', state: 'Karnataka', lat: 12.8399, lng: 77.677 },
  { city: 'Bengaluru', locality: 'Sarjapur Road', district: 'Bengaluru Urban', state: 'Karnataka', lat: 12.9165, lng: 77.6892 },
  { city: 'Bengaluru', district: 'Bengaluru Urban', state: 'Karnataka', lat: 12.9716, lng: 77.5946, radiusKm: 35 },

  // --- Pune ---
  { city: 'Pune', locality: 'Baner', district: 'Pune', state: 'Maharashtra', lat: 18.559, lng: 73.7868 },
  { city: 'Pune', locality: 'Hinjewadi', district: 'Pune', state: 'Maharashtra', lat: 18.5913, lng: 73.7389 },
  { city: 'Pune', locality: 'Kharadi', district: 'Pune', state: 'Maharashtra', lat: 18.5515, lng: 73.9349 },
  { city: 'Pune', locality: 'Koregaon Park', district: 'Pune', state: 'Maharashtra', lat: 18.5362, lng: 73.8958 },
  { city: 'Pune', district: 'Pune', state: 'Maharashtra', lat: 18.5204, lng: 73.8567, radiusKm: 30 },

  // --- Hyderabad ---
  { city: 'Hyderabad', locality: 'Hitec City', district: 'Hyderabad', state: 'Telangana', lat: 17.4435, lng: 78.3772 },
  { city: 'Hyderabad', locality: 'Gachibowli', district: 'Hyderabad', state: 'Telangana', lat: 17.4401, lng: 78.3489 },
  { city: 'Hyderabad', locality: 'Banjara Hills', district: 'Hyderabad', state: 'Telangana', lat: 17.4156, lng: 78.4354 },
  { city: 'Hyderabad', locality: 'Jubilee Hills', district: 'Hyderabad', state: 'Telangana', lat: 17.4319, lng: 78.4073 },
  { city: 'Hyderabad', district: 'Hyderabad', state: 'Telangana', lat: 17.385, lng: 78.4867, radiusKm: 30 },

  // --- Chennai ---
  { city: 'Chennai', locality: 'OMR - IT Corridor', district: 'Chennai', state: 'Tamil Nadu', lat: 12.9249, lng: 80.2297 },
  { city: 'Chennai', locality: 'Anna Nagar', district: 'Chennai', state: 'Tamil Nadu', lat: 13.085, lng: 80.2101 },
  { city: 'Chennai', district: 'Chennai', state: 'Tamil Nadu', lat: 13.0827, lng: 80.2707, radiusKm: 25 },

  // --- Kolkata ---
  { city: 'Kolkata', locality: 'New Town', district: 'North 24 Parganas', state: 'West Bengal', lat: 22.5867, lng: 88.4754 },
  { city: 'Kolkata', locality: 'Salt Lake', district: 'North 24 Parganas', state: 'West Bengal', lat: 22.584, lng: 88.4206 },
  { city: 'Kolkata', district: 'Kolkata', state: 'West Bengal', lat: 22.5726, lng: 88.3639, radiusKm: 25 },

  // --- Ahmedabad ---
  { city: 'Ahmedabad', locality: 'SG Highway', district: 'Ahmedabad', state: 'Gujarat', lat: 23.0525, lng: 72.5284 },
  { city: 'Ahmedabad', locality: 'Prahlad Nagar', district: 'Ahmedabad', state: 'Gujarat', lat: 23.0121, lng: 72.5085 },
  { city: 'Ahmedabad', district: 'Ahmedabad', state: 'Gujarat', lat: 23.0225, lng: 72.5714, radiusKm: 25 },
];

/**
 * Determine approximate city/district/locality from latitude & longitude
 * using pure frontend offline nearest-neighbor calculation with fallback.
 */
export function getApproximateLocation(latitude: number, longitude: number): ApproximateLocation {
  let closestLoc: KnownLocationPoint | null = null;
  let minDistance = Infinity;

  for (const point of KNOWN_LOCATIONS) {
    const dist = calculateDistanceInKm(latitude, longitude, point.lat, point.lng);
    if (dist < minDistance) {
      minDistance = dist;
      closestLoc = point;
    }
  }

  if (closestLoc) {
    // If within 12km of a known locality, use locality precision
    if (minDistance <= 12 && closestLoc.locality) {
      return {
        city: closestLoc.city,
        district: closestLoc.district,
        locality: closestLoc.locality,
        state: closestLoc.state,
      };
    }

    // If within reasonable metro proximity (< 60km), return city
    if (minDistance <= 60) {
      return {
        city: closestLoc.city,
        district: closestLoc.district,
        state: closestLoc.state,
      };
    }
  }

  // Fallback default if completely outside mapped bounds
  return {
    city: closestLoc ? closestLoc.city : 'Gurgaon',
    district: closestLoc?.district,
    state: closestLoc?.state,
  };
}

/**
 * Get default coordinates for a city or locality name for manual location selection.
 */
export function getCityCoordinates(cityName: string, localityName?: string): { lat: number; lng: number } {
  const normCity = cityName.toLowerCase().trim();
  const normLoc = localityName ? localityName.toLowerCase().trim() : '';

  // 1. Exact match with locality if provided
  if (normLoc) {
    const matchLoc = KNOWN_LOCATIONS.find(
      (p) =>
        p.locality &&
        p.locality.toLowerCase().includes(normLoc) &&
        p.city.toLowerCase().includes(normCity)
    );
    if (matchLoc) return { lat: matchLoc.lat, lng: matchLoc.lng };
  }

  // 2. City match
  const matchCity = KNOWN_LOCATIONS.find(
    (p) => p.city.toLowerCase() === normCity || normCity.includes(p.city.toLowerCase())
  );
  if (matchCity) return { lat: matchCity.lat, lng: matchCity.lng };

  // 3. Fallback coordinate map for known Indian cities
  const cityMap: Record<string, { lat: number; lng: number }> = {
    gurgaon: { lat: 28.4595, lng: 77.0266 },
    gurugram: { lat: 28.4595, lng: 77.0266 },
    noida: { lat: 28.5355, lng: 77.391 },
    'greater noida': { lat: 28.4744, lng: 77.504 },
    delhi: { lat: 28.6139, lng: 77.209 },
    'new delhi': { lat: 28.6139, lng: 77.209 },
    faridabad: { lat: 28.4089, lng: 77.3178 },
    ghaziabad: { lat: 28.6692, lng: 77.4538 },
    mumbai: { lat: 19.076, lng: 72.8777 },
    bengaluru: { lat: 12.9716, lng: 77.5946 },
    bangalore: { lat: 12.9716, lng: 77.5946 },
    pune: { lat: 18.5204, lng: 73.8567 },
    hyderabad: { lat: 17.385, lng: 78.4867 },
    chennai: { lat: 13.0827, lng: 80.2707 },
    kolkata: { lat: 22.5726, lng: 88.3639 },
    ahmedabad: { lat: 23.0225, lng: 72.5714 },
    jaipur: { lat: 26.9124, lng: 75.7873 },
    chandigarh: { lat: 30.7333, lng: 76.7794 },
    kochi: { lat: 9.9312, lng: 76.2673 },
    goa: { lat: 15.2993, lng: 74.124 },
    lucknow: { lat: 26.8467, lng: 80.9462 },
  };

  return cityMap[normCity] || { lat: 28.4595, lng: 77.0266 };
}
