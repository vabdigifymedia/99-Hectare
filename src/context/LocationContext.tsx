import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { getApproximateLocation, getCityCoordinates } from '../utils/reverseGeocode';
import { calculateDistanceInKm } from '../utils/distance';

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

export type LocationPermissionStatus = 'prompt' | 'granted' | 'denied' | 'unavailable';

export interface LocationContextValue {
  userLocation: UserLocation | null;
  isLocationLoading: boolean;
  locationPermission: LocationPermissionStatus;
  detectBrowserLocation: () => Promise<void>;
  setManualLocation: (cityName: string, localityName?: string) => void;
  formattedLocationName: string;
}

const LocationContext = createContext<LocationContextValue | undefined>(undefined);

export const LocationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Temporary frontend-only location state
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [isLocationLoading, setIsLocationLoading] = useState<boolean>(true);
  const [locationPermission, setLocationPermission] = useState<LocationPermissionStatus>('prompt');
  
  const watcherIdRef = useRef<number | null>(null);
  const lastCoordsRef = useRef<{ lat: number; lng: number } | null>(null);

  /**
   * Core browser geolocation detector
   */
  const detectBrowserLocation = useCallback(async (): Promise<void> => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      setLocationPermission('unavailable');
      setIsLocationLoading(false);
      // Fallback manual default
      const defaultCoords = getCityCoordinates('Gurgaon');
      setUserLocation({
        latitude: defaultCoords.lat,
        longitude: defaultCoords.lng,
        city: 'Gurgaon',
        source: 'manual',
        updatedAt: Date.now(),
      });
      return;
    }

    setIsLocationLoading(true);

    return new Promise<void>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          const accuracy = position.coords.accuracy;

          const approx = getApproximateLocation(lat, lng);

          const newLocation: UserLocation = {
            latitude: lat,
            longitude: lng,
            city: approx.city,
            district: approx.district,
            locality: approx.locality,
            accuracy,
            source: 'browser',
            updatedAt: Date.now(),
          };

          lastCoordsRef.current = { lat, lng };
          setUserLocation(newLocation);
          setLocationPermission('granted');
          setIsLocationLoading(false);
          resolve();
        },
        (error) => {
          if (error.code === error.PERMISSION_DENIED) {
            setLocationPermission('denied');
          } else {
            setLocationPermission('unavailable');
          }
          setIsLocationLoading(false);

          // Graceful fallback to Gurgaon default without persisting coordinates
          const defaultCoords = getCityCoordinates('Gurgaon');
          setUserLocation({
            latitude: defaultCoords.lat,
            longitude: defaultCoords.lng,
            city: 'Gurgaon',
            source: 'manual',
            updatedAt: Date.now(),
          });
          resolve();
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0, // Force fresh detection on every page open
        }
      );
    });
  }, []);

  /**
   * Set location manually from user selection
   */
  const setManualLocation = useCallback((cityName: string, localityName?: string) => {
    const coords = getCityCoordinates(cityName, localityName);
    const approx = getApproximateLocation(coords.lat, coords.lng);

    // Stop watcher if running
    if (watcherIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watcherIdRef.current);
      watcherIdRef.current = null;
    }

    const newLocation: UserLocation = {
      latitude: coords.lat,
      longitude: coords.lng,
      city: approx.city || cityName,
      district: approx.district,
      locality: localityName || approx.locality,
      source: 'manual',
      updatedAt: Date.now(),
    };

    lastCoordsRef.current = { lat: coords.lat, lng: coords.lng };
    setUserLocation(newLocation);
    setIsLocationLoading(false);
  }, []);

  /**
   * On Initial Mount: Auto-detect location immediately
   */
  useEffect(() => {
    detectBrowserLocation();

    // Setup position watcher to maintain location freshness while website remains open
    if (typeof window !== 'undefined' && navigator.geolocation) {
      try {
        watcherIdRef.current = navigator.geolocation.watchPosition(
          (pos) => {
            const lat = pos.coords.latitude;
            const lng = pos.coords.longitude;

            // Only update if location changed meaningfully (> 500m)
            if (lastCoordsRef.current) {
              const distanceMoved = calculateDistanceInKm(
                lastCoordsRef.current.lat,
                lastCoordsRef.current.lng,
                lat,
                lng
              );
              if (distanceMoved < 0.5) {
                return; // Negligible change, avoid re-renders
              }
            }

            lastCoordsRef.current = { lat, lng };
            const approx = getApproximateLocation(lat, lng);

            setUserLocation((prev) => {
              if (prev?.source === 'manual') return prev; // Do not override manual user selection
              return {
                latitude: lat,
                longitude: lng,
                city: approx.city,
                district: approx.district,
                locality: approx.locality,
                accuracy: pos.coords.accuracy,
                source: 'browser',
                updatedAt: Date.now(),
              };
            });
          },
          () => {
            // Ignore background watch errors silently
          },
          {
            enableHighAccuracy: false,
            maximumAge: 60000,
            timeout: 20000,
          }
        );
      } catch {
        // Safe failover
      }
    }

    return () => {
      if (watcherIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watcherIdRef.current);
        watcherIdRef.current = null;
      }
    };
  }, [detectBrowserLocation]);

  // Derived user-facing location string
  const formattedLocationName = React.useMemo(() => {
    if (isLocationLoading) {
      return 'Detecting location...';
    }
    if (!userLocation) {
      return locationPermission === 'denied' ? 'Select Location' : 'Choose Location';
    }
    if (userLocation.locality && userLocation.city) {
      return `${userLocation.locality}, ${userLocation.city}`;
    }
    return userLocation.city || 'Gurgaon';
  }, [userLocation, isLocationLoading, locationPermission]);

  return (
    <LocationContext.Provider
      value={{
        userLocation,
        isLocationLoading,
        locationPermission,
        detectBrowserLocation,
        setManualLocation,
        formattedLocationName,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocationContext = (): LocationContextValue => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocationContext must be used within a LocationProvider');
  }
  return context;
};
