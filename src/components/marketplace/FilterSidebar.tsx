import React, { useState } from 'react';
import { 
  X, 
  RotateCcw, 
  ChevronDown, 
  ChevronUp, 
  Check, 
  ShieldCheck, 
  Sparkles,
  Sliders
} from 'lucide-react';
import { MarketplaceFilterState, MarketplaceRoute } from '../../types/marketplace';
import { POPULAR_LOCATIONS } from '../../data/marketplaceData';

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
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [showAllAmenities, setShowAllAmenities] = useState(false);

  // BHK list
  const bhkOptions = ['1 BHK', '2 BHK', '3 BHK', '4 BHK', '5+ BHK'];

  // Property types adapted to route
  const getPropertyTypeOptions = (): string[] => {
    if (route === 'commercial') {
      return ['Office', 'Shop', 'Showroom', 'Warehouse', 'Industrial', 'Commercial Land'];
    }
    if (route === 'land') {
      return ['Plot', 'Residential Land', 'Agricultural Land', 'Commercial Land'];
    }
    return ['Apartment', 'Villa', 'Independent House', 'Builder Floor', 'Studio', 'Plot'];
  };

  const propertyTypeOptions = getPropertyTypeOptions();

  // Price range quick presets
  const buyPricePresets = [
    { label: 'Under ₹50 L', min: null, max: 5000000 },
    { label: '₹50 L - ₹1 Cr', min: 5000000, max: 10000000 },
    { label: '₹1 Cr - ₹2.5 Cr', min: 10000000, max: 25000000 },
    { label: '₹2.5 Cr - ₹5 Cr', min: 25000000, max: 50000000 },
    { label: '₹5 Cr+', min: 50000000, max: null },
  ];

  const rentPricePresets = [
    { label: 'Under ₹25k', min: null, max: 25000 },
    { label: '₹25k - ₹50k', min: 25000, max: 50000 },
    { label: '₹50k - ₹1 L', min: 50000, max: 100000 },
    { label: '₹1 L - ₹2 L', min: 100000, max: 200000 },
    { label: '₹2 L+', min: 200000, max: null },
  ];

  const pricePresets = route === 'rent' ? rentPricePresets : buyPricePresets;

  const statusOptions = [
    'Ready to Move',
    'Under Construction',
    'New Launch',
    'Upcoming'
  ];

  const allAmenitiesList = [
    'Parking',
    'Swimming Pool',
    'Gym',
    'Security',
    'Club House',
    'Power Backup',
    'Lift',
    'Garden',
    'CCTV',
    'Gated Community',
    'Gas Pipeline',
    'EV Charging',
    'Tennis Court',
    'Pet Friendly',
    'Cafeteria'
  ];

  const visibleAmenities = showAllAmenities ? allAmenitiesList : allAmenitiesList.slice(0, 8);

  const postedByOptions = ['Owner', 'Agent', 'Builder'];
  const furnishingOptions = ['Furnished', 'Semi-Furnished', 'Unfurnished'];
  const bathroomOptions = ['1', '2', '3', '4+'];
  const facingOptions = ['North', 'East', 'North-East', 'South', 'West'];

  // Toggle helper for arrays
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

  // Active filter count calculation
  const getAppliedFiltersSummary = () => {
    const badges: { label: string; onRemove: () => void }[] = [];
    if (filterState.location) {
      badges.push({
        label: `City: ${filterState.location}`,
        onRemove: () => onUpdateFilters(p => ({ ...p, location: '' }))
      });
    }
    if (filterState.minPrice !== null || filterState.maxPrice !== null) {
      let priceTxt = 'Price';
      if (filterState.minPrice && filterState.maxPrice) {
        priceTxt = `₹${(filterState.minPrice / 100000).toFixed(0)}L - ₹${(filterState.maxPrice / 100000).toFixed(0)}L`;
      } else if (filterState.minPrice) {
        priceTxt = `> ₹${(filterState.minPrice / 100000).toFixed(0)}L`;
      } else if (filterState.maxPrice) {
        priceTxt = `< ₹${(filterState.maxPrice / 100000).toFixed(0)}L`;
      }
      badges.push({
        label: priceTxt,
        onRemove: () => onUpdateFilters(p => ({ ...p, minPrice: null, maxPrice: null }))
      });
    }
    filterState.bhk.forEach(b => {
      badges.push({
        label: b,
        onRemove: () => toggleArrayItem('bhk', b)
      });
    });
    filterState.propertyTypes.forEach(t => {
      badges.push({
        label: t,
        onRemove: () => toggleArrayItem('propertyTypes', t)
      });
    });
    filterState.status.forEach(s => {
      badges.push({
        label: s,
        onRemove: () => toggleArrayItem('status', s)
      });
    });
    filterState.postedBy.forEach(p => {
      badges.push({
        label: `By: ${p}`,
        onRemove: () => toggleArrayItem('postedBy', p)
      });
    });
    if (filterState.reraApprovedOnly) {
      badges.push({
        label: 'RERA Approved',
        onRemove: () => onUpdateFilters(p => ({ ...p, reraApprovedOnly: false }))
      });
    }
    return badges;
  };

  const appliedBadges = getAppliedFiltersSummary();

  return (
    <aside className={`w-full bg-white lg:border lg:border-slate-200/80 lg:rounded-2xl p-4 sm:p-5 space-y-6 ${className}`}>
      
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-blue-600" />
          <h2 className="font-semibold text-slate-900 text-sm tracking-wide uppercase">Filters</h2>
          {appliedBadges.length > 0 && (
            <span className="px-2 py-0.5 text-[11px] font-bold bg-blue-600 text-white rounded-full">
              {appliedBadges.length}
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {appliedBadges.length > 0 && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset All</span>
            </button>
          )}
          {isMobileDrawer && (
            <button
              type="button"
              onClick={onCloseMobileDrawer}
              className="p-1 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Applied Filters Badges */}
      {appliedBadges.length > 0 && (
        <div className="space-y-1.5 pb-3 border-b border-slate-100">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            Active Filters
          </span>
          <div className="flex flex-wrap gap-1.5">
            {appliedBadges.map((badge, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-[11px] font-medium"
              >
                <span>{badge.label}</span>
                <button
                  type="button"
                  onClick={badge.onRemove}
                  className="hover:text-blue-950 p-0.5 rounded-full hover:bg-blue-200/60 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 1. Location Filter */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
          Location
        </label>
        <select
          value={filterState.location}
          onChange={(e) => onUpdateFilters(p => ({ ...p, location: e.target.value }))}
          className="w-full text-xs font-medium bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Locations / Pan-India</option>
          {POPULAR_LOCATIONS.map(loc => (
            <option key={loc} value={loc.toLowerCase()}>{loc}</option>
          ))}
        </select>
      </div>

      {/* 2. BHK Selector (Only for Buy, Rent, or Projects) */}
      {(route === 'buy' || route === 'rent' || route === 'projects') && (
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
            BHK Configuration
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {bhkOptions.map((bhk) => {
              const isSelected = filterState.bhk.includes(bhk);
              return (
                <button
                  key={bhk}
                  type="button"
                  onClick={() => toggleArrayItem('bhk', bhk)}
                  className={`py-2 px-2 text-xs font-semibold rounded-lg border text-center transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400 hover:bg-slate-100'
                  }`}
                >
                  {bhk}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Price Range Filter */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
            Budget / Price
          </label>
          {(filterState.minPrice !== null || filterState.maxPrice !== null) && (
            <button
              type="button"
              onClick={() => onUpdateFilters(p => ({ ...p, minPrice: null, maxPrice: null }))}
              className="text-[11px] text-blue-600 hover:underline"
            >
              Clear
            </button>
          )}
        </div>

        {/* Quick Range Pills */}
        <div className="flex flex-wrap gap-1.5">
          {pricePresets.map((preset, idx) => {
            const isPresetActive = filterState.minPrice === preset.min && filterState.maxPrice === preset.max;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  if (isPresetActive) {
                    onUpdateFilters(p => ({ ...p, minPrice: null, maxPrice: null }));
                  } else {
                    onUpdateFilters(p => ({ ...p, minPrice: preset.min, maxPrice: preset.max }));
                  }
                }}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border transition-all cursor-pointer ${
                  isPresetActive
                    ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold shadow-xs'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Min & Max inputs */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <div>
            <span className="text-[10px] text-slate-400 font-medium block mb-1">Min (₹)</span>
            <input
              type="number"
              placeholder="0"
              value={filterState.minPrice ?? ''}
              onChange={(e) => {
                const val = e.target.value ? parseInt(e.target.value, 10) : null;
                onUpdateFilters(p => ({ ...p, minPrice: val }));
              }}
              className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-medium block mb-1">Max (₹)</span>
            <input
              type="number"
              placeholder="Any"
              value={filterState.maxPrice ?? ''}
              onChange={(e) => {
                const val = e.target.value ? parseInt(e.target.value, 10) : null;
                onUpdateFilters(p => ({ ...p, maxPrice: val }));
              }}
              className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* 4. Property Type */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
          Property Type
        </label>
        <div className="space-y-1.5">
          {propertyTypeOptions.map((type) => {
            const isChecked = filterState.propertyTypes.includes(type);
            return (
              <label
                key={type}
                className="flex items-center gap-2.5 text-xs text-slate-700 hover:text-slate-900 cursor-pointer py-0.5"
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleArrayItem('propertyTypes', type)}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="font-medium">{type}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* 5. Possession / Project Status */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
          Possession / Status
        </label>
        <div className="space-y-1.5">
          {statusOptions.map((status) => {
            const isChecked = filterState.status.includes(status);
            return (
              <label
                key={status}
                className="flex items-center gap-2.5 text-xs text-slate-700 hover:text-slate-900 cursor-pointer py-0.5"
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleArrayItem('status', status)}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="font-medium">{status}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* 6. RERA Approved Only Switch */}
      <div className="pt-2 pb-1 border-t border-slate-100">
        <label className="flex items-center justify-between cursor-pointer group">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-bold text-slate-800">RERA Approved Only</span>
          </div>
          <input
            type="checkbox"
            checked={filterState.reraApprovedOnly}
            onChange={(e) => onUpdateFilters(p => ({ ...p, reraApprovedOnly: e.target.checked }))}
            className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
          />
        </label>
      </div>

      {/* 7. Amenities */}
      <div className="space-y-2 pt-2 border-t border-slate-100">
        <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
          Amenities
        </label>
        <div className="space-y-1.5">
          {visibleAmenities.map((amenity) => {
            const isChecked = filterState.amenities.includes(amenity);
            return (
              <label
                key={amenity}
                className="flex items-center gap-2.5 text-xs text-slate-700 hover:text-slate-900 cursor-pointer py-0.5"
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleArrayItem('amenities', amenity)}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="font-medium">{amenity}</span>
              </label>
            );
          })}
        </div>
        {allAmenitiesList.length > 8 && (
          <button
            type="button"
            onClick={() => setShowAllAmenities(!showAllAmenities)}
            className="text-xs font-semibold text-blue-600 hover:underline pt-1 block cursor-pointer"
          >
            {showAllAmenities ? 'Show Fewer Amenities' : `+ View ${allAmenitiesList.length - 8} More`}
          </button>
        )}
      </div>

      {/* 8. Posted By */}
      <div className="space-y-2 pt-2 border-t border-slate-100">
        <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
          Posted By
        </label>
        <div className="flex flex-wrap gap-1.5">
          {postedByOptions.map((posted) => {
            const isChecked = filterState.postedBy.includes(posted);
            return (
              <button
                key={posted}
                type="button"
                onClick={() => toggleArrayItem('postedBy', posted)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-all cursor-pointer ${
                  isChecked
                    ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {posted}
              </button>
            );
          })}
        </div>
      </div>

      {/* 9. Expandable "More Filters" */}
      <div className="pt-2 border-t border-slate-100">
        <button
          type="button"
          onClick={() => setShowMoreFilters(!showMoreFilters)}
          className="w-full flex items-center justify-between text-xs font-bold text-slate-800 hover:text-blue-600 py-1.5 cursor-pointer"
        >
          <span>More Filters (Furnishing, Facing, Bathrooms)</span>
          {showMoreFilters ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showMoreFilters && (
          <div className="space-y-4 pt-3 mt-2 border-t border-slate-100">
            {/* Bathrooms */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-700 uppercase block">
                Bathrooms
              </label>
              <div className="flex gap-1.5">
                {bathroomOptions.map(b => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => toggleArrayItem('bathrooms', b)}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg border text-center cursor-pointer ${
                      filterState.bathrooms?.includes(b)
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            {/* Furnishing */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-700 uppercase block">
                Furnishing
              </label>
              <div className="space-y-1">
                {furnishingOptions.map(f => (
                  <label key={f} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filterState.furnishing?.includes(f)}
                      onChange={() => toggleArrayItem('furnishing', f)}
                      className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600"
                    />
                    <span>{f}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Facing */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-700 uppercase block">
                Facing
              </label>
              <div className="flex flex-wrap gap-1">
                {facingOptions.map(facing => (
                  <button
                    key={facing}
                    type="button"
                    onClick={() => toggleArrayItem('facing', facing)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md border cursor-pointer ${
                      filterState.facing?.includes(facing)
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {facing}
                  </button>
                ))}
              </div>
            </div>

            {/* Builder Filter */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-700 uppercase block">
                Builder / Developer
              </label>
              <input
                type="text"
                placeholder="e.g. DLF, Godrej, Prestige"
                value={filterState.builder || ''}
                onChange={(e) => onUpdateFilters(p => ({ ...p, builder: e.target.value }))}
                className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        )}
      </div>

      {/* Bottom Action for Mobile Drawer */}
      {isMobileDrawer && (
        <div className="pt-4 border-t border-slate-200 sticky bottom-0 bg-white">
          <button
            type="button"
            onClick={onCloseMobileDrawer}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl shadow-lg cursor-pointer"
          >
            Apply Filters
          </button>
        </div>
      )}

    </aside>
  );
};
