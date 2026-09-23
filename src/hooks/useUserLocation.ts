import { useLocationContext } from '../context/LocationContext';
export type { UserLocation, LocationPermissionStatus } from '../context/LocationContext';

export function useUserLocation() {
  return useLocationContext();
}
