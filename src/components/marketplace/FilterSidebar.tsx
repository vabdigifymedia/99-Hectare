import React, { useState, useEffect } from 'react';
import { 
  X, 
  RotateCcw, 
  ChevronDown, 
  ChevronRight, 
  SlidersHorizontal,
  MapPin,
  IndianRupee,
  Home,
  Check
} from 'lucide-react';
import { MarketplaceFilterState, MarketplaceRoute } from '../../types/marketplace';
import { locationsService, amenitiesService } from '../../api';

interface FilterSidebarProps {
  route: MarketplaceRoute;
  filterState: MarketplaceFilterState;
  onUpdateFilters: (updater: (prev: MarketplaceFilterState) => MarketplaceFilterState) => void;
  onResetFilters: () => void;
  className?: string;
  isMobileDrawer?: boolean;
  onCloseMobileDrawer?: () => void;
}

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  route,
  filterState,
  onUpdateFilters,
  onResetFilters,
  className = '',
  isMobileDrawer = false,
  onCloseMobileDrawer
}) => {
  const [furnishingExpanded, setFurnishingExpanded] = useState(false);
  const [amenitiesExpanded, setAmenitiesExpanded] = useState(false);
  const [moreFiltersExpanded, setMoreFiltersExpanded] = useState(false);
  const [cities, setCities] = useState<{ id: number; name: string }[]>([]);
  const [localities, setLocalities] = useState<{ id: number; city_id: number; name: string }[]>([]);
  const [amenitiesList, setAmenitiesList] = useState<string[]>([
    'Parking', 'Swimming Pool', 'Gym', 'Security', 'Club House', 'Power Backup', 'Lift', 'Garden', 'CCTV'
  ]);

  useEffect(() => {
    locationsService.listCities().then((res) => {
      if (res?.data && res.data.length > 0) setCities(res.data);
    }).catch(() => {});
    locationsService.listLocalities().then((res) => {
      if (res?.data && res.data.length > 0) setLocalities(res.data);
    }).catch(() => {});
    amenitiesService.list().then((res) => {
      if (res?.data && res.data.length > 0) setAmenitiesList(res.data.map((a) => a.name));
    }).catch(() => {});
  }, []);

  const currentCityKey = (filterState.location || '').toLowerCase();
  const matchedCity = cities.find((c) => c.name.toLowerCase() === currentCityKey);
  const subLocalities = matchedCity
    ? localities.filter((l) => l.city_id === matchedCity.id).map((l) => l.name)
    : localities.map((l) => l.name);

  // Dynamic Property Type options with reference mockup counts
  const getPropertyTypesWithCounts = () => {
    switch (route) {
      case 'rent':
        return [
          { name: 'Apartment', count: 124 },
          { name: 'Villa', count: 32 },
          { name: 'Independent House', count: 18 },
          { name: 'Builder Floor', count: 12 },
          { name: 'PG / Co-living', count: 8 },
        ];
      case 'buy':
        return [
          { name: 'Apartment', count: 148 },
          { name: 'Villa', count: 42 },
          { name: 'Independent House', count: 28 },
          { name: 'Builder Floor', count: 24 },
          { name: 'Plot', count: 36 },
        ];
      case 'projects':
        return [
          { name: 'New Launch', count: 45 },
          { name: 'Under Construction', count: 68 },
          { name: 'Ready to Move', count: 32 },
          { name: 'Luxury Villas', count: 18 },
        ];
      case 'commercial':
        return [
          { name: 'Office Space', count: 42 },
          { name: 'Retail Shop', count: 28 },
          { name: 'Showroom', count: 16 },
          { name: 'Warehouse', count: 12 },
          { name: 'Industrial Land', count: 8 },
        ];
      case 'land':
        return [
          { name: 'Residential Plot', count: 54 },
          { name: 'Agricultural Land', count: 22 },
          { name: 'Commercial Land', count: 15 },
          { name: 'Farmhouse Plot', count: 10 },
        ];
      default:
        return [
          { name: 'Apartment', count: 124 },
          { name: 'Villa', count: 32 },
          { name: 'Independent House', count: 18 },
          { name: 'Builder Floor', count: 12 },
        ];
    }
  };

  const propertyTypes = getPropertyTypesWithCounts();

  // BHK Configuration options with reference mockup counts
  const bhkOptions = [
    { label: '1 BHK', value: '1 BHK', count: 24 },
    { label: '2 BHK', value: '2 BHK', count: 56 },
    { label: '3 BHK', value: '3 BHK', count: 74 },
    { label: '4 BHK+', value: '4 BHK', count: 18 },
  ];

  const toggleArrayItem = (key: keyof MarketplaceFilterState, item: string) => {
    onUpdateFilters((prev) => {
      const currentList = (prev[key] as string[]) || [];
      const exists = currentList.includes(item);
      const nextList = exists 
        ? currentList.filter(x => x !== item)
        : [...currentList, item];
      return { ...prev, [key]: nextList };
    });
  };

  const furnishingOptions = ['Furnished', 'Semi Furnished', 'Unfurnished'];

  // Min and Max price defaults
  const isRent = route === 'rent';
  const minPriceVal = filterState.minPrice !== null ? `₹ ${filterState.minPrice.toLocaleString('en-IN')}` : isRent ? '₹ 20,000' : '₹ 50,000';
  const maxPriceVal = filterState.maxPrice !== null ? `₹ ${filterState.maxPrice.toLocaleString('en-IN')}` : isRent ? '₹ 2,00,000' : '₹ 5,00,00,000';

  return (
    <aside className={`w-full bg-white border border-slate-200/90 rounded-2xl p-5 space-y-6 shadow-xs ${className}`}>
      
      {/* Header: Filters + Clear All */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-slate-800" />
          <h2 className="font-bold text-slate-900 text-sm tracking-wide">Filters</h2>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResetFilters}
            className="text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
          >
            Clear All
          </button>
          {isMobileDrawer && (
            <button
              type="button"
              onClick={onCloseMobileDrawer}
              className="p-1 text-slate-400 hover:text-slate-700 rounded-lg ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* 1. Location Section */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
          <MapPin className="w-3.5 h-3.5 text-slate-500" />
          <span>Location</span>
        </div>

        {/* City Select */}
        <div className="relative">
          <select
            value={filterState.location || ''}
            onChange={(e) => onUpdateFilters(p => ({ ...p, location: e.target.value }))}
            className="w-full text-xs font-semibold bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 appearance-none focus:outline-none focus:border-slate-400 cursor-pointer shadow-2xs"
          >
            <option value="">All Cities</option>
            {cities.map(c => (
              <option key={c.id} value={c.name.toLowerCase()}>{c.name}</option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Sector / Sub-Locality Select */}
        <div className="relative">
          <select
            value={filterState.query || ''}
            onChange={(e) => onUpdateFilters(p => ({ ...p, query: e.target.value }))}
            className="w-full text-xs font-semibold bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 appearance-none focus:outline-none focus:border-slate-400 cursor-pointer shadow-2xs"
          >
            <option value="">All Localities / Sectors</option>
            {subLocalities.map(sub => (
              <option key={sub} value={sub}>{sub}</option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Sub Locality (Optional) text placeholder selector */}
        <div className="relative">
          <select
            className="w-full text-xs font-medium text-slate-400 bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 appearance-none focus:outline-none focus:border-slate-400 cursor-pointer shadow-2xs"
            defaultValue=""
          >
            <option value="" disabled>Sub Locality (Optional)</option>
            <option value="block-a">Block A / Phase 1</option>
            <option value="block-b">Block B / Phase 2</option>
            <option value="block-c">Block C / Extension</option>
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* 2. Price Range Section */}
      <div className="space-y-3 pt-3 border-t border-slate-100">
        <div className="flex items-center justify-between text-xs font-bold text-slate-900">
          <div className="flex items-center gap-1.5">
            <IndianRupee className="w-3.5 h-3.5 text-slate-500" />
            <span>Price Range</span>
          </div>
        </div>

        {/* Min and Max Inputs matching reference */}
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-slate-50/80 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800">
            {minPriceVal}
          </div>
          <span className="text-[11px] text-slate-400 font-medium">to</span>
          <div className="flex-1 bg-slate-50/80 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800 text-right">
            {maxPriceVal}
          </div>
        </div>

        {/* Dual Slider bar visual mockup */}
        <div className="pt-2 px-1">
          <div className="relative w-full h-1.5 bg-slate-200 rounded-full">
            <div className="absolute left-[10%] right-[20%] h-full bg-slate-900 rounded-full" />
            {/* Left handle */}
            <div className="absolute left-[10%] top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-slate-900 border-2 border-white shadow-sm cursor-pointer" />
            {/* Right handle */}
            <div className="absolute right-[20%] top-1/2 -translate-y-1/2 translate-x-1/2 w-4 h-4 rounded-full bg-slate-900 border-2 border-white shadow-sm cursor-pointer" />
          </div>
        </div>
      </div>

      {/* 3. Property Type Section */}
      <div className="space-y-2.5 pt-3 border-t border-slate-100">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
          <Home className="w-3.5 h-3.5 text-slate-500" />
          <span>Property Type</span>
        </div>

        <div className="space-y-2">
          {propertyTypes.map((item) => {
            const isChecked = filterState.propertyTypes.some(t => t.toLowerCase() === item.name.toLowerCase());
            return (
              <label
                key={item.name}
                className="flex items-center justify-between text-xs text-slate-700 hover:text-slate-950 cursor-pointer group select-none"
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleArrayItem('propertyTypes', item.name)}
                    className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900 cursor-pointer"
                  />
                  <span className="font-medium">{item.name}</span>
                </div>
                <span className="text-[11px] text-slate-400 font-normal">
                  ({item.count})
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* 4. BHK Section (For Rent, Buy, Projects) */}
      {(route === 'rent' || route === 'buy' || route === 'projects') && (
        <div className="space-y-2.5 pt-3 border-t border-slate-100">
          <div className="text-xs font-bold text-slate-900">
            BHK
          </div>

          <div className="space-y-2">
            {bhkOptions.map((bhk) => {
              const isChecked = filterState.bhk.includes(bhk.value);
              return (
                <label
                  key={bhk.label}
                  className="flex items-center justify-between text-xs text-slate-700 hover:text-slate-950 cursor-pointer group select-none"
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleArrayItem('bhk', bhk.value)}
                      className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900 cursor-pointer"
                    />
                    <span className="font-medium">{bhk.label}</span>
                  </div>
                  <span className="text-[11px] text-slate-400 font-normal">
                    ({bhk.count})
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. Collapsible Furnishing Section */}
      <div className="pt-3 border-t border-slate-100">
        <button
          type="button"
          onClick={() => setFurnishingExpanded(!furnishingExpanded)}
          className="w-full flex items-center justify-between text-xs font-bold text-slate-900 hover:text-slate-700 cursor-pointer"
        >
          <span>Furnishing</span>
          <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${furnishingExpanded ? 'rotate-90' : ''}`} />
        </button>

        {furnishingExpanded && (
          <div className="space-y-2 pt-2.5 animate-in fade-in">
            {furnishingOptions.map((furn) => (
              <label key={furn} className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filterState.furnishing?.includes(furn)}
                  onChange={() => toggleArrayItem('furnishing', furn)}
                  className="w-3.5 h-3.5 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                />
                <span>{furn}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* 6. Collapsible Amenities Section */}
      <div className="pt-3 border-t border-slate-100">
        <button
          type="button"
          onClick={() => setAmenitiesExpanded(!amenitiesExpanded)}
          className="w-full flex items-center justify-between text-xs font-bold text-slate-900 hover:text-slate-700 cursor-pointer"
        >
          <span>Amenities</span>
          <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${amenitiesExpanded ? 'rotate-90' : ''}`} />
        </button>

        {amenitiesExpanded && (
          <div className="space-y-2 pt-2.5 animate-in fade-in">
            {amenitiesList.map((amenity) => (
              <label key={amenity} className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filterState.amenities?.includes(amenity)}
                  onChange={() => toggleArrayItem('amenities', amenity)}
                  className="w-3.5 h-3.5 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                />
                <span>{amenity}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* 7. Collapsible More Filters Section */}
      <div className="pt-3 border-t border-slate-100">
        <button
          type="button"
          onClick={() => setMoreFiltersExpanded(!moreFiltersExpanded)}
          className="w-full flex items-center justify-between text-xs font-bold text-slate-900 hover:text-slate-700 cursor-pointer"
        >
          <span>More Filters</span>
          <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${moreFiltersExpanded ? 'rotate-90' : ''}`} />
        </button>

        {moreFiltersExpanded && (
          <div className="space-y-3 pt-2.5 text-xs animate-in fade-in">
            <div>
              <span className="text-[11px] font-bold text-slate-700 uppercase block mb-1.5">Bathrooms</span>
              <div className="flex gap-1">
                {['1', '2', '3', '4+'].map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => toggleArrayItem('bathrooms', b)}
                    className={`flex-1 py-1.5 rounded-lg border text-center font-semibold text-xs cursor-pointer ${
                      filterState.bathrooms?.includes(b)
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-xs font-semibold text-slate-800">RERA Approved Only</span>
                <input
                  type="checkbox"
                  checked={filterState.reraApprovedOnly}
                  onChange={(e) => onUpdateFilters(p => ({ ...p, reraApprovedOnly: e.target.checked }))}
                  className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                />
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Drawer Bottom Action */}
      {isMobileDrawer && (
        <div className="pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={onCloseMobileDrawer}
            className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer"
          >
            Apply Filters
          </button>
        </div>
      )}

    </aside>
  );
};
