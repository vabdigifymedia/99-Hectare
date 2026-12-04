import React, { useState, useEffect } from 'react';
import { Search, MapPin, X, ArrowRight } from 'lucide-react';
import { locationsService } from '../../api';

interface PropertySearchBarProps {
  initialQuery?: string;
  initialLocation?: string;
  onSearch: (query: string, location: string) => void;
  placeholder?: string;
}

export const PropertySearchBar: React.FC<PropertySearchBarProps> = ({
  initialQuery = '',
  initialLocation = '',
  onSearch,
  placeholder = 'Search city, locality, project or property...'
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [selectedLocation, setSelectedLocation] = useState(initialLocation);
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [locations, setLocations] = useState<string[]>([]);

  useEffect(() => {
    Promise.all([
      locationsService.listCities().catch(() => null),
      locationsService.listLocalities().catch(() => null),
    ]).then(([citiesRes, locRes]) => {
      const cityNames = (citiesRes?.data || []).map((c) => c.name);
      const localityNames = (locRes?.data || []).map((l) => l.name);
      setLocations(Array.from(new Set([...cityNames, ...localityNames])));
    });
  }, []);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setSelectedLocation(initialLocation);
  }, [initialLocation]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query.trim(), selectedLocation.trim());
  };

  const handleSelectLocation = (loc: string) => {
    setSelectedLocation(loc);
    setShowLocationDropdown(false);
    onSearch(query.trim(), loc);
  };

  const handleClearLocation = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedLocation('');
    onSearch(query.trim(), '');
  };

  return (
    <div className="w-full bg-slate-950/70 border-b border-white/10 backdrop-blur-md py-4 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <form onSubmit={handleSubmit} className="relative">
          <div className="flex flex-col md:flex-row items-stretch bg-slate-900/90 border border-slate-700/80 rounded-2xl shadow-xl overflow-hidden focus-within:border-amber-400/80 focus-within:ring-2 focus-within:ring-amber-400/20 transition-all">
            
            {/* Location Selector */}
            <div className="relative md:w-64 border-b md:border-b-0 md:border-r border-slate-700/80">
              <button
                type="button"
                onClick={() => setShowLocationDropdown(!showLocationDropdown)}
                className="w-full h-13 px-4 flex items-center justify-between text-left text-sm text-slate-200 hover:bg-slate-800/60 transition-colors"
              >
                <div className="flex items-center gap-2.5 truncate">
                  <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className={`truncate font-medium ${selectedLocation ? 'text-white' : 'text-slate-400'}`}>
                    {selectedLocation || 'Select City / State'}
                  </span>
                </div>
                {selectedLocation && (
                  <span 
                    onClick={handleClearLocation}
                    className="p-1 hover:bg-slate-700 rounded-full text-slate-400 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </span>
                )}
              </button>

              {/* Location Suggestions Dropdown */}
              {showLocationDropdown && (
                <div className="absolute left-0 top-full mt-2 w-72 bg-slate-900 border border-slate-700/90 rounded-xl shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2">
                  <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Popular Locations
                  </div>
                  <div className="max-h-56 overflow-y-auto space-y-0.5">
                    {locations.map((loc) => (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => handleSelectLocation(loc)}
                        className={`w-full text-left px-3 py-2 text-xs rounded-lg transition-colors flex items-center justify-between ${
                          selectedLocation.toLowerCase() === loc.toLowerCase()
                            ? 'bg-amber-400/15 text-amber-300 font-semibold'
                            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        <span>{loc}</span>
                        {selectedLocation.toLowerCase() === loc.toLowerCase() && (
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Keyword / Locality Search Input */}
            <div className="flex-1 flex items-center px-4">
              <Search className="w-4 h-4 text-slate-400 shrink-0 mr-3" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={placeholder}
                className="w-full h-13 bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="p-1 text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Search CTA Button */}
            <div className="p-1.5 flex items-center justify-end">
              <button
                type="submit"
                className="w-full md:w-auto h-10 md:h-11 px-6 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 transition-all active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <span>Search</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        </form>

        {/* Quick Location Pills */}
        <div className="flex items-center gap-2 mt-3 overflow-x-auto pb-1 no-scrollbar text-xs">
          <span className="text-slate-400 shrink-0 font-medium mr-1 text-[11px] uppercase tracking-wider">
            Quick Cities:
          </span>
          {locations.slice(0, 7).map((loc) => (
            <button
              key={loc}
              type="button"
              onClick={() => handleSelectLocation(loc)}
              className={`px-2.5 py-1 rounded-full whitespace-nowrap transition-all border text-[11px] font-medium ${
                selectedLocation.toLowerCase() === loc.toLowerCase()
                  ? 'bg-amber-400 text-slate-950 border-amber-400 font-semibold shadow-sm'
                  : 'bg-slate-900/80 text-slate-300 border-slate-700/60 hover:bg-slate-800 hover:text-white hover:border-slate-600'
              }`}
            >
              {loc}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
