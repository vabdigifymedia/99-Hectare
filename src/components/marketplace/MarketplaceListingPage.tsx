import React, { useState, useMemo } from 'react';
import { 
  MarketplaceRoute, 
  MarketplaceProperty, 
  MarketplaceProject, 
  MarketplaceFilterState, 
  ViewMode, 
  SortOption 
} from '../../types/marketplace';
import { propertyService } from '../../services/propertyService';
import { PropertySearchBar } from './PropertySearchBar';
import { ResultsHeader } from './ResultsHeader';
import { CategoryTabs } from './CategoryTabs';
import { FilterSidebar } from './FilterSidebar';
import { PropertyCard } from './PropertyCard';
import { PropertyListCard } from './PropertyListCard';
import { ProjectCard } from './ProjectCard';
import { CommercialCard } from './CommercialCard';
import { LandCard } from './LandCard';
import { PropertyMap } from './PropertyMap';
import { QuickViewModal } from './QuickViewModal';
import { ContactAgentModal } from './ContactAgentModal';
import { CompareDrawer } from './CompareDrawer';
import { CompareModal } from './CompareModal';
import { EmptyState } from './EmptyState';
import { PropertyCardSkeleton } from './PropertyCardSkeleton';
import { ChevronLeft, ChevronRight, SlidersHorizontal, Sparkles } from 'lucide-react';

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
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [quickViewProperty, setQuickViewProperty] = useState<MarketplaceProperty | null>(null);
  const [contactItem, setContactItem] = useState<MarketplaceProperty | MarketplaceProject | null>(null);
  const [comparedProperties, setComparedProperties] = useState<MarketplaceProperty[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Filter calculation
  const isProjectsRoute = route === 'projects';

  const propertyResults = useMemo(() => {
    if (isProjectsRoute) return { items: [], totalMatched: 0, isFallback: false };
    return propertyService.filterProperties(route, filterState, sortOption);
  }, [route, filterState, sortOption, isProjectsRoute]);

  const projectResults = useMemo(() => {
    if (!isProjectsRoute) return { items: [], totalMatched: 0, isFallback: false };
    return propertyService.filterProjects(filterState, sortOption);
  }, [filterState, sortOption, isProjectsRoute]);

  const totalItems = isProjectsRoute ? projectResults.totalMatched : propertyResults.totalMatched;
  const allMatchedItems = isProjectsRoute ? projectResults.items : propertyResults.items;

  // Pagination slice
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return allMatchedItems.slice(start, start + itemsPerPage);
  }, [allMatchedItems, currentPage, itemsPerPage]);

  // Active filters count for badge
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filterState.location) count++;
    if (filterState.query) count++;
    if (filterState.minPrice !== null || filterState.maxPrice !== null) count++;
    if (filterState.bhk.length > 0) count += filterState.bhk.length;
    if (filterState.propertyTypes.length > 0) count += filterState.propertyTypes.length;
    if (filterState.status.length > 0) count += filterState.status.length;
    if (filterState.amenities.length > 0) count += filterState.amenities.length;
    if (filterState.postedBy.length > 0) count += filterState.postedBy.length;
    if (filterState.reraApprovedOnly) count++;
    return count;
  }, [filterState]);

  // Compare toggles
  const handleToggleCompare = (prop: MarketplaceProperty) => {
    setComparedProperties(prev => {
      const exists = prev.some(p => p.id === prop.id);
      if (exists) {
        return prev.filter(p => p.id !== prop.id);
      }
      if (prev.length >= 4) {
        alert('You can compare a maximum of 4 properties at a time.');
        return prev;
      }
      return [...prev, prop];
    });
  };

  const handleRemoveCompare = (id: string) => {
    setComparedProperties(prev => prev.filter(p => p.id !== id));
  };

  const handleClearCompare = () => {
    setComparedProperties([]);
  };

  // Search handler from Top Search Bar
  const handleTopSearch = (query: string, location: string) => {
    setCurrentPage(1);
    updateFilters(prev => ({
      ...prev,
      query,
      location,
    }));
  };

  // Category Tab handler
  const handleSelectCategory = (category: string) => {
    setCurrentPage(1);
    updateFilters(prev => ({
      ...prev,
      categoryTab: category,
    }));
  };

  // Quick Brochure download handler
  const handleDownloadBrochure = (project: MarketplaceProject) => {
    alert(`Downloading verified brochure for ${project.name} (RERA: ${project.reraId})`);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      
      {/* 1. Large Top Search Bar */}
      <PropertySearchBar
        initialQuery={filterState.query}
        initialLocation={filterState.location}
        onSearch={handleTopSearch}
        placeholder={
          isProjectsRoute
            ? 'Search residential projects, builders, or localities...'
            : route === 'commercial'
            ? 'Search office spaces, retail shops, or business parks...'
            : route === 'land'
            ? 'Search residential plots, agricultural land, or acreages...'
            : 'Search locality, project, BHK, or property name...'
        }
      />

      {/* 2. Results Header (Breadcrumb, Title, Results count, Sort, Grid/List/Map toggle) */}
      <ResultsHeader
        route={route}
        filterState={filterState}
        totalCount={totalItems}
        viewMode={viewMode}
        onViewChange={changeView}
        sortOption={sortOption}
        onSortChange={changeSort}
        onOpenMobileFilters={() => setMobileFilterOpen(true)}
        activeFilterCount={activeFiltersCount}
        onNavigateHome={onNavigateHome}
      />

      {/* 3. Category Sub-Tabs */}
      <CategoryTabs
        route={route}
        activeCategory={filterState.categoryTab || 'All'}
        onSelectCategory={handleSelectCategory}
      />

      {/* 4. Main Body: Filter Sidebar + Content Area */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex-1">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          
          {/* Left Sidebar (Desktop, 300px) */}
          <div className="hidden lg:block w-72 lg:w-80 shrink-0 sticky top-4">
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

          {/* Right Main Grid / List / Map Canvas */}
          <div className="flex-1 w-full min-w-0 space-y-6">
            
            {/* If Map View is selected */}
            {viewMode === 'map' ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>Interactive Map View with live price pins</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => changeView('grid')}
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    Switch back to Grid
                  </button>
                </div>

                <PropertyMap
                  properties={isProjectsRoute ? [] : (allMatchedItems as MarketplaceProperty[])}
                  onSelectProperty={(p) => setQuickViewProperty(p)}
                  selectedCity={filterState.location}
                />
              </div>
            ) : totalItems === 0 ? (
              /* Empty State when zero results match */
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
              /* Results List / Grid */
              <div className="space-y-6">
                
                {/* Grid View */}
                {viewMode === 'grid' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-6">
                    {isProjectsRoute ? (
                      (paginatedItems as MarketplaceProject[]).map((proj) => (
                        <ProjectCard
                          key={proj.id}
                          project={proj}
                          isSaved={savedPropertyIds.includes(proj.id)}
                          onToggleSave={onToggleSaveProperty}
                          onSelectProject={onSelectProjectDetails}
                          onDownloadBrochure={handleDownloadBrochure}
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
                          onContactAgent={(p) => setContactItem(p)}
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
                          onContactAgent={(p) => setContactItem(p)}
                        />
                      ))
                    ) : (
                      (paginatedItems as MarketplaceProperty[]).map((prop) => (
                        <PropertyCard
                          key={prop.id}
                          property={prop}
                          isSaved={savedPropertyIds.includes(prop.id)}
                          onToggleSave={onToggleSaveProperty}
                          isCompared={comparedProperties.some(p => p.id === prop.id)}
                          onToggleCompare={handleToggleCompare}
                          onQuickView={(p) => setQuickViewProperty(p)}
                          onSelect={onSelectPropertyDetails}
                        />
                      ))
                    )}
                  </div>
                )}

                {/* List View */}
                {viewMode === 'list' && (
                  <div className="space-y-5">
                    {isProjectsRoute ? (
                      (paginatedItems as MarketplaceProject[]).map((proj) => (
                        <ProjectCard
                          key={proj.id}
                          project={proj}
                          isSaved={savedPropertyIds.includes(proj.id)}
                          onToggleSave={onToggleSaveProperty}
                          onSelectProject={onSelectProjectDetails}
                          onDownloadBrochure={handleDownloadBrochure}
                        />
                      ))
                    ) : (
                      (paginatedItems as MarketplaceProperty[]).map((prop) => (
                        <PropertyListCard
                          key={prop.id}
                          property={prop}
                          isSaved={savedPropertyIds.includes(prop.id)}
                          onToggleSave={onToggleSaveProperty}
                          isCompared={comparedProperties.some(p => p.id === prop.id)}
                          onToggleCompare={handleToggleCompare}
                          onQuickView={(p) => setQuickViewProperty(p)}
                          onSelect={onSelectPropertyDetails}
                          onContactAgent={(p) => setContactItem(p)}
                        />
                      ))
                    )}
                  </div>
                )}

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="pt-8 pb-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200">
                    <div className="text-xs text-slate-500">
                      Showing <span className="font-bold text-slate-800">{((currentPage - 1) * itemsPerPage) + 1}</span> to{' '}
                      <span className="font-bold text-slate-800">{Math.min(currentPage * itemsPerPage, totalItems)}</span> of{' '}
                      <span className="font-bold text-slate-800">{totalItems}</span> properties
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={currentPage === 1}
                        onClick={() => {
                          setCurrentPage(prev => Math.max(prev - 1, 1));
                          window.scrollTo({ top: 300, behavior: 'smooth' });
                        }}
                        className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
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
                            window.scrollTo({ top: 300, behavior: 'smooth' });
                          }}
                          className={`w-8 h-8 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            currentPage === pageNum
                              ? 'bg-blue-600 text-white shadow-sm'
                              : 'text-slate-700 hover:bg-slate-200/60'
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
                          window.scrollTo({ top: 300, behavior: 'smooth' });
                        }}
                        className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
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

        </div>
      </main>

      {/* 5. Mobile Filter Drawer (Modal / Bottom Sheet) */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm lg:hidden flex justify-end animate-in fade-in">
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

      {/* 6. Quick View Modal */}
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

      {/* 7. Contact Agent Modal */}
      {contactItem && (
        <ContactAgentModal
          item={contactItem}
          onClose={() => setContactItem(null)}
        />
      )}

      {/* 8. Compare Floating Drawer */}
      <CompareDrawer
        comparedProperties={comparedProperties}
        onRemove={handleRemoveCompare}
        onClearAll={handleClearCompare}
        onOpenCompareModal={() => setIsCompareModalOpen(true)}
      />

      {/* 9. Compare Modal */}
      {isCompareModalOpen && (
        <CompareModal
          properties={comparedProperties}
          onClose={() => setIsCompareModalOpen(false)}
          onRemove={handleRemoveCompare}
          onSelectProperty={onSelectPropertyDetails}
        />
      )}

    </div>
  );
};
