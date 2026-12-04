import React, { useState, useEffect, useRef } from 'react';
import { Search, ChevronDown, MapPin, SlidersHorizontal, RotateCcw, Navigation, Check, X } from 'lucide-react';
import { MarketplaceRoute, MarketplaceFilterState } from '../../types/marketplace';
import { useUserLocation } from '../../hooks/useUserLocation';
import { locationsService } from '../../api';

interface PagePropertySearchProps {
  route: MarketplaceRoute;
  filterState: MarketplaceFilterState;
  updateFilters: (updater: (prev: MarketplaceFilterState) => MarketplaceFilterState) => void;
  resetFilters: () => void;
  onOpenMobileFilter?: () => void;
}

export const PagePropertySearch: React.FC<PagePropertySearchProps> = ({
  route,
  filterState,
  updateFilters,
  resetFilters,
  onOpenMobileFilter,
}) => {
  const { userLocation, setManualLocation, detectBrowserLocation } = useUserLocation();
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState(filterState.query);
  const [cityOptions, setCityOptions] = useState<string[]>([]);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    locationsService.listCities()
      .then((res) => {
        if (Array.isArray(res?.data)) {
          setCityOptions(res.data.map((c) => c.name));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setSearchInput(filterState.query);
  }, [filterState.query]);

  useEffect(() => {
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, []);

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      updateFilters((prev) => ({ ...prev, query: value }));
    }, 2000);
  };

  // Configuration options per route
  const getCategoryTitle = () => {
    switch (route) {
      case 'buy': return 'Buy Property';
      case 'rent': return 'Rent Property';
      case 'projects': return 'New Projects';
      case 'commercial': return 'Commercial';
      case 'land': return 'Land & Plots';
      default: return 'Property Search';
    }
  };

  // Property / Project / Commercial / Land Types
  const getPropertyTypes = () => {
    switch (route) {
      case 'commercial':
        return ['All Types', 'Office', 'Shop', 'Showroom', 'Warehouse', 'Industrial', 'Commercial Building', 'SCO Plot'];
      case 'land':
        return ['All Types', 'Residential Plot', 'Agricultural Land', 'Commercial Land', 'Farmhouse Plot', 'Industrial Land'];
      case 'projects':
        return ['All Projects', 'Luxury Apartments', 'Gated Community', 'Villas', 'High-Rise', 'Penthouse'];
      default:
        return ['All Types', 'Apartment', 'Villa', 'Builder Floor', 'Independent House', 'Penthouse', 'Studio'];
    }
  };

  // Budget / Rent Ranges
  const getBudgetRanges = () => {
    if (route === 'rent') {
      return [
        { label: 'Any Rent', min: null, max: null },
        { label: 'Under ₹25,000', min: null, max: 25000 },
        { label: '₹25k - ₹50k', min: 25000, max: 50000 },
        { label: '₹50k - ₹1 Lakh', min: 50000, max: 100000 },
        { label: '₹1 Lakh - ₹2 Lakh', min: 100000, max: 200000 },
        { label: '₹2 Lakh+', min: 200000, max: null },
      ];
    }
    return [
      { label: 'Any Budget', min: null, max: null },
      { label: 'Under ₹50 Lakh', min: null, max: 5000000 },
      { label: '₹50 Lakh - ₹1 Cr', min: 5000000, max: 10000000 },
      { label: '₹1 Cr - ₹3 Cr', min: 10000000, max: 30000000 },
      { label: '₹3 Cr - ₹5 Cr', min: 30000000, max: 50000000 },
      { label: '₹5 Cr+', min: 50000000, max: null },
    ];
  };

  // BHK / Configurations
  const bhkOptions = ['Any BHK', '1 BHK', '2 BHK', '3 BHK', '4 BHK', '5+ BHK'];

  // 6th Column per route (Area / Furnishing / Possession / Property Status / Road Width)
  const getSixthColumnData = () => {
    switch (route) {
      case 'rent':
        return {
          title: 'Furnishing',
          options: ['Any Furnishing', 'Furnished', 'Semi-Furnished', 'Unfurnished'],
          selected: filterState.furnishing?.[0] || 'Any Furnishing',
          onSelect: (val: string) => {
            updateFilters((prev) => ({
              ...prev,
              furnishing: val === 'Any Furnishing' ? [] : [val],
            }));
            setActiveDropdown(null);
          },
        };
      case 'projects':
        return {
          title: 'Possession',
          options: ['Any Possession', 'Ready to Move', 'Under Construction', 'New Launch', 'Within 1 Year'],
          selected: filterState.status?.[0] || 'Any Possession',
          onSelect: (val: string) => {
            updateFilters((prev) => ({
              ...prev,
              status: val === 'Any Possession' ? [] : [val],
            }));
            setActiveDropdown(null);
          },
        };
      case 'commercial':
        return {
          title: 'Property Status',
          options: ['Any Status', 'Ready to Move', 'Bare Shell', 'Warm Shell', 'Fully Furnished'],
          selected: filterState.status?.[0] || 'Any Status',
          onSelect: (val: string) => {
            updateFilters((prev) => ({
              ...prev,
              status: val === 'Any Status' ? [] : [val],
            }));
            setActiveDropdown(null);
          },
        };
      case 'land':
        return {
          title: 'Road Width',
          options: ['Any Width', '12m - 18m Road', '24m Wide Road', '30m+ Main Arterial', 'Corner Plot'],
          selected: filterState.facing?.[0] || 'Any Width',
          onSelect: (val: string) => {
            updateFilters((prev) => ({
              ...prev,
              facing: val === 'Any Width' ? [] : [val],
            }));
            setActiveDropdown(null);
          },
        };
      case 'buy':
      default:
        return {
          title: 'Area (sq ft)',
          options: ['Any Area', 'Under 1000 sq ft', '1000 - 2000 sq ft', '2000 - 3500 sq ft', '3500+ sq ft'],
          selected:
            filterState.minArea && filterState.maxArea
              ? `${filterState.minArea} - ${filterState.maxArea} sq ft`
              : filterState.minArea
              ? `${filterState.minArea}+ sq ft`
              : filterState.maxArea
              ? `Under ${filterState.maxArea} sq ft`
              : 'Any Area',
          onSelect: (val: string) => {
            if (val === 'Under 1000 sq ft') {
              updateFilters((prev) => ({ ...prev, minArea: null, maxArea: 1000 }));
            } else if (val === '1000 - 2000 sq ft') {
              updateFilters((prev) => ({ ...prev, minArea: 1000, maxArea: 2000 }));
            } else if (val === '2000 - 3500 sq ft') {
              updateFilters((prev) => ({ ...prev, minArea: 2000, maxArea: 3500 }));
            } else if (val === '3500+ sq ft') {
              updateFilters((prev) => ({ ...prev, minArea: 3500, maxArea: null }));
            } else {
              updateFilters((prev) => ({ ...prev, minArea: null, maxArea: null }));
            }
            setActiveDropdown(null);
          },
        };
    }
  };

  const sixthCol = getSixthColumnData();
  const selectedType = filterState.propertyTypes?.[0] || 'All Types';
  const selectedBhk = filterState.bhk?.[0] || 'Any BHK';

  const getBudgetText = () => {
    if (filterState.minPrice && filterState.maxPrice) {
      if (route === 'rent') {
        return `₹${filterState.minPrice / 1000}k - ₹${filterState.maxPrice / 1000}k`;
      }
      return `₹${filterState.minPrice / 10000000}Cr - ₹${filterState.maxPrice / 10000000}Cr`;
    }
    if (filterState.minPrice) {
      return route === 'rent'
        ? `₹${filterState.minPrice / 1000}k+`
        : `₹${filterState.minPrice / 10000000}Cr+`;
    }
    if (filterState.maxPrice) {
      return route === 'rent'
        ? `Under ₹${filterState.maxPrice / 1000}k`
        : `Under ₹${filterState.maxPrice / 100000}L`;
    }
    return route === 'rent' ? 'Monthly Rent' : 'Budget';
  };

  return (
    <div className="sticky top-[64px] sm:top-[72px] lg:top-[76px] z-30 w-full bg-white border-b border-slate-200/90 shadow-2xs transition-all">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
        
        {/* Desktop Sticky Search Control Bar */}
        <div className="hidden lg:flex items-center gap-2 bg-slate-50/90 border border-slate-200/90 rounded-2xl p-1.5 shadow-2xs">
          
          {/* 1. Category Tag */}
           <div className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold shrink-0 flex items-center gap-1.5 shadow-2xs">
             <span>{getCategoryTitle()}</span>
           </div>

           {/* 1.5 Search Text Input */}
           <div className="relative flex-1 min-w-[200px] max-w-md">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
             <input
               type="text"
               value={searchInput}
                onChange={(e) => handleSearchChange(e.target.value)}
               placeholder="Search city, locality, project or property..."
               className="w-full pl-9 pr-4 py-1.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/20 transition-all"
             />
             {searchInput && (
               <button
                 type="button"
                  onClick={() => {
                    setSearchInput('');
                    if (debounceTimer.current) clearTimeout(debounceTimer.current);
                    updateFilters((prev) => ({ ...prev, query: '' }));
                  }}
                 className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
               >
                 <X className="w-3 h-3" />
               </button>
             )}
           </div>

           {/* 2. City / Location Filter */}
          <div className="relative px-2 border-r border-slate-200 shrink-0">
            <button
              type="button"
              onClick={() => setActiveDropdown(activeDropdown === 'location' ? null : 'location')}
              className="px-2.5 py-1.5 rounded-xl hover:bg-white text-left transition-colors flex items-center gap-1.5 text-xs text-slate-800 font-semibold cursor-pointer border border-transparent hover:border-slate-200"
            >
              {userLocation?.source === 'browser' ? (
                <Navigation className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <MapPin className="w-3.5 h-3.5 text-amber-500" />
              )}
              <span className="truncate max-w-[100px]">{filterState.location || userLocation?.city || 'Gurgaon'}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {activeDropdown === 'location' && (
              <div className="absolute left-0 top-full mt-2 w-52 bg-white border border-slate-200 rounded-xl shadow-xl p-2 z-50 animate-in fade-in">
                <button
                  type="button"
                  onClick={() => {
                    detectBrowserLocation();
                    setActiveDropdown(null);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-900 text-xs font-semibold flex items-center gap-2 mb-1.5 hover:bg-amber-100 transition-colors cursor-pointer"
                >
                  <Navigation className="w-3.5 h-3.5 text-amber-600" />
                  <span>Use Current Location</span>
                </button>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1">
                  Popular Cities
                </div>
                <div className="max-h-40 overflow-y-auto space-y-0.5">
                  {cityOptions.map((loc) => {
                    const isSel = (filterState.location || userLocation?.city || 'Gurgaon').toLowerCase() === loc.toLowerCase();
                    return (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => {
                          setManualLocation(loc);
                          updateFilters((prev) => ({ ...prev, location: loc }));
                          setActiveDropdown(null);
                        }}
                        className={`w-full text-left px-2.5 py-1.5 text-xs rounded-lg flex items-center justify-between transition-colors cursor-pointer ${
                          isSel ? 'bg-slate-900 text-white font-semibold' : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <span>{loc}</span>
                        {isSel && <Check className="w-3 h-3 text-amber-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 3. Property / Project Type Dropdown */}
          <div className="relative flex-1">
            <button
              type="button"
              onClick={() => setActiveDropdown(activeDropdown === 'type' ? null : 'type')}
              className="w-full px-3 py-2 text-left rounded-xl hover:bg-white transition-colors flex items-center justify-between text-xs cursor-pointer border border-transparent hover:border-slate-200"
            >
              <div className="truncate">
                <span className="text-[10px] text-slate-400 block font-medium">Property Type</span>
                <span className="text-slate-900 font-semibold truncate block">{selectedType}</span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-1" />
            </button>

            {activeDropdown === 'type' && (
              <div className="absolute left-0 top-full mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-xl p-1.5 z-50 animate-in fade-in">
                {getPropertyTypes().map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      updateFilters((prev) => ({
                        ...prev,
                        propertyTypes: t === 'All Types' || t === 'All Projects' ? [] : [t],
                      }));
                      setActiveDropdown(null);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 text-xs rounded-lg transition-colors cursor-pointer ${
                      selectedType === t ? 'bg-slate-900 text-white font-semibold' : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 4. Budget / Rent Dropdown */}
          <div className="relative flex-1">
            <button
              type="button"
              onClick={() => setActiveDropdown(activeDropdown === 'budget' ? null : 'budget')}
              className="w-full px-3 py-2 text-left rounded-xl hover:bg-white transition-colors flex items-center justify-between text-xs cursor-pointer border border-transparent hover:border-slate-200"
            >
              <div className="truncate">
                <span className="text-[10px] text-slate-400 block font-medium">
                  {route === 'rent' ? 'Monthly Rent' : 'Budget'}
                </span>
                <span className="text-slate-900 font-semibold truncate block">{getBudgetText()}</span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-1" />
            </button>

            {activeDropdown === 'budget' && (
              <div className="absolute left-0 top-full mt-2 w-52 bg-white border border-slate-200 rounded-xl shadow-xl p-1.5 z-50 animate-in fade-in">
                {getBudgetRanges().map((b) => (
                  <button
                    key={b.label}
                    type="button"
                    onClick={() => {
                      updateFilters((prev) => ({
                        ...prev,
                        minPrice: b.min,
                        maxPrice: b.max,
                      }));
                      setActiveDropdown(null);
                    }}
                    className="w-full text-left px-2.5 py-1.5 text-xs rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 5. BHK / Configuration Dropdown */}
          <div className="relative flex-1">
            <button
              type="button"
              onClick={() => setActiveDropdown(activeDropdown === 'bhk' ? null : 'bhk')}
              className="w-full px-3 py-2 text-left rounded-xl hover:bg-white transition-colors flex items-center justify-between text-xs cursor-pointer border border-transparent hover:border-slate-200"
            >
              <div className="truncate">
                <span className="text-[10px] text-slate-400 block font-medium">BHK / Config</span>
                <span className="text-slate-900 font-semibold truncate block">{selectedBhk}</span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-1" />
            </button>

            {activeDropdown === 'bhk' && (
              <div className="absolute left-0 top-full mt-2 w-40 bg-white border border-slate-200 rounded-xl shadow-xl p-1.5 z-50 animate-in fade-in">
                {bhkOptions.map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => {
                      updateFilters((prev) => ({
                        ...prev,
                        bhk: b === 'Any BHK' ? [] : [b],
                      }));
                      setActiveDropdown(null);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 text-xs rounded-lg transition-colors cursor-pointer ${
                      selectedBhk === b ? 'bg-slate-900 text-white font-semibold' : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 6. Dynamic Context Column (Area, Furnishing, Possession, Status, Road Width) */}
          <div className="relative flex-1">
            <button
              type="button"
              onClick={() => setActiveDropdown(activeDropdown === 'sixth' ? null : 'sixth')}
              className="w-full px-3 py-2 text-left rounded-xl hover:bg-white transition-colors flex items-center justify-between text-xs cursor-pointer border border-transparent hover:border-slate-200"
            >
              <div className="truncate">
                <span className="text-[10px] text-slate-400 block font-medium">{sixthCol.title}</span>
                <span className="text-slate-900 font-semibold truncate block">{sixthCol.selected}</span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-1" />
            </button>

            {activeDropdown === 'sixth' && (
              <div className="absolute left-0 top-full mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-xl p-1.5 z-50 animate-in fade-in">
                {sixthCol.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => sixthCol.onSelect(opt)}
                    className="w-full text-left px-2.5 py-1.5 text-xs rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Reset Filters Icon */}
          <button
            type="button"
            onClick={resetFilters}
            className="p-2.5 text-slate-400 hover:text-slate-800 hover:bg-slate-200/70 rounded-xl transition-colors shrink-0 cursor-pointer"
            title="Reset Filters"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Search CTA Button */}
          <button
            type="button"
            onClick={() => {
              // Trigger smooth scroll to results
              window.scrollTo({ top: 120, behavior: 'smooth' });
            }}
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-2xs shrink-0"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search</span>
          </button>

        </div>

        {/* Mobile Sticky Filter & Search Summary Strip */}
        <div className="lg:hidden flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 truncate">
            <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
            <span className="truncate">{getCategoryTitle()} • {filterState.location || 'Gurgaon'}</span>
          </div>

          <button
            type="button"
            onClick={onOpenMobileFilter}
            className="px-3.5 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs flex items-center gap-1.5 shrink-0 shadow-2xs cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
          </button>
        </div>

      </div>
    </div>
  );
};
