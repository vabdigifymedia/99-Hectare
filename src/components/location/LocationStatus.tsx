import React from 'react';
import { MapPin, Navigation, Sparkles, RefreshCw } from 'lucide-react';
import { useUserLocation } from '../../hooks/useUserLocation';

interface LocationStatusProps {
  className?: string;
  onOpenSelector?: () => void;
}

export const LocationStatus: React.FC<LocationStatusProps> = ({
  className = '',
  onOpenSelector,
}) => {
  const { userLocation, isLocationLoading, detectBrowserLocation, locationPermission } = useUserLocation();

  if (isLocationLoading) {
    return (
      <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200/80 text-xs font-medium animate-pulse ${className}`}>
        <RefreshCw className="w-3.5 h-3.5 text-amber-600 animate-spin" />
        <span>Detecting your location...</span>
      </div>
    );
  }

  if (locationPermission === 'denied') {
    return (
      <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-xs font-medium ${className}`}>
        <MapPin className="w-3.5 h-3.5 text-slate-400" />
        <span>Showing properties in Gurgaon</span>
        <button
          type="button"
          onClick={detectBrowserLocation}
          className="text-blue-600 hover:text-blue-700 font-semibold underline underline-offset-2 ml-1 cursor-pointer"
        >
          Enable Location
        </button>
      </div>
    );
  }

  const isBrowser = userLocation?.source === 'browser';
  const cityName = userLocation?.locality 
    ? `${userLocation.locality}, ${userLocation.city}` 
    : userLocation?.city || 'Gurgaon';

  return (
    <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200 text-xs font-medium ${className}`}>
      {isBrowser ? (
        <Navigation className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
      ) : (
        <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
      )}
      <span>
        Showing verified listings near <strong className="font-bold">{cityName}</strong>
      </span>
      {isBrowser && (
        <span className="text-[10px] font-bold px-1.5 py-0.2 bg-emerald-200/60 text-emerald-800 rounded uppercase tracking-wider">
          Auto-detected
        </span>
      )}
      {onOpenSelector && (
        <button
          type="button"
          onClick={onOpenSelector}
          className="text-blue-600 hover:text-blue-800 font-semibold ml-1 cursor-pointer"
        >
          Change
        </button>
      )}
    </div>
  );
};
