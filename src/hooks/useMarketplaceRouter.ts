import { useState, useEffect, useCallback } from 'react';
import { MarketplaceRoute, MarketplaceFilterState, ViewMode, SortOption } from '../types/marketplace';

export interface RouterState {
  currentPath: string;
  route: MarketplaceRoute;
  filterState: MarketplaceFilterState;
  sortOption: SortOption;
  viewMode: ViewMode;
}

export function parseRouteFromPath(pathname: string): MarketplaceRoute {
  const clean = pathname.toLowerCase().replace(/^\/+|\/+$/g, '');
  if (clean.startsWith('property/') || clean === 'property') return 'property';
  if (clean === 'buy') return 'buy';
  if (clean === 'rent') return 'rent';
  if (clean === 'projects') return 'projects';
  if (clean === 'commercial') return 'commercial';
  if (clean === 'land') return 'land';
  return 'home';
}

export function parsePropertySlug(pathname: string): string | null {
  const match = pathname.match(/^\/?property\/([^/?#]+)/i);
  return match ? decodeURIComponent(match[1]) : null;
}

export function parseFiltersFromUrl(route: MarketplaceRoute, search: string): MarketplaceFilterState {
  const params = new URLSearchParams(search);
  
  const location = params.get('location') || params.get('city') || '';
  const query = params.get('q') || params.get('query') || '';
  const bhkParam = params.get('bhk') || '';
  const typeParam = params.get('propertyType') || params.get('type') || '';
  const statusParam = params.get('status') || '';
  const minPriceParam = params.get('minPrice');
  const maxPriceParam = params.get('maxPrice');
  const minAreaParam = params.get('minArea');
  const maxAreaParam = params.get('maxArea');
  const amenitiesParam = params.get('amenities') || '';
  const postedByParam = params.get('postedBy') || '';
  const categoryTabParam = params.get('category') || 'All';
  const builderParam = params.get('builder') || '';
  const reraParam = params.get('rera');

  const bhkList: string[] = [];
  if (bhkParam) {
    bhkParam.split(',').forEach(b => {
      const trimmed = b.trim();
      if (trimmed) {
        bhkList.push(trimmed.toLowerCase().includes('bhk') ? trimmed : `${trimmed} BHK`);
      }
    });
  }

  const propertyTypes: string[] = [];
  if (typeParam) {
    typeParam.split(',').forEach(t => {
      const trimmed = t.trim();
      if (trimmed) propertyTypes.push(trimmed);
    });
  }

  const statusList: string[] = [];
  if (statusParam) {
    statusParam.split(',').forEach(s => {
      const trimmed = s.trim();
      if (trimmed === 'ready-to-move' || trimmed === 'ready') statusList.push('Ready to Move');
      else if (trimmed === 'under-construction' || trimmed === 'construction') statusList.push('Under Construction');
      else if (trimmed === 'new-launch' || trimmed === 'launch') statusList.push('New Launch');
      else if (trimmed === 'upcoming') statusList.push('Upcoming');
      else statusList.push(trimmed);
    });
  }

  const amenitiesList: string[] = [];
  if (amenitiesParam) {
    amenitiesParam.split(',').forEach(a => {
      if (a.trim()) amenitiesList.push(a.trim());
    });
  }

  const postedByList: string[] = [];
  if (postedByParam) {
    postedByParam.split(',').forEach(p => {
      if (p.trim()) postedByList.push(p.trim());
    });
  }

  return {
    route,
    location,
    query,
    transactionType: route === 'rent' ? 'Rent' : 'Buy',
    minPrice: minPriceParam ? parseInt(minPriceParam, 10) : null,
    maxPrice: maxPriceParam ? parseInt(maxPriceParam, 10) : null,
    bhk: bhkList,
    propertyTypes,
    minArea: minAreaParam ? parseInt(minAreaParam, 10) : null,
    maxArea: maxAreaParam ? parseInt(maxAreaParam, 10) : null,
    status: statusList,
    amenities: amenitiesList,
    postedBy: postedByList,
    categoryTab: categoryTabParam,
    bathrooms: [],
    parking: [],
    furnishing: [],
    facing: [],
    floor: [],
    ageOfProperty: [],
    reraApprovedOnly: reraParam === 'true' || reraParam === '1',
    builder: builderParam
  };
}

export function buildQueryString(filters: MarketplaceFilterState, sort?: SortOption, view?: ViewMode): string {
  const params = new URLSearchParams();

  if (filters.location) params.set('location', filters.location.toLowerCase());
  if (filters.query) params.set('query', filters.query);
  if (filters.bhk && filters.bhk.length > 0) {
    const rawBhk = filters.bhk.map(b => b.replace(/[^0-9+]/g, '')).filter(Boolean);
    if (rawBhk.length > 0) params.set('bhk', rawBhk.join(','));
  }
  if (filters.propertyTypes && filters.propertyTypes.length > 0) {
    params.set('propertyType', filters.propertyTypes.join(',').toLowerCase());
  }
  if (filters.status && filters.status.length > 0) {
    const formatted = filters.status.map(s => s.toLowerCase().replace(/\s+/g, '-'));
    params.set('status', formatted.join(','));
  }
  if (filters.minPrice !== null && filters.minPrice > 0) params.set('minPrice', String(filters.minPrice));
  if (filters.maxPrice !== null && filters.maxPrice > 0) params.set('maxPrice', String(filters.maxPrice));
  if (filters.minArea !== null && filters.minArea > 0) params.set('minArea', String(filters.minArea));
  if (filters.maxArea !== null && filters.maxArea > 0) params.set('maxArea', String(filters.maxArea));
  if (filters.amenities && filters.amenities.length > 0) params.set('amenities', filters.amenities.join(','));
  if (filters.postedBy && filters.postedBy.length > 0) params.set('postedBy', filters.postedBy.join(','));
  if (filters.categoryTab && filters.categoryTab !== 'All') params.set('category', filters.categoryTab.toLowerCase());
  if (filters.builder) params.set('builder', filters.builder);
  if (filters.reraApprovedOnly) params.set('rera', 'true');

  if (sort && sort !== 'relevance') params.set('sort', sort);
  if (view && view !== 'grid') params.set('view', view);

  const str = params.toString();
  return str ? `?${str}` : '';
}

export function useMarketplaceRouter() {
  const [currentPath, setCurrentPath] = useState(() => window.location.pathname);
  const [currentSearch, setCurrentSearch] = useState(() => window.location.search);
  
  const route = parseRouteFromPath(currentPath);
  const [filterState, setFilterState] = useState<MarketplaceFilterState>(() => 
    parseFiltersFromUrl(route, window.location.search)
  );

  const initialParams = new URLSearchParams(window.location.search);
  const [sortOption, setSortOption] = useState<SortOption>(() => 
    (initialParams.get('sort') as SortOption) || 'relevance'
  );
  const [viewMode, setViewMode] = useState<ViewMode>(() => 
    (initialParams.get('view') as ViewMode) || 'grid'
  );

  // Synchronize on browser history popstate (back/forward)
  useEffect(() => {
    const handlePopState = () => {
      const pathname = window.location.pathname;
      const search = window.location.search;
      setCurrentPath(pathname);
      setCurrentSearch(search);
      const newRoute = parseRouteFromPath(pathname);
      setFilterState(parseFiltersFromUrl(newRoute, search));
      const params = new URLSearchParams(search);
      setSortOption((params.get('sort') as SortOption) || 'relevance');
      setViewMode((params.get('view') as ViewMode) || 'grid');
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Navigate to path (e.g., '/buy', '/rent', '/', etc.)
  const navigate = useCallback((targetPath: string, queryParams?: Record<string, string>) => {
    let url = targetPath;
    if (queryParams && Object.keys(queryParams).length > 0) {
      const sp = new URLSearchParams(queryParams);
      url += `?${sp.toString()}`;
    }
    window.history.pushState(null, '', url);
    const parsedPath = window.location.pathname;
    const parsedSearch = window.location.search;
    setCurrentPath(parsedPath);
    setCurrentSearch(parsedSearch);
    const newRoute = parseRouteFromPath(parsedPath);
    setFilterState(parseFiltersFromUrl(newRoute, parsedSearch));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Update filters and sync to URL query string
  const updateFilters = useCallback((updater: (prev: MarketplaceFilterState) => MarketplaceFilterState) => {
    setFilterState((prev) => {
      const next = updater(prev);
      const queryString = buildQueryString(next, sortOption, viewMode);
      const newUrl = `${window.location.pathname}${queryString}`;
      window.history.pushState(null, '', newUrl);
      setCurrentSearch(queryString);
      return next;
    });
  }, [sortOption, viewMode]);

  // Update sort option
  const changeSort = useCallback((sort: SortOption) => {
    setSortOption(sort);
    const queryString = buildQueryString(filterState, sort, viewMode);
    const newUrl = `${window.location.pathname}${queryString}`;
    window.history.pushState(null, '', newUrl);
    setCurrentSearch(queryString);
  }, [filterState, viewMode]);

  // Update view mode
  const changeView = useCallback((view: ViewMode) => {
    setViewMode(view);
    const queryString = buildQueryString(filterState, sortOption, view);
    const newUrl = `${window.location.pathname}${queryString}`;
    window.history.pushState(null, '', newUrl);
    setCurrentSearch(queryString);
  }, [filterState, sortOption]);

  // Reset all filters for current route
  const resetFilters = useCallback(() => {
    const emptyFilters: MarketplaceFilterState = {
      route,
      location: '',
      query: '',
      transactionType: route === 'rent' ? 'Rent' : 'Buy',
      minPrice: null,
      maxPrice: null,
      bhk: [],
      propertyTypes: [],
      minArea: null,
      maxArea: null,
      status: [],
      amenities: [],
      postedBy: [],
      categoryTab: 'All',
      bathrooms: [],
      parking: [],
      furnishing: [],
      facing: [],
      floor: [],
      ageOfProperty: [],
      reraApprovedOnly: false,
      builder: ''
    };
    setFilterState(emptyFilters);
    const newUrl = window.location.pathname;
    window.history.pushState(null, '', newUrl);
    setCurrentSearch('');
  }, [route]);

  const propertySlug = parsePropertySlug(currentPath);

  return {
    currentPath,
    currentSearch,
    route,
    propertySlug,
    filterState,
    sortOption,
    viewMode,
    navigate,
    navigateTo: navigate,
    navigateToProperty: (slug: string) => navigate(`/property/${slug}`),
    navigateHome: () => navigate('/'),
    updateFilters,
    changeSort,
    changeView,
    resetFilters
  };
}
