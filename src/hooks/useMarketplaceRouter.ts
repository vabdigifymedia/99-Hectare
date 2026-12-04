import { useState, useEffect, useCallback } from 'react';
import { MarketplaceRoute, MarketplaceFilterState, ViewMode, SortOption } from '../types/marketplace';
import { CATEGORY_SLUG_MAP, getInsightBySlug } from '../data/insights';

export interface RouterState {
  currentPath: string;
  route: MarketplaceRoute;
  filterState: MarketplaceFilterState;
  sortOption: SortOption;
  viewMode: ViewMode;
}

const VALID_DASHBOARD_SECTIONS = new Set([
  'overview',
  'dashboard',
  'profile',
  'favourites',
  'saved-searches',
  'inquiries',
  'visits',
  'properties',
  'notifications',
  'reviews',
  'reports',
  'new-property',
  'post-property',
  'list-property',
  'settings',
]);

const VALID_AGENT_SECTIONS = new Set([
  'overview',
  'dashboard',
  'profile',
  'verification',
  'listings',
  'leads',
  'visits',
  'reviews',
  'subscription',
  'payments',
  'notifications',
  'settings',
  'help',
]);

const VALID_ADMIN_SECTIONS = new Set([
  'overview',
  'dashboard',
  'users',
  'properties',
  'property-approval',
  'agents',
  'agent-verification',
  'builders',
  'projects',
  'inquiries',
  'leads',
  'visits',
  'reports',
  'reviews',
  'notifications',
  'locations',
  'amenities',
  'logs',
  'settings',
  'subscriptions',
  'payments',
]);

export function parseRouteFromPath(pathname: string): MarketplaceRoute {
  const clean = pathname.toLowerCase().replace(/^\/+|\/+$/g, '');
  if (clean === '' || clean === 'home') return 'home';

  const parts = clean.split('/');

  // Property detail & listings
  if (clean === 'properties') return 'buy';
  if ((clean.startsWith('property/') || clean.startsWith('properties/')) && parts[1]) return 'property';

  // Insights categories and articles
  if (clean === 'insights') return 'insights';
  if (clean.startsWith('insights/')) {
    if (parts[1] === 'articles' && parts[2] && getInsightBySlug(parts[2])) return 'insights';
    if (CATEGORY_SLUG_MAP[parts[1]] || getInsightBySlug(parts[1])) return 'insights';
    return 'not-found';
  }

  // Projects, Builders, Locations, Agents details
  if (clean === 'projects') return 'projects';
  if (clean.startsWith('projects/') && parts[1]) return 'project-detail';
  if (clean.startsWith('builders/') && parts[1]) return 'builder-detail';
  if (clean.startsWith('locations/') && parts[1]) return 'location-detail';
  if (clean.startsWith('agents/') && parts[1]) return 'agent-detail';

  // Authentication pages
  if (clean === 'login' || clean === 'user/login' || clean === 'register' || clean === 'signup') return 'login';
  if (clean === 'agent/login' || clean === 'agent-login') return 'agent-login';
  if (clean === 'admin/login' || clean === 'admin-login') return 'admin';

  // Admin Portal routes (/admin opens Admin Portal, validating nested sections)
  if (clean === 'admin') return 'admin-dashboard';
  if (clean.startsWith('admin/')) {
    const sub = parts[1];
    return sub && VALID_ADMIN_SECTIONS.has(sub) ? 'admin-dashboard' : 'not-found';
  }
  if (clean.startsWith('admin-')) {
    const sub = clean.replace(/^admin-/, '');
    return VALID_ADMIN_SECTIONS.has(sub) ? 'admin-dashboard' : 'not-found';
  }

  // Agent Portal routes
  if (clean === 'agent') return 'agent-dashboard';
  if (clean.startsWith('agent/')) {
    const sub = parts[1];
    return sub && VALID_AGENT_SECTIONS.has(sub) ? 'agent-dashboard' : 'not-found';
  }
  if (clean.startsWith('agent-')) {
    const sub = clean.replace(/^agent-/, '');
    return VALID_AGENT_SECTIONS.has(sub) ? 'agent-dashboard' : 'not-found';
  }

  // Customer Portal routes
  if (clean === 'dashboard' || clean === 'profile' || clean === 'post-property' || clean === 'list-property') {
    return 'dashboard';
  }
  if (clean.startsWith('dashboard/')) {
    const sub = parts[1];
    return sub && VALID_DASHBOARD_SECTIONS.has(sub) ? 'dashboard' : 'not-found';
  }

  // Public Marketplace routes
  if (clean === 'buy') return 'buy';
  if (clean === 'rent') return 'rent';
  if (clean === 'commercial') return 'commercial';
  if (clean === 'land') return 'land';

  return 'not-found';
}

export function parseDashboardSection(pathname: string): string {
  const clean = pathname.toLowerCase().replace(/^\/+|\/+$/g, '');
  if (clean === 'post-property' || clean === 'list-property') return 'post-property';
  const parts = clean.split('/');
  if (parts[0] === 'dashboard' && parts[1]) {
    return parts[1];
  }
  if (parts[0] === 'profile') return 'profile';
  return 'overview';
}

export function parseAgentSection(pathname: string): string {
  const clean = pathname.toLowerCase().replace(/^\/+|\/+$/g, '');
  if (clean.startsWith('agent-')) {
    const sub = clean.replace(/^agent-/, '');
    return sub === 'dashboard' ? 'overview' : sub;
  }
  const parts = clean.split('/');
  if (parts[0] === 'agent' && parts[1] && parts[1] !== 'dashboard') {
    return parts[1];
  }
  return 'overview';
}

export function parseAdminSection(pathname: string): string {
  const clean = pathname.toLowerCase().replace(/^\/+|\/+$/g, '');
  if (clean.startsWith('admin-')) {
    const sub = clean.replace(/^admin-/, '');
    return sub === 'dashboard' ? 'overview' : sub;
  }
  const parts = clean.split('/');
  if (parts[0] === 'admin' && parts[1] && parts[1] !== 'dashboard') {
    return parts[1];
  }
  return 'overview';
}

export function parsePropertySlug(pathname: string): string | null {
  const match = pathname.match(/^\/?propert(?:y|ies)\/([^/?#]+)/i);
  return match ? decodeURIComponent(match[1]) : null;
}

export function parseProjectSlug(pathname: string): string | null {
  const match = pathname.match(/^\/?projects\/([^/?#]+)/i);
  return match ? decodeURIComponent(match[1]) : null;
}

export function parseBuilderSlug(pathname: string): string | null {
  const match = pathname.match(/^\/?builders\/([^/?#]+)/i);
  return match ? decodeURIComponent(match[1]) : null;
}

export function parseLocationSlug(pathname: string): string | null {
  const match = pathname.match(/^\/?locations\/([^/?#]+)/i);
  return match ? decodeURIComponent(match[1]) : null;
}

export function parseAgentSlug(pathname: string): string | null {
  const match = pathname.match(/^\/?agents\/([^/?#]+)/i);
  return match ? decodeURIComponent(match[1]) : null;
}

export function parseInsightsInfo(pathname: string, search: string): {
  category: string | null;
  articleSlug: string | null;
} {
  const clean = pathname.toLowerCase().replace(/^\/+|\/+$/g, '');
  if (!clean.startsWith('insights')) return { category: null, articleSlug: null };

  // 1. Check if format is /insights/articles/[slug]
  const articleMatch = pathname.match(/^\/?insights\/articles\/([^/?#]+)/i);
  if (articleMatch) {
    return { category: 'Articles', articleSlug: decodeURIComponent(articleMatch[1]) };
  }

  const parts = clean.split('/');
  // If format is /insights/news, /insights/market-trends, /insights/buying-guide, etc.
  if (parts.length >= 2) {
    const sub = parts[1];
    if (CATEGORY_SLUG_MAP[sub]) {
      return { category: CATEGORY_SLUG_MAP[sub], articleSlug: null };
    }
    // If second segment matches an article slug directly
    const foundArticle = getInsightBySlug(sub);
    if (foundArticle) {
      return { category: foundArticle.category, articleSlug: foundArticle.slug };
    }
  }

  // 2. Query param ?category=...
  const params = new URLSearchParams(search);
  const catParam = params.get('category');
  if (catParam) {
    const mapped = CATEGORY_SLUG_MAP[catParam.toLowerCase()] || catParam;
    return { category: mapped, articleSlug: null };
  }

  return { category: null, articleSlug: null };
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
  const projectSlug = parseProjectSlug(currentPath);
  const builderSlug = parseBuilderSlug(currentPath);
  const locationSlug = parseLocationSlug(currentPath);
  const agentSlug = parseAgentSlug(currentPath);
  const insightsInfo = parseInsightsInfo(currentPath, currentSearch);
  const dashboardSection = parseDashboardSection(currentPath);
  const agentSection = parseAgentSection(currentPath);
  const adminSection = parseAdminSection(currentPath);

  return {
    currentPath,
    currentSearch,
    route,
    propertySlug,
    projectSlug,
    builderSlug,
    locationSlug,
    agentSlug,
    insightsCategory: insightsInfo.category,
    insightsArticleSlug: insightsInfo.articleSlug,
    dashboardSection,
    agentSection,
    adminSection,
    filterState,
    sortOption,
    viewMode,
    navigate,
    navigateTo: navigate,
    navigateToProperty: (slug: string) => navigate(`/property/${slug}`),
    navigateToInsights: (categorySlug?: string) => navigate(categorySlug ? `/insights/${categorySlug}` : '/insights'),
    navigateToArticle: (slug: string) => navigate(`/insights/articles/${slug}`),
    navigateHome: () => navigate('/'),
    updateFilters,
    changeSort,
    changeView,
    resetFilters
  };
}
