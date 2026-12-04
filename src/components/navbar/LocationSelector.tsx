import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  MapPin,
  Search,
  Navigation,
  Check,
  X,
  ChevronDown,
  RefreshCw,
  Clock,
} from 'lucide-react';
import { locationsService } from '../../api';
import { useUserLocation } from '../../hooks/useUserLocation';

interface LocationSelectorProps {
  selectedLocation?: string;
  onLocationChange?: (location: string) => void;
  compact?: boolean;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const RECENT_LOCATIONS_KEY = '99h_recent_locations';
const FALLBACK_LOCATIONS = [
  'Gurgaon',
  'Delhi',
  'Noida',
  'Greater Noida',
  'Mumbai',
  'Bangalore',
  'Hyderabad',
  'Pune',
];

function readRecentLocations(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_LOCATIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string' && x.trim().length > 0).slice(0, 4)
      : [];
  } catch {
    return [];
  }
}

function saveRecentLocation(loc: string): string[] {
  const clean = loc.trim();
  if (!clean) return readRecentLocations();
  const prev = readRecentLocations().filter(
    (item) => item.toLowerCase() !== clean.toLowerCase()
  );
  const next = [clean, ...prev].slice(0, 4);
  try {
    localStorage.setItem(RECENT_LOCATIONS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage failures
  }
  return next;
}

export const LocationSelector: React.FC<LocationSelectorProps> = ({
  selectedLocation: propLocation,
  onLocationChange,
  compact = false,
  isOpen: controlledOpen,
  onOpenChange,
}) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;

  const setOpen = useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) {
        setInternalOpen(next);
      }
      if (onOpenChange) {
        onOpenChange(next);
      }
    },
    [controlledOpen, onOpenChange]
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [allLocations, setAllLocations] = useState<string[]>(FALLBACK_LOCATIONS);
  const [recentLocations, setRecentLocations] = useState<string[]>(() =>
    readRecentLocations()
  );
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [desktopCoords, setDesktopCoords] = useState<{
    top: number;
    left: number;
    maxHeight: number;
  }>({ top: 72, left: 16, maxHeight: 440 });

  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const {
    userLocation,
    isLocationLoading,
    locationPermission,
    detectBrowserLocation,
    setManualLocation,
    formattedLocationName,
  } = useUserLocation();

  // Load cities & localities from backend API
  useEffect(() => {
    Promise.all([
      locationsService.listCities().catch(() => null),
      locationsService.listLocalities().catch(() => null),
    ]).then(([citiesRes, locRes]) => {
      const cityNames = (citiesRes?.data || []).map((c) => c.name);
      const localityNames = (locRes?.data || []).map((l) => l.name);
      const merged = Array.from(new Set([...cityNames, ...localityNames]));
      if (merged.length > 0) {
        setAllLocations(merged);
      }
    });
  }, []);

  // Track responsive breakpoint and calculate clamped popover position on tablet/desktop
  const updateViewportLayout = useCallback(() => {
    if (typeof window === 'undefined') return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const mobile = vw < 768;
    setIsMobileViewport(mobile);

    if (!mobile && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const panelWidth = 330;
      const clampedLeft = Math.max(12, Math.min(rect.left, vw - panelWidth - 12));
      const top = Math.max(12, rect.bottom + 8);
      const maxHeight = Math.min(460, Math.max(260, vh - top - 16));
      setDesktopCoords({ top, left: clampedLeft, maxHeight });
    }
  }, []);

  useEffect(() => {
    updateViewportLayout();
    window.addEventListener('resize', updateViewportLayout);
    return () => window.removeEventListener('resize', updateViewportLayout);
  }, [updateViewportLayout]);

  useEffect(() => {
    if (!isOpen) return;
    updateViewportLayout();
    window.addEventListener('scroll', updateViewportLayout, true);

    // Focus search input after paint without triggering mobile viewport jump
    const timer = window.setTimeout(() => {
      searchInputRef.current?.focus({ preventScroll: true });
    }, 30);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', updateViewportLayout, true);
    };
  }, [isOpen, updateViewportLayout]);

  // Close on Escape key & outside interaction
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    const handleOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (triggerRef.current && triggerRef.current.contains(target)) return;
      if (panelRef.current && panelRef.current.contains(target)) return;
      setOpen(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside, { passive: true });
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [isOpen, setOpen]);

  const handleSelect = (loc: string) => {
    setManualLocation(loc);
    setRecentLocations(saveRecentLocation(loc));
    if (onLocationChange) {
      onLocationChange(loc);
    }
    setOpen(false);
    setSearchQuery('');
  };

  const handleUseCurrentLocation = async () => {
    await detectBrowserLocation();
    setOpen(false);
    setSearchQuery('');
  };

  const trimmedQuery = searchQuery.toLowerCase().trim();
  const filteredLocations = allLocations.filter((loc) =>
    loc.toLowerCase().includes(trimmedQuery)
  );

  const displayLabel = propLocation || formattedLocationName;
  const activeLocationLower = (
    propLocation ||
    userLocation?.city ||
    'Gurgaon'
  ).toLowerCase();

  const panelBody = (
    <>
      {/* Fixed Header */}
      <div className="shrink-0 px-4 pt-3.5 pb-3 border-b border-slate-100">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-900 leading-tight truncate">
              Select Location
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5 truncate">
              Search city, district or locality
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close location selector"
            className="w-7 h-7 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Full-Width Search Input */}
        <div className="mt-3 relative w-full">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search city or locality..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-9 box-border pl-8.5 pr-8 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900 focus:bg-white transition-all text-slate-900 placeholder:text-slate-400"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="p-1 rounded-full text-slate-400 hover:text-slate-700 absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Compact Current Location Button */}
        <button
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={isLocationLoading}
          className="w-full h-9 mt-2.5 px-3 rounded-xl bg-amber-50 hover:bg-amber-100/80 active:bg-amber-100 border border-amber-200/80 text-amber-900 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap overflow-hidden"
        >
          <Navigation
            className={`w-3.5 h-3.5 text-amber-600 shrink-0 ${
              isLocationLoading ? 'animate-spin' : ''
            }`}
          />
          <span className="truncate">
            {isLocationLoading ? 'Detecting Location...' : 'Use My Current Location'}
          </span>
        </button>

        {locationPermission === 'denied' && (
          <p className="text-[10px] text-amber-700 mt-1.5 px-0.5 leading-snug">
            Location access is blocked in browser settings. Choose a city below.
          </p>
        )}
      </div>

      {/* Scrollable Location Results ONLY */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain thin-scrollbar px-3.5 py-2.5">
        {!trimmedQuery && recentLocations.length > 0 && (
          <div className="mb-3">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 px-1 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>Recent</span>
            </div>
            <div className="flex flex-wrap gap-1.5 px-0.5">
              {recentLocations.map((loc) => {
                const isSelected = loc.toLowerCase() === activeLocationLower;
                return (
                  <button
                    key={`recent-${loc}`}
                    type="button"
                    onClick={() => handleSelect(loc)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {loc}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 px-1">
            {trimmedQuery ? 'Matching Locations' : 'Popular Cities & Localities'}
          </div>

          <div className="space-y-0.5 pb-1">
            {filteredLocations.map((loc) => {
              const isSelected = loc.toLowerCase() === activeLocationLower;
              return (
                <button
                  key={loc}
                  type="button"
                  onClick={() => handleSelect(loc)}
                  className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 text-white font-semibold'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950 font-medium'
                  }`}
                >
                  <span className="truncate">{loc}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                </button>
              );
            })}
            {filteredLocations.length === 0 && (
              <p className="text-xs text-slate-400 text-center py-5 px-2">
                No locations found matching &quot;{searchQuery}&quot;
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  );

  return (
    <div className="relative">
      {/* Trigger Button */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className={`flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white hover:bg-slate-50 transition-colors text-slate-800 font-medium cursor-pointer shadow-2xs ${
          compact
            ? 'px-3 py-1.5 text-xs w-full justify-between'
            : 'px-3.5 py-2 text-xs xl:text-[13px]'
        }`}
        title="Change Location"
      >
        <div className="flex items-center gap-1.5 truncate min-w-0">
          {isLocationLoading ? (
            <RefreshCw className="w-3.5 h-3.5 text-amber-500 animate-spin shrink-0" />
          ) : userLocation?.source === 'browser' ? (
            <Navigation className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          ) : (
            <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          )}
          <span className="font-semibold text-slate-900 truncate max-w-[125px] xl:max-w-[140px]">
            {displayLabel}
          </span>
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Portal Dropdown / Mobile Responsive Modal */}
      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          isMobileViewport ? (
            <div
              className="fixed inset-0 z-[120] bg-slate-950/45 backdrop-blur-[2px] flex items-start justify-center px-3 pt-16 pb-6 overflow-hidden"
              role="presentation"
            >
              <div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-label="Select Location"
                style={{
                  width: 'calc(100vw - 24px)',
                  maxWidth: '420px',
                  maxHeight: 'min(460px, 70vh)',
                  boxSizing: 'border-box',
                }}
                className="bg-white rounded-[18px] shadow-2xl border border-slate-200/90 ring-1 ring-black/5 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150"
              >
                {panelBody}
              </div>
            </div>
          ) : (
            <div
              ref={panelRef}
              role="dialog"
              aria-modal="false"
              aria-label="Select Location"
              style={{
                position: 'fixed',
                top: `${desktopCoords.top}px`,
                left: `${desktopCoords.left}px`,
                width: '330px',
                maxHeight: `${desktopCoords.maxHeight}px`,
                boxSizing: 'border-box',
              }}
              className="z-[120] bg-white rounded-2xl shadow-2xl border border-slate-200/90 ring-1 ring-black/5 flex flex-col overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150"
            >
              {panelBody}
            </div>
          ),
          document.body
        )}
    </div>
  );
};
