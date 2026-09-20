import React from 'react';
import { 
  Grid3X3, 
  List, 
  Map, 
  SlidersHorizontal, 
  ChevronDown,
  ChevronRight,
  Home
} from 'lucide-react';
import { MarketplaceRoute, ViewMode, SortOption, MarketplaceFilterState } from '../../types/marketplace';

interface ResultsHeaderProps {
  route: MarketplaceRoute;
  filterState: MarketplaceFilterState;
  totalCount: number;
  viewMode: ViewMode;
  onViewChange: (view: ViewMode) => void;
  sortOption: SortOption;
  onSortChange: (sort: SortOption) => void;
  onOpenMobileFilters: () => void;
  activeFilterCount: number;
  onNavigateHome: () => void;
}

export const ResultsHeader: React.FC<ResultsHeaderProps> = ({
  route,
  filterState,
  totalCount,
  viewMode,
  onViewChange,
  sortOption,
  onSortChange,
  onOpenMobileFilters,
  activeFilterCount,
  onNavigateHome,
}) => {
  // Compute Dynamic Eyebrow, Heading, and Supporting Text
  let eyebrow = 'BUY PROPERTY';
  let defaultHeading = 'Properties for Sale';
  let supportingText = 'Find apartments, villas, houses, plots and commercial properties across India.';

  if (route === 'rent') {
    eyebrow = 'RENT PROPERTY';
    defaultHeading = 'Properties for Rent';
    supportingText = 'Discover homes and spaces available for rent across India.';
  } else if (route === 'projects') {
    eyebrow = 'NEW & UPCOMING';
    defaultHeading = 'Residential Projects';
    supportingText = 'Explore new launches, under-construction and ready-to-move projects.';
  } else if (route === 'commercial') {
    eyebrow = 'COMMERCIAL REAL ESTATE';
    defaultHeading = 'Commercial Properties';
    supportingText = 'Find offices, shops, showrooms, warehouses and industrial spaces.';
  } else if (route === 'land') {
    eyebrow = 'LAND & PLOTS';
    defaultHeading = 'Land & Plots';
    supportingText = 'Explore residential plots, agricultural land and commercial land.';
  }

  // Generate dynamic heading based on active filters
  let dynamicHeading = defaultHeading;
  const locationText = filterState.location 
    ? filterState.location.charAt(0).toUpperCase() + filterState.location.slice(1)
    : '';
  
  const bhkText = filterState.bhk && filterState.bhk.length > 0 && !filterState.bhk.includes('Any BHK')
    ? filterState.bhk.join(' / ')
    : '';

  const propertyTypeText = filterState.propertyTypes && filterState.propertyTypes.length > 0 && !filterState.propertyTypes.includes('All')
    ? filterState.propertyTypes.join(', ')
    : '';

  if (route === 'buy' || route === 'rent') {
    const action = route === 'buy' ? 'for Sale' : 'for Rent';
    if (bhkText && propertyTypeText && locationText) {
      dynamicHeading = `${bhkText} ${propertyTypeText}s ${action} in ${locationText}`;
    } else if (bhkText && locationText) {
      dynamicHeading = `${bhkText} Properties ${action} in ${locationText}`;
    } else if (propertyTypeText && locationText) {
      dynamicHeading = `${propertyTypeText}s ${action} in ${locationText}`;
    } else if (locationText) {
      dynamicHeading = `Properties ${action} in ${locationText}`;
    }
  } else if (locationText) {
    dynamicHeading = `${defaultHeading} in ${locationText}`;
  }

  const sortLabels: Record<SortOption, string> = {
    relevance: 'Relevance',
    newest: 'Newest',
    price_asc: 'Price — Low to High',
    price_desc: 'Price — High to Low',
    area_asc: 'Area — Low to High',
    area_desc: 'Area — High to Low',
  };

  return (
    <div className="w-full bg-white border-b border-slate-200/80 pt-6 pb-5 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-4">
        
        {/* Breadcrumbs */}
        <nav className="flex items-center space-x-2 text-xs text-slate-500">
          <button 
            onClick={onNavigateHome}
            className="flex items-center gap-1 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </button>
          <ChevronRight className="w-3 h-3 text-slate-400" />
          <span className="capitalize text-slate-700 font-medium">{route}</span>
          {locationText && (
            <>
              <ChevronRight className="w-3 h-3 text-slate-400" />
              <span className="text-slate-900 font-semibold">{locationText}</span>
            </>
          )}
        </nav>

        {/* Heading & Meta Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold tracking-widest uppercase text-blue-600 mb-1">
              {eyebrow}
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight">
              {dynamicHeading}
            </h1>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              {supportingText}
            </p>
          </div>

          {/* Results Count Badge */}
          <div className="flex items-center shrink-0">
            <div className="bg-slate-100 text-slate-800 text-xs sm:text-sm font-semibold px-3 py-1.5 rounded-lg border border-slate-200">
              <span className="text-blue-600 font-bold mr-1">{totalCount.toLocaleString()}</span> 
              {totalCount === 1 ? 'Property Found' : 'Properties Found'}
            </div>
          </div>
        </div>

        {/* Action Controls: Sort, View Toggle (Grid/List/Map), Mobile Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          
          {/* Mobile Filter Button */}
          <div className="lg:hidden flex items-center gap-2">
            <button
              onClick={onOpenMobileFilters}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold shadow-sm hover:bg-slate-800 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 bg-amber-400 text-slate-950 rounded-full font-bold text-[10px]">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 text-xs sm:text-sm">
            <span className="text-slate-500 font-medium">Sort By:</span>
            <div className="relative inline-block">
              <select
                value={sortOption}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="appearance-none bg-slate-50 hover:bg-slate-100 border border-slate-300 text-slate-800 text-xs sm:text-sm font-medium py-1.5 pl-3 pr-8 rounded-lg cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
              >
                {Object.entries(sortLabels).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Grid / List / Map Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => onViewChange('grid')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Grid View"
            >
              <Grid3X3 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Grid</span>
            </button>
            <button
              type="button"
              onClick={() => onViewChange('list')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="List View"
            >
              <List className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">List</span>
            </button>
            <button
              type="button"
              onClick={() => onViewChange('map')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'map'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Map View"
            >
              <Map className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Map</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
