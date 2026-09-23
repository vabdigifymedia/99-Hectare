import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Search, Navigation, Check, X, ChevronDown, RefreshCw } from 'lucide-react';
import { POPULAR_LOCATIONS } from '../../data/marketplaceData';
import { locationsService } from '../../api';
import { useUserLocation } from '../../hooks/useUserLocation';

interface LocationSelectorProps {
  selectedLocation?: string;
  onLocationChange?: (location: string) => void;
  compact?: boolean;
}

export const LocationSelector: React.FC<LocationSelectorProps> = ({
  selectedLocation: propLocation,
  onLocationChange,
  compact = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [allLocations, setAllLocations] = useState<string[]>(POPULAR_LOCATIONS);
  const containerRef = useRef<HTMLDivElement>(null);

  const {
    userLocation,
    isLocationLoading,
    locationPermission,
    detectBrowserLocation,
    setManualLocation,
    formattedLocationName,
  } = useUserLocation();

  // Load cities from backend API for selector choices
  useEffect(() => {
    locationsService
      .listCities()
      .then((res) => {
        if (res && Array.isArray(res.data) && res.data.length > 0) {
          const cityNames = res.data.map((c) => c.name);
          setAllLocations(Array.from(new Set([...cityNames, ...POPULAR_LOCATIONS])));
        }
      })
      .catch(() => {});
  }, []);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleSelect = (loc: string) => {
    setManualLocation(loc);
    if (onLocationChange) {
      onLocationChange(loc);
    }
    setIsOpen(false);
    setSearchQuery('');
  };

  const handleUseCurrentLocation = async () => {
    await detectBrowserLocation();
    setIsOpen(false);
  };

  const filteredLocations = allLocations.filter((loc) =>
    loc.toLowerCase().includes(searchQuery.toLowerCase().trim())
  );

  // Determine display label
  const displayLabel = propLocation || formattedLocationName;

  return (
    <div className="relative" ref={containerRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white hover:bg-slate-50 transition-colors text-slate-800 font-medium cursor-pointer shadow-2xs ${
          compact
            ? 'px-3 py-1.5 text-xs w-full justify-between'
            : 'px-3.5 py-2 text-xs xl:text-[13px]'
        }`}
        title="Change Location"
      >
        <div className="flex items-center gap-1.5 truncate">
          {isLocationLoading ? (
            <RefreshCw className="w-3.5 h-3.5 text-amber-500 animate-spin shrink-0" />
          ) : userLocation?.source === 'browser' ? (
            <Navigation className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          ) : (
            <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          )}
          <span className="font-semibold text-slate-900 truncate max-w-[110px] xl:max-w-[140px]">
            {displayLabel}
          </span>
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Location Dropdown Modal */}
      {isOpen && (
        <div className="absolute right-0 sm:right-auto sm:left-0 top-full mt-2 w-[300px] sm:w-[330px] bg-white rounded-2xl shadow-2xl border border-slate-200/90 p-3.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150 ring-1 ring-black/5">
          {/* Header */}
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div>
              <span className="text-xs font-bold text-slate-900 block">Select Location</span>
              <span className="text-[10px] text-slate-400">Temporary frontend discovery</span>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Search Field */}
          <div className="mt-2.5 relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search city, district, locality..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8.5 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all text-slate-900 placeholder:text-slate-400"
              autoFocus
            />
          </div>

          {/* Use Current Location Action */}
          <button
            type="button"
            onClick={handleUseCurrentLocation}
            disabled={isLocationLoading}
            className="w-full mt-2 p-2 rounded-xl bg-amber-50 hover:bg-amber-100/80 border border-amber-200/80 text-amber-900 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Navigation className={`w-3.5 h-3.5 text-amber-600 ${isLocationLoading ? 'animate-spin' : ''}`} />
            <span>{isLocationLoading ? 'Detecting Location...' : 'Use My Current Location'}</span>
          </button>

          {/* Popular Locations */}
          <div className="mt-3">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 px-1">
              Popular Cities
            </div>

            <div className="max-h-48 overflow-y-auto space-y-0.5 pr-1">
              {filteredLocations.map((loc) => {
                const currentCity = userLocation?.city || 'Gurgaon';
                const isSelected = loc.toLowerCase() === currentCity.toLowerCase();
                return (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => handleSelect(loc)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white font-semibold'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950 font-medium'
                    }`}
                  >
                    <span>{loc}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-amber-400" />}
                  </button>
                );
              })}
              {filteredLocations.length === 0 && (
                <p className="text-xs text-slate-400 text-center py-4">
                  No locations found matching &quot;{searchQuery}&quot;
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
