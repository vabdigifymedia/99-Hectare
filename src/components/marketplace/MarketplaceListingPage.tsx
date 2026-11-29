import React, { useState, useMemo, useEffect } from 'react';
import { 
  MarketplaceRoute, 
  MarketplaceProperty, 
  MarketplaceProject, 
  MarketplaceFilterState, 
  ViewMode, 
  SortOption 
} from '../../types/marketplace';
import {
  propertiesService,
  projectsService,
  locationsService,
  buildersService,
  ApiError,
} from '../../api';
import type { PropertyListParams, CityResponse, LocalityResponse, BuilderResponse } from '../../api/types';
import { mapPropertyResponseToMarketplace, mapProjectResponseToMarketplace } from '../../utils/propertyAdapter';
import { ListingHero } from './ListingHero';
import { CategoryTabs } from './CategoryTabs';
import { ResultsSummary } from './ResultsSummary';
import { FilterSidebar } from './FilterSidebar';
import { PropertyListCard } from './PropertyListCard';
import { ProjectCard } from './ProjectCard';
import { CommercialCard } from './CommercialCard';
import { LandCard } from './LandCard';
import { RightMapPanel } from './RightMapPanel';
import { PropertyMap } from './PropertyMap';
import { QuickViewModal } from './QuickViewModal';
import { ContactAgentModal } from './ContactAgentModal';
import { CompareDrawer } from './CompareDrawer';
import { CompareModal } from './CompareModal';
import { EmptyState } from './EmptyState';
import { PagePropertySearch } from '../navbar/PagePropertySearch';
import { useUserLocation } from '../../hooks/useUserLocation';
import { getNearbyProperties } from '../../utils/nearbyProperties';
import { ChevronLeft, ChevronRight, SlidersHorizontal, Sparkles, Bell, X, Check } from 'lucide-react';

interface MarketplaceListingPageProps {
  route: MarketplaceRoute;
  filterState: MarketplaceFilterState;
  updateFilters: (updater: (prev: MarketplaceFilterState) => MarketplaceFilterState) => void;
  resetFilters: () => void;
  sortOption: SortOption;
  changeSort: (sort: SortOption) => void;
  viewMode: ViewMode;
  changeView: (view: ViewMode) => void;
  savedPropertyIds: string[];
  onToggleSaveProperty: (property: MarketplaceProperty | MarketplaceProject) => void;
  onSelectPropertyDetails: (property: MarketplaceProperty) => void;
  onSelectProjectDetails: (project: MarketplaceProject) => void;
  onNavigateHome: () => void;
}

export const MarketplaceListingPage: React.FC<MarketplaceListingPageProps> = ({
  route,
  filterState,
  updateFilters,
  resetFilters,
  sortOption,
  changeSort,
  viewMode,
  changeView,
  savedPropertyIds,
  onToggleSaveProperty,
  onSelectPropertyDetails,
  onSelectProjectDetails,
  onNavigateHome,
}) => {
  const { userLocation } = useUserLocation();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [quickViewProperty, setQuickViewProperty] = useState<MarketplaceProperty | null>(null);
  const [contactItem, setContactItem] = useState<MarketplaceProperty | MarketplaceProject | null>(null);
  const [comparedProperties, setComparedProperties] = useState<MarketplaceProperty[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);
  const [alertSubmitted, setAlertSubmitted] = useState(false);
  const [alertEmail, setAlertEmail] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Live Backend Data State
  const [backendItems, setBackendItems] = useState<(MarketplaceProperty | MarketplaceProject)[] | null>(null);
  const [backendTotal, setBackendTotal] = useState<number | null>(null);
  const [loadingBackend, setLoadingBackend] = useState<boolean>(false);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  // Filter calculation
  const isProjectsRoute = route === 'projects';

  // Live Backend Fetch
  useEffect(() => {
    let active = true;
    setLoadingBackend(true);
    setBackendError(null);

    async function loadData() {
      try {
        if (isProjectsRoute) {
          const pParams: any = {
            page: currentPage,
            page_size: itemsPerPage,
          };
          if (filterState.query) pParams.search = filterState.query;
          if (filterState.minPrice) pParams.min_price = filterState.minPrice;
          if (filterState.maxPrice) pParams.max_price = filterState.maxPrice;

          const [res, citiesRes, locRes, buildersRes] = await Promise.all([
            projectsService.list(pParams),
            locationsService.listCities().catch(() => null),
            locationsService.listLocalities().catch(() => null),
            buildersService.list({ page_size: 50 }).catch(() => null),
          ]);

          const citiesMap = new Map<number, CityResponse>((citiesRes?.data || []).map((c) => [c.id, c]));
          const localitiesMap = new Map<number, LocalityResponse>((locRes?.data || []).map((l) => [l.id, l]));
          const buildersMap = new Map<number, BuilderResponse>((buildersRes?.data || []).map((b) => [b.id, b]));

          if (active && res) {
            let mapped = res.data.map((p) =>
              mapProjectResponseToMarketplace(p, { cities: citiesMap, localities: localitiesMap, builders: buildersMap })
            );
            if (filterState.location) {
              const locQ = filterState.location.toLowerCase();
              mapped = mapped.filter(
                (p) => p.city.toLowerCase().includes(locQ) || p.location.toLowerCase().includes(locQ)
              );
            }
            if (filterState.builder) {
              const bQ = filterState.builder.toLowerCase();
              mapped = mapped.filter((p) => p.builder.toLowerCase().includes(bQ));
            }
            setBackendItems(mapped);
            setBackendTotal(filterState.location || filterState.builder ? mapped.length : res.total);
            setLoadingBackend(false);
            return;
          }
        } else {
          const params: PropertyListParams = {
            page: currentPage,
            page_size: itemsPerPage,
          };
          if (filterState.query) params.search = filterState.query;
          if (filterState.location) params.city = filterState.location;
          if (route === 'buy') params.listing_type = 'SALE';
          else if (route === 'rent') params.listing_type = 'RENT';
          else if (route === 'commercial') params.listing_type = 'COMMERCIAL';
          else if (route === 'land') params.listing_type = 'PLOT';

          if (filterState.propertyTypes && filterState.propertyTypes.length > 0 && filterState.propertyTypes[0] !== 'All') {
            const firstType = filterState.propertyTypes[0].toLowerCase();
            if (firstType.includes('apartment')) params.property_type = 'apartment';
            else if (firstType.includes('villa')) params.property_type = 'villa';
            else if (firstType.includes('plot') || firstType.includes('land')) params.property_type = 'plot';
            else if (firstType.includes('office') || firstType.includes('commercial') || firstType.includes('shop')) params.property_type = 'commercial';
            else params.property_type = firstType;
          }
          if (filterState.minPrice) params.min_price = filterState.minPrice;
          if (filterState.maxPrice) params.max_price = filterState.maxPrice;
          if (filterState.bhk && filterState.bhk.length > 0) {
            const bNum = Number(filterState.bhk[0].replace(/\D/g, ''));
            if (bNum) params.bedrooms = bNum;
          }
          if (filterState.bathrooms && filterState.bathrooms.length > 0) {
            const bathNum = Number(filterState.bathrooms[0].replace(/\D/g, ''));
            if (bathNum) params.bathrooms = bathNum;
          }
          if (filterState.furnishing && filterState.furnishing.length > 0) {
            const f = filterState.furnishing[0].toLowerCase();
            if (f.includes('semi')) params.furnishing_status = 'semi-furnished';
            else if (f.includes('un')) params.furnishing_status = 'unfurnished';
            else if (f.includes('furn')) params.furnishing_status = 'fully-furnished';
          }
          if (filterState.reraApprovedOnly) {
            params.is_verified = true;
          }
          if (sortOption === 'price_asc' || sortOption === 'price_desc' || sortOption === 'area_asc' || sortOption === 'area_desc' || sortOption === 'newest') {
            params.sort_by = sortOption;
          }

          const res = await propertiesService.list(params);
          if (active && res) {
            setBackendItems(res.data.map(mapPropertyResponseToMarketplace));
            setBackendTotal(res.total);
            setLoadingBackend(false);
            return;
          }
        }
      } catch (err) {
        if (active) {
          setBackendError(err instanceof ApiError ? err.message : 'Unable to load listings from server.');
        }
      }

      if (active) {
        setBackendItems([]);
        setBackendTotal(0);
        setLoadingBackend(false);
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, [route, filterState, sortOption, currentPage, isProjectsRoute, reloadTick]);

  // Reset page when route or search query changes
  useEffect(() => {
    setCurrentPage(1);
  }, [route, filterState.query, filterState.location]);

  const totalItems = backendTotal !== null ? backendTotal : 0;
  const allMatchedItems = backendItems !== null ? backendItems : [];

  // Backend already returns the requested page slice; enrich with user location distance
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const paginatedItems = useMemo(() => {
    if (allMatchedItems.length === 0) return [];
    return getNearbyProperties(userLocation, allMatchedItems, { minResultsThreshold: 1 }).items;
  }, [allMatchedItems, userLocation]);

  // Compute counts by property type for CategoryTabs
  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    allMatchedItems.forEach((p) => {
      const t = (p.propertyType || '').toLowerCase();
      counts[t] = (counts[t] || 0) + 1;
    });
    return counts;
  }, [allMatchedItems, isProjectsRoute]);

  // Category Tab handler
  const handleSelectCategory = (category: string) => {
    setCurrentPage(1);
    updateFilters(prev => ({
      ...prev,
      categoryTab: category,
      propertyTypes: category === 'All' ? [] : [category]
    }));
  };

  const handleAlertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertEmail) return;
    setAlertSubmitted(true);
    setTimeout(() => {
      setIsAlertModalOpen(false);
      setAlertSubmitted(false);
      setAlertEmail('');
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col font-sans text-slate-800">
      
      {/* 0. Sticky Page-Specific Property Search Bar directly BELOW Global Navbar */}
      <PagePropertySearch
        route={route}
        filterState={filterState}
        updateFilters={updateFilters}
        resetFilters={resetFilters}
        onOpenMobileFilter={() => setMobileFilterOpen(true)}
      />

      {/* 1. Cinematic Hero Section with Category-Specific Real-Estate Imagery */}
      <ListingHero route={route} />

      {/* 2. Main Page Container */}
      <div className="max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-5 flex-1">
        
        {/* Category Tabs & Sort By Dropdown */}
        <CategoryTabs
          route={route}
          activeCategory={filterState.categoryTab || 'All'}
          onSelectCategory={handleSelectCategory}
          totalCount={totalItems}
          typeCounts={typeCounts}
          sortOption={sortOption}
          onSortChange={changeSort}
        />

        {/* Compact 4-Column Information Summary Strip */}
        <ResultsSummary
          route={route}
          totalCount={totalItems}
          cityName={filterState.location || 'Gurgaon'}
        />

        {/* Mobile Filter & View Toggle Bar */}
        <div className="lg:hidden flex items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-white border border-slate-200 rounded-xl font-bold text-xs text-slate-900 shadow-2xs"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
          </button>

          <button
            type="button"
            onClick={() => changeView(viewMode === 'map' ? 'grid' : 'map')}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-slate-900 text-white rounded-xl font-bold text-xs shadow-2xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{viewMode === 'map' ? 'List View' : 'Map View'}</span>
          </button>
        </div>

        {/* 3. Main 3-Column Layout: Left Filter Sidebar + Center Property Results + Right Map Panel */}
        <div className="flex flex-col lg:flex-row gap-6 items-start pt-2">
          
          {/* Left Column: Filter Sidebar (approx 280px) */}
          <div className="hidden lg:block w-72 lg:w-80 shrink-0 sticky top-24">
            <FilterSidebar
              route={route}
              filterState={filterState}
              onUpdateFilters={(fn) => {
                setCurrentPage(1);
                updateFilters(fn);
              }}
              onResetFilters={() => {
                setCurrentPage(1);
                resetFilters();
              }}
            />
          </div>

          {/* Center Column: Property / Project Cards Canvas */}
          <div className="flex-1 w-full min-w-0 space-y-5">
            
            {/* If Full Map View is toggled */}
            {backendError && (
              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center justify-between gap-3 text-xs text-rose-800">
                <span>{backendError}</span>
                <button
                  type="button"
                  onClick={() => setReloadTick((t) => t + 1)}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-semibold hover:bg-rose-700 cursor-pointer shrink-0"
                >
                  Retry
                </button>
              </div>
            )}
            {viewMode === 'map' ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>Live Interactive Map with Property Pins</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => changeView('grid')}
                    className="text-xs font-bold text-slate-900 hover:underline"
                  >
                    Switch to List
                  </button>
                </div>

                <PropertyMap
                  properties={isProjectsRoute ? [] : (allMatchedItems as MarketplaceProperty[])}
                  onSelectProperty={(p) => onSelectPropertyDetails(p)}
                  selectedCity={filterState.location}
                />
              </div>
            ) : totalItems === 0 ? (
              /* Empty State */
              <EmptyState
                onResetFilters={resetFilters}
                onExploreAll={() => {
                  resetFilters();
                  updateFilters(p => ({ ...p, location: '', query: '' }));
                }}
                keyword={filterState.query}
                location={filterState.location}
              />
            ) : (
              /* Results Cards List */
              <div className={`space-y-4 transition-opacity duration-200 ${loadingBackend ? 'opacity-60 pointer-events-none' : 'opacity-100'}`}>
                {isProjectsRoute ? (
                  (paginatedItems as MarketplaceProject[]).map((proj) => (
                    <ProjectCard
                      key={proj.id}
                      project={proj}
                      isSaved={savedPropertyIds.includes(proj.id)}
                      onToggleSave={onToggleSaveProperty}
                      onSelectProject={onSelectProjectDetails}
                    />
                  ))
                ) : route === 'commercial' ? (
                  (paginatedItems as MarketplaceProperty[]).map((prop) => (
                    <CommercialCard
                      key={prop.id}
                      property={prop}
                      isSaved={savedPropertyIds.includes(prop.id)}
                      onToggleSave={onToggleSaveProperty}
                      onSelect={onSelectPropertyDetails}
                    />
                  ))
                ) : route === 'land' ? (
                  (paginatedItems as MarketplaceProperty[]).map((prop) => (
                    <LandCard
                      key={prop.id}
                      property={prop}
                      isSaved={savedPropertyIds.includes(prop.id)}
                      onToggleSave={onToggleSaveProperty}
                      onSelect={onSelectPropertyDetails}
                    />
                  ))
                ) : (
                  (paginatedItems as MarketplaceProperty[]).map((prop) => (
                    <PropertyListCard
                      key={prop.id}
                      property={prop}
                      isSaved={savedPropertyIds.includes(prop.id)}
                      onToggleSave={onToggleSaveProperty}
                      onSelect={onSelectPropertyDetails}
                    />
                  ))
                )}

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="pt-6 pb-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200">
                    <div className="text-xs text-slate-500 font-medium">
                      Showing <strong className="text-slate-900">{((currentPage - 1) * itemsPerPage) + 1}</strong> to{' '}
                      <strong className="text-slate-900">{Math.min(currentPage * itemsPerPage, totalItems)}</strong> of{' '}
                      <strong className="text-slate-900">{totalItems}</strong> properties
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={currentPage === 1}
                        onClick={() => {
                          setCurrentPage(prev => Math.max(prev - 1, 1));
                          window.scrollTo({ top: 350, behavior: 'smooth' });
                        }}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        <span>Previous</span>
                      </button>

                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                        <button
                          key={pageNum}
                          type="button"
                          onClick={() => {
                            setCurrentPage(pageNum);
                            window.scrollTo({ top: 350, behavior: 'smooth' });
                          }}
                          className={`w-8 h-8 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            currentPage === pageNum
                              ? 'bg-slate-900 text-white shadow-xs'
                              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {pageNum}
                        </button>
                      ))}

                      <button
                        type="button"
                        disabled={currentPage === totalPages}
                        onClick={() => {
                          setCurrentPage(prev => Math.min(prev + 1, totalPages));
                          window.scrollTo({ top: 350, behavior: 'smooth' });
                        }}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
                      >
                        <span>Next</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

              </div>
            )}

          </div>

          {/* Right Column: Map Preview + Nearby Localities + Promotional Card (approx 300px) */}
          <div className="hidden xl:block w-80 shrink-0 sticky top-24">
            <RightMapPanel
              route={route}
              activeCity={filterState.location || 'Gurgaon'}
              onOpenFullMap={() => changeView('map')}
              onSelectLocality={(loc) => {
                if (loc !== 'all') {
                  updateFilters(p => ({ ...p, query: loc }));
                }
              }}
              onOpenAlertModal={() => setIsAlertModalOpen(true)}
            />
          </div>

        </div>

      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs lg:hidden flex justify-end animate-in fade-in">
          <div 
            className="w-full max-w-md bg-white min-h-screen flex flex-col shadow-2xl animate-in slide-in-from-right"
            onClick={(e) => e.stopPropagation()}
          >
            <FilterSidebar
              route={route}
              filterState={filterState}
              onUpdateFilters={(fn) => {
                setCurrentPage(1);
                updateFilters(fn);
              }}
              onResetFilters={() => {
                setCurrentPage(1);
                resetFilters();
              }}
              isMobileDrawer={true}
              onCloseMobileDrawer={() => setMobileFilterOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Property Alert Modal */}
      {isAlertModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div 
            className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 animate-in fade-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-500" />
                <h3 className="font-bold text-slate-900 text-sm">Instant Property Alerts</h3>
              </div>
              <button 
                type="button" 
                onClick={() => setIsAlertModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-md"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {alertSubmitted ? (
              <div className="py-8 text-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                  <Check className="w-6 h-6 stroke-[3]" />
                </div>
                <h4 className="font-bold text-slate-900 text-base">Alert Created Successfully!</h4>
                <p className="text-xs text-slate-500">You will receive notifications for verified listings in {filterState.location || 'Gurgaon'}.</p>
              </div>
            ) : (
              <form onSubmit={handleAlertSubmit} className="space-y-4 pt-3">
                <p className="text-xs text-slate-600">
                  Receive verified property matches directly to your inbox as soon as new listings are posted.
                </p>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 uppercase block mb-1">
                    Your Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={alertEmail}
                    onChange={(e) => setAlertEmail(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  Activate Alerts
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Quick View Modal */}
      {quickViewProperty && (
        <QuickViewModal
          property={quickViewProperty}
          onClose={() => setQuickViewProperty(null)}
          isSaved={savedPropertyIds.includes(quickViewProperty.id)}
          onToggleSave={onToggleSaveProperty}
          onOpenFullDetail={onSelectPropertyDetails}
          onOpenContactModal={(p) => setContactItem(p)}
        />
      )}

      {/* Contact Agent Modal */}
      {contactItem && (
        <ContactAgentModal
          item={contactItem}
          onClose={() => setContactItem(null)}
        />
      )}

      {/* Compare Floating Drawer & Modal */}
      <CompareDrawer
        comparedProperties={comparedProperties}
        onRemove={(id) => setComparedProperties(p => p.filter(x => x.id !== id))}
        onClearAll={() => setComparedProperties([])}
        onOpenCompareModal={() => setIsCompareModalOpen(true)}
      />

      {isCompareModalOpen && (
        <CompareModal
          properties={comparedProperties}
          onClose={() => setIsCompareModalOpen(false)}
          onRemove={(id) => setComparedProperties(p => p.filter(x => x.id !== id))}
          onSelectProperty={onSelectPropertyDetails}
        />
      )}

    </div>
  );
};
