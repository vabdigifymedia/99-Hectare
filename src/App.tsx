import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ExploreCategories } from './components/ExploreCategories';
import { FeaturedProperties } from './components/FeaturedProperties';
import { ExploreIndia } from './components/ExploreIndia';
import { PremiumProjects } from './components/PremiumProjects';
import { TopBuilders } from './components/TopBuilders';
import { RealEstateIntelligence } from './components/RealEstateIntelligence';
import { PanoramicCta } from './components/PanoramicCta';
import { Footer } from './components/Footer';

import { EmiCalculatorModal } from './components/EmiCalculatorModal';
import { ListPropertyModal } from './components/ListPropertyModal';
import { SavedPropertiesDrawer } from './components/SavedPropertiesDrawer';
import { GuideModal } from './components/GuideModal';
import { AuthModal } from './components/AuthModal';
import { AboutModal } from './components/AboutModal';

import { Property, BuilderProject, FilterState, PropertyMode, AuthUser } from './types';
import { Check, Info } from 'lucide-react';
import { useMarketplaceRouter } from './hooks/useMarketplaceRouter';
import { MarketplaceListingPage } from './components/marketplace/MarketplaceListingPage';
import { PropertyDetailPage } from './components/property-detail/PropertyDetailPage';
import { ProjectDetailPage } from './components/project-detail/ProjectDetailPage';
import { BuilderDetailPage } from './components/builder-detail/BuilderDetailPage';
import { LocationDetailPage } from './components/location-detail/LocationDetailPage';
import { AgentDetailPage } from './components/agent-detail/AgentDetailPage';
import { UserLoginPage } from './components/auth/UserLoginPage';
import { AgentLoginPage } from './components/auth/AgentLoginPage';
import { AdminLoginPage } from './components/auth/AdminLoginPage';
import { UserDashboardPage } from './components/dashboard/UserDashboardPage';
import { AgentDashboardPage } from './components/dashboard/AgentDashboardPage';
import { AdminDashboardPage } from './components/dashboard/AdminDashboardPage';
import { InsightsMainPage } from './components/insights/InsightsMainPage';
import { MarketplaceProperty, MarketplaceProject } from './types/marketplace';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { NotFoundPage } from './components/common/NotFoundPage';
import { syncOfficialInquiryPhoneFromBackend } from './utils/officialContact';
import {
  authService,
  tokenStorage,
  propertiesService,
  projectsService,
  buildersService,
  locationsService,
  favoritesService,
  ApiError,
} from './api';
import {
  mapPropertyResponseToHomeProperty,
  mapProjectResponseToHomeProject,
} from './utils/propertyAdapter';
import { useUserLocation } from './hooks/useUserLocation';
import {
  resolvePortalRole,
  getDashboardPathForRole,
  getActivePortalRole,
} from './utils/authRole';

const RoleRedirect: React.FC<{ to: string; onRedirect: (path: string) => void }> = ({
  to,
  onRedirect,
}) => {
  useEffect(() => {
    onRedirect(to);
  }, [to, onRedirect]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600 text-sm font-medium">
      Redirecting to your dashboard...
    </div>
  );
};

export default function App() {
  const { userLocation, setManualLocation } = useUserLocation();

  // --- Persistent & Backend States ---
  const [properties, setProperties] = useState<Property[]>([]);
  const [homeProjects, setHomeProjects] = useState<BuilderProject[]>([]);
  const [isHomeLoading, setIsHomeLoading] = useState<boolean>(true);

  const [savedPropertyIds, setSavedPropertyIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('99h_saved_ids');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [savedProjectIds, setSavedProjectIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('99h_saved_projects');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem('99h_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // --- Marketplace URL Router ---
  const {
    currentPath,
    route,
    propertySlug,
    projectSlug,
    builderSlug,
    locationSlug,
    agentSlug,
    insightsCategory,
    insightsArticleSlug,
    dashboardSection,
    agentSection,
    adminSection,
    filterState: marketplaceFilterState,
    sortOption: marketplaceSortOption,
    viewMode: marketplaceViewMode,
    updateFilters: updateMarketplaceFilters,
    resetFilters: resetMarketplaceFilters,
    changeSort: changeMarketplaceSort,
    changeView: changeMarketplaceView,
    navigateTo: navigateMarketplace,
    navigateHome,
  } = useMarketplaceRouter();

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem('99h_saved_ids', JSON.stringify(savedPropertyIds));
    } catch (e) {
      console.error(e);
    }
  }, [savedPropertyIds]);

  useEffect(() => {
    try {
      localStorage.setItem('99h_saved_projects', JSON.stringify(savedProjectIds));
    } catch (e) {
      console.error(e);
    }
  }, [savedProjectIds]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('99h_user', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('99h_user');
      }
    } catch (e) {
      console.error(e);
    }
  }, [currentUser]);

  // Load Home properties & projects from backend API
  useEffect(() => {
    let active = true;
    setIsHomeLoading(true);
    Promise.all([
      propertiesService.list({ page: 1, page_size: 20 }),
      projectsService.list({ page: 1, page_size: 8 }),
      buildersService.list({ page: 1, page_size: 30 }).catch(() => null),
      locationsService.listCities().catch(() => null),
      locationsService.listLocalities().catch(() => null),
    ])
      .then(([propsRes, projRes, buildersRes, citiesRes, locRes]) => {
        if (!active) return;
        if (propsRes?.data) {
          setProperties(propsRes.data.map(mapPropertyResponseToHomeProperty));
        }
        if (projRes?.data) {
          const citiesMap = citiesRes?.data ? new Map(citiesRes.data.map((c) => [c.id, c])) : new Map();
          const localitiesMap = locRes?.data ? new Map(locRes.data.map((l) => [l.id, l])) : new Map();
          const buildersMap = buildersRes?.data ? new Map(buildersRes.data.map((b) => [b.id, b])) : new Map();
          setHomeProjects(
            projRes.data.map((p) =>
              mapProjectResponseToHomeProject(p, {
                cities: citiesMap,
                localities: localitiesMap,
                builders: buildersMap,
              })
            )
          );
        }
      })
      .catch((err) => {
        if (active) {
          showToast(err instanceof ApiError ? err.message : 'Unable to fetch listings from backend.');
        }
      })
      .finally(() => {
        if (active) setIsHomeLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Sync session & favorites with backend on initial load if token exists
  useEffect(() => {
    syncOfficialInquiryPhoneFromBackend(true);
    const token = tokenStorage.getAccess();
    if (token) {
      authService
        .me()
        .then((res) => {
          if (res?.data) {
            const rawRole = (res.data.role || 'buyer').toLowerCase();
            const mappedRole: AuthUser['role'] =
              rawRole === 'admin' ? 'admin' : rawRole === 'agent' ? 'agent' : 'user';
            setCurrentUser({
              name: res.data.full_name || 'User',
              email: res.data.email,
              phone: res.data.phone || undefined,
              role: mappedRole,
            });
            favoritesService
              .list()
              .then((favRes) => {
                if (favRes?.data) {
                  setSavedPropertyIds(favRes.data.map((p) => String(p.id)));
                }
              })
              .catch(() => {});
          }
        })
        .catch(() => {
          tokenStorage.clear();
          setCurrentUser(null);
        });
    }

    const handleSessionExpired = () => {
      tokenStorage.clear();
      setCurrentUser(null);
      showToast('Session expired. Please sign in again.');
    };
    window.addEventListener('99h:session-expired', handleSessionExpired);
    return () => window.removeEventListener('99h:session-expired', handleSessionExpired);
  }, []);

  const syncFavoritesFromBackend = () => {
    if (!tokenStorage.getAccess()) return;
    favoritesService
      .list()
      .then((favRes) => {
        if (favRes?.data) {
          setSavedPropertyIds(favRes.data.map((p) => String(p.id)));
        }
      })
      .catch(() => {});
  };

  const handleAuthSuccess = (u: AuthUser, msg: string, redirectPath?: string) => {
    const portalRole = resolvePortalRole(u.role || tokenStorage.getRole());
    const normalizedUser: AuthUser = { ...u, role: portalRole };
    setCurrentUser(normalizedUser);
    showToast(msg);
    syncFavoritesFromBackend();
    navigateMarketplace((redirectPath || getDashboardPathForRole(portalRole)) as any);
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch {
      tokenStorage.clear();
    }
    setCurrentUser(null);
    showToast('Signed out successfully');
  };

  // --- Search & Filter State ---
  const initialFilters: FilterState = {
    mode: 'Buy',
    propertyType: 'All Types',
    budget: 'Any Budget',
    bhk: 'Any BHK',
    query: '',
    city: '',
  };

  const [filterState, setFilterState] = useState<FilterState>(initialFilters);

  // --- Modals State ---
  const [activeGuideId, setActiveGuideId] = useState<string | null>(null);
  const [isEmiModalOpen, setIsEmiModalOpen] = useState(false);
  const [isListModalOpen, setIsListModalOpen] = useState(false);
  const [isSavedDrawerOpen, setIsSavedDrawerOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);

  // --- Handlers ---
  const handleFilterChange = (newFilters: Partial<FilterState>) => {
    setFilterState((prev) => ({ ...prev, ...newFilters }));
  };

  const handleExecuteSearch = () => {
    const el = document.getElementById('featured-properties-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleResetFilters = () => {
    setFilterState(initialFilters);
  };

  const handleToggleSaveProperty = async (id: string) => {
    const exists = savedPropertyIds.includes(id);
    const numId = Number(id);

    if (tokenStorage.getAccess() && !isNaN(numId) && numId > 0) {
      try {
        if (exists) {
          await favoritesService.delete(numId);
        } else {
          await favoritesService.create({ property_id: numId });
        }
      } catch (err) {
        showToast(err instanceof ApiError ? err.message : 'Unable to update saved collection.');
        return;
      }
    }

    setSavedPropertyIds((prev) => {
      if (exists) {
        showToast('Property removed from your Saved collection');
        return prev.filter((p) => p !== id);
      } else {
        showToast('Property saved to your collection');
        return [...prev, id];
      }
    });
  };

  const handleToggleSaveProject = (id: string) => {
    setSavedProjectIds((prev) => {
      const exists = prev.includes(id);
      if (exists) {
        showToast('Project removed from saved');
        return prev.filter((p) => p !== id);
      } else {
        showToast('Project bookmarked to saved');
        return [...prev, id];
      }
    });
  };

  const handleAddProperty = (newProp: Property) => {
    setProperties((prev) => [newProp, ...prev]);
    showToast(`"${newProp.title}" listed successfully!`);
    // Scroll to the newly added property
    setTimeout(() => {
      const el = document.getElementById('featured-properties-section');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 200);
  };

  const handleSelectMode = (mode: PropertyMode) => {
    setFilterState((prev) => ({ ...prev, mode }));
  };

  const handleCategorySelect = (mode: PropertyMode, categoryName?: string) => {
    setFilterState((prev) => ({
      ...prev,
      mode,
      query: categoryName && categoryName.includes('Commercial') ? 'Commercial' : prev.query,
    }));
    const el = document.getElementById('featured-properties-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectCityFilter = (cityName: string) => {
    setFilterState((prev) => ({
      ...prev,
      query: cityName,
    }));
    const el = document.getElementById('featured-properties-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    showToast(`Filtering verified listings in ${cityName}`);
  };

  const handleSelectBuilder = (builderName: string) => {
    setFilterState((prev) => ({
      ...prev,
      query: builderName,
    }));
    const el = document.getElementById('featured-properties-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    showToast(`Filtering developments by ${builderName}`);
  };

  // --- Filtered Properties Computation ---
  const filteredProperties = useMemo(() => {
    return properties.filter((item) => {
      // Filter by mode
      if (filterState.mode && filterState.mode !== 'Projects') {
        if (item.mode !== filterState.mode && !(filterState.mode === 'Buy' && item.mode === undefined)) {
          // Allow loose matching if item mode is buy and mode is Buy
          if (filterState.mode === 'Land' && item.type !== 'Plot') return false;
          if (filterState.mode === 'Commercial' && item.type !== 'Commercial') return false;
          if (filterState.mode === 'Rent' && item.mode !== 'Rent') return false;
        }
      }

      // Filter by propertyType
      if (filterState.propertyType && filterState.propertyType !== 'All Types') {
        if (item.type.toLowerCase() !== filterState.propertyType.toLowerCase()) {
          return false;
        }
      }

      // Filter by Budget
      if (filterState.budget && filterState.budget !== 'Any Budget') {
        const priceLakhs = item.numericPriceLakhs || (item.price ? item.price / 100000 : 100);
        if (filterState.budget === 'Under ₹50 Lakh' && priceLakhs >= 50) return false;
        if (filterState.budget === '₹50 Lakh - ₹1 Cr' && (priceLakhs < 50 || priceLakhs > 100)) return false;
        if (filterState.budget === '₹1 Cr - ₹3 Cr' && (priceLakhs < 100 || priceLakhs > 300)) return false;
        if (filterState.budget === '₹3 Cr+' && priceLakhs <= 300) return false;
      }

      // Filter by BHK
      if (filterState.bhk && filterState.bhk !== 'Any BHK') {
        if (item.type === 'Plot') return false;
        if (!item.bhk || !item.bhk.includes(filterState.bhk.charAt(0))) {
          return false;
        }
      }

      // Filter by Query
      if (filterState.query && filterState.query.trim() !== '') {
        const q = filterState.query.toLowerCase().trim();
        const matchesTitle = item.title.toLowerCase().includes(q);
        const matchesLocation = item.location.toLowerCase().includes(q);
        const matchesCity = item.city.toLowerCase().includes(q);
        const matchesType = item.type.toLowerCase().includes(q);
        const matchesStatus = item.status.toLowerCase().includes(q);
        const matchesDeveloper = item.developer ? item.developer.toLowerCase().includes(q) : false;

        if (!matchesTitle && !matchesLocation && !matchesCity && !matchesType && !matchesStatus && !matchesDeveloper) {
          return false;
        }
      }

      return true;
    });
  }, [properties, filterState]);

  // Saved properties list
  const savedPropertiesList = useMemo(() => {
    return properties.filter((p) => savedPropertyIds.includes(p.id));
  }, [properties, savedPropertyIds]);

  // Convert MarketplaceProperty to route directly to detail page
  const handleSelectMarketplaceProperty = (mp: MarketplaceProperty) => {
    navigateMarketplace(`/property/${mp.slug || mp.id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectMarketplaceProject = (mp: MarketplaceProject) => {
    navigateMarketplace(`/projects/${mp.slug || mp.id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleSaveMarketplaceItem = (item: MarketplaceProperty | MarketplaceProject) => {
    handleToggleSaveProperty(item.id);
  };

  const isAdminWorkspaceActive =
    route === 'admin-dashboard' &&
    Boolean(tokenStorage.getAccess()) &&
    getActivePortalRole(currentUser) === 'admin';

  const isAgentWorkspaceActive =
    route === 'agent-dashboard' &&
    Boolean(tokenStorage.getAccess()) &&
    getActivePortalRole(currentUser) === 'agent';

  const isPortalWorkspaceActive = isAdminWorkspaceActive || isAgentWorkspaceActive;

  const siteFooter = (
    <Footer
      onSelectMode={(mode) => {
        handleSelectMode(mode);
        const path = `/${mode.toLowerCase()}` as any;
        navigateMarketplace(path);
      }}
      onSelectCity={(cityName) => {
        navigateMarketplace(`/locations/${cityName.toLowerCase()}`);
      }}
      onOpenEmiCalculator={() => setIsEmiModalOpen(true)}
      onOpenGuide={(guideId) => setActiveGuideId(guideId)}
      onOpenAbout={() => setIsAboutModalOpen(true)}
      onNavigateRoute={(path, params) => navigateMarketplace(path as any, params)}
    />
  );

  return (
    <div
      className={`${
        isPortalWorkspaceActive ? 'h-screen h-[100dvh] overflow-hidden' : 'min-h-screen'
      } bg-slate-900 text-slate-800 font-sans selection:bg-amber-400 selection:text-slate-950 flex flex-col`}
    >
      {/* Fixed Sticky Header */}
      <Header
        activeMode={
          route === 'home' 
            ? filterState.mode 
            : ((route.charAt(0).toUpperCase() + route.slice(1)) as PropertyMode)
        }
        onSelectMode={(mode) => {
          handleSelectMode(mode);
          const path = `/${mode.toLowerCase()}` as any;
          navigateMarketplace(path);
        }}
        savedCount={savedPropertyIds.length}
        onOpenSaved={() => navigateMarketplace('/dashboard/favourites')}
        onOpenListProperty={() => navigateMarketplace('/dashboard/new-property')}
        onOpenAuth={() => navigateMarketplace('/login')}
        onOpenEmiCalculator={() => setIsEmiModalOpen(true)}
        onOpenGuide={(guideId) => setActiveGuideId(guideId)}
        currentUser={currentUser}
        onLogout={handleLogout}
        onNavigateHome={() => {
          handleResetFilters();
          navigateHome();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateRoute={(path, params) => navigateMarketplace(path as any, params)}
        selectedLocation={userLocation?.locality ? `${userLocation.locality}, ${userLocation.city}` : userLocation?.city}
        onLocationChange={(newLoc) => {
          setManualLocation(newLoc);
          showToast(`Location changed to ${newLoc}`);
        }}
      />

      {/* Main View Router */}
      {route === 'property' ? (
        <PropertyDetailPage
          slug={propertySlug}
          savedPropertyIds={savedPropertyIds}
          onToggleSaveProperty={handleToggleSaveMarketplaceItem}
          onNavigateHome={() => {
            navigateHome();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onNavigateRoute={(path, params) => navigateMarketplace(path as any, params)}
          onOpenEmiCalculator={() => setIsEmiModalOpen(true)}
          onQuickViewProperty={handleSelectMarketplaceProperty}
        />
      ) : route === 'project-detail' ? (
        <ProjectDetailPage
          slug={projectSlug}
          onNavigateRoute={(path, params) => navigateMarketplace(path as any, params)}
          onNavigateHome={() => {
            navigateHome();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      ) : route === 'builder-detail' ? (
        <BuilderDetailPage
          slug={builderSlug}
          onNavigateRoute={(path, params) => navigateMarketplace(path as any, params)}
          onNavigateHome={() => {
            navigateHome();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      ) : route === 'location-detail' ? (
        <LocationDetailPage
          slug={locationSlug}
          onNavigateRoute={(path, params) => navigateMarketplace(path as any, params)}
          onNavigateHome={() => {
            navigateHome();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      ) : route === 'agent-detail' ? (
        <AgentDetailPage
          slug={agentSlug}
          onNavigateRoute={(path, params) => navigateMarketplace(path as any, params)}
          onNavigateHome={() => {
            navigateHome();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      ) : route === 'login' ? (
        tokenStorage.getAccess() ? (
          <RoleRedirect
            to={getDashboardPathForRole(getActivePortalRole(currentUser))}
            onRedirect={(path) => navigateMarketplace(path as any)}
          />
        ) : (
          <ErrorBoundary fallbackTitle="User Login Interface Error">
            <UserLoginPage
              onLoginSuccess={(u) => handleAuthSuccess(u, `Welcome back, ${u.name}!`)}
              onNavigateRoute={(path, params) => navigateMarketplace(path as any, params)}
            />
          </ErrorBoundary>
        )
      ) : route === 'agent-login' ? (
        tokenStorage.getAccess() && getActivePortalRole(currentUser) === 'agent' ? (
          <RoleRedirect
            to="/agent/dashboard"
            onRedirect={(path) => navigateMarketplace(path as any)}
          />
        ) : (
          <ErrorBoundary fallbackTitle="Agent Login Interface Error">
            <AgentLoginPage
              onLoginSuccess={(u) => handleAuthSuccess(u, `Welcome back, ${u.name}!`)}
              onNavigateRoute={(path, params) => navigateMarketplace(path as any, params)}
            />
          </ErrorBoundary>
        )
      ) : route === 'admin' ? (
        tokenStorage.getAccess() && getActivePortalRole(currentUser) === 'admin' ? (
          <RoleRedirect
            to="/admin/dashboard"
            onRedirect={(path) => navigateMarketplace(path as any)}
          />
        ) : (
          <AdminLoginPage
            onAdminLoginSuccess={(u) => handleAuthSuccess(u, 'Admin access authorized.')}
            onNavigateRoute={(path, params) => navigateMarketplace(path as any, params)}
          />
        )
      ) : route === 'dashboard' ? (
        !tokenStorage.getAccess() ? (
          <UserLoginPage
            onLoginSuccess={(u) => handleAuthSuccess(u, `Welcome back, ${u.name}!`)}
            onNavigateRoute={(path, params) => navigateMarketplace(path as any, params)}
          />
        ) : getActivePortalRole(currentUser) !== 'user' ? (
          <RoleRedirect
            to={getDashboardPathForRole(getActivePortalRole(currentUser))}
            onRedirect={(path) => navigateMarketplace(path as any)}
          />
        ) : (
          <UserDashboardPage
            currentUser={currentUser}
            savedPropertyIds={savedPropertyIds}
            onToggleSaveProperty={handleToggleSaveMarketplaceItem}
            onNavigateRoute={(path, params) => navigateMarketplace(path as any, params)}
            onLogout={handleLogout}
            onOpenListProperty={() => setIsListModalOpen(true)}
            section={dashboardSection}
          />
        )
      ) : route === 'agent-dashboard' ? (
        !tokenStorage.getAccess() ? (
          <AgentLoginPage
            onLoginSuccess={(u, redirectPath) =>
              handleAuthSuccess(u, `Welcome back, ${u.name}!`, redirectPath)
            }
            onNavigateRoute={(path, params) => navigateMarketplace(path as any, params)}
          />
        ) : getActivePortalRole(currentUser) !== 'agent' ? (
          <RoleRedirect
            to={getDashboardPathForRole(getActivePortalRole(currentUser))}
            onRedirect={(path) => navigateMarketplace(path as any)}
          />
        ) : (
          <AgentDashboardPage
            currentUser={currentUser}
            onNavigateRoute={(path, params) => navigateMarketplace(path as any, params)}
            onLogout={handleLogout}
            onOpenListProperty={() => setIsListModalOpen(true)}
            section={agentSection}
            footer={siteFooter}
          />
        )
      ) : route === 'admin-dashboard' ? (
        !tokenStorage.getAccess() ? (
          <RoleRedirect
            to="/admin/login"
            onRedirect={(path) => navigateMarketplace(path as any)}
          />
        ) : getActivePortalRole(currentUser) !== 'admin' ? (
          <RoleRedirect
            to={getDashboardPathForRole(getActivePortalRole(currentUser))}
            onRedirect={(path) => navigateMarketplace(path as any)}
          />
        ) : (
          <AdminDashboardPage
            currentUser={currentUser}
            onNavigateRoute={(path, params) => navigateMarketplace(path as any, params)}
            onLogout={handleLogout}
            section={adminSection}
            footer={siteFooter}
          />
        )
      ) : route === 'not-found' ? (
        <NotFoundPage
          attemptedPath={currentPath}
          onNavigateHome={() => {
            navigateHome();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onNavigateRoute={(path) => navigateMarketplace(path as any)}
        />
      ) : route === 'insights' ? (
        <InsightsMainPage
          initialCategory={insightsCategory}
          articleSlug={insightsArticleSlug}
          onNavigateRoute={(path, params) => {
            navigateMarketplace(path as any, params);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      ) : route !== 'home' ? (
        <MarketplaceListingPage
          route={route}
          filterState={marketplaceFilterState}
          updateFilters={updateMarketplaceFilters}
          resetFilters={resetMarketplaceFilters}
          sortOption={marketplaceSortOption}
          changeSort={changeMarketplaceSort}
          viewMode={marketplaceViewMode}
          changeView={changeMarketplaceView}
          savedPropertyIds={savedPropertyIds}
          onToggleSaveProperty={handleToggleSaveMarketplaceItem}
          onSelectPropertyDetails={handleSelectMarketplaceProperty}
          onSelectProjectDetails={handleSelectMarketplaceProject}
          onNavigateHome={() => {
            navigateHome();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      ) : (
        /* Original Home Page */
        <main className="flex-1">
          
          {/* 1. Hero Section with Rotating Cinematic Slides & Search Bar */}
          <HeroSection
            filterState={filterState}
            onFilterChange={handleFilterChange}
            onExecuteSearch={handleExecuteSearch}
          />

          {/* 2. Explore Categories (What Are You Looking For?) */}
          <ExploreCategories 
            onSelectCategory={(mode, categoryName) => {
              if (categoryName?.includes('Investment')) {
                navigateMarketplace('/insights/investment-guide');
              } else {
                navigateMarketplace(`/${mode.toLowerCase()}` as any);
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }} 
          />

          {/* 3. Featured Properties (Handpicked for You) */}
          <FeaturedProperties
            properties={filteredProperties}
            savedIds={savedPropertyIds}
            isLoading={isHomeLoading}
            onToggleSave={handleToggleSaveProperty}
            onSelectProperty={(prop) => {
              if (!prop) return;
              const targetIdentifier = prop.slug || prop.id;
              if (!targetIdentifier || targetIdentifier === 'undefined' || targetIdentifier === 'null') return;
              navigateMarketplace(`/property/${targetIdentifier}`);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            filterState={filterState}
            onResetFilters={handleResetFilters}
            onViewAllClick={() => {
              navigateMarketplace('/buy');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />

          {/* 4. Explore India (Interactive Map & City Spotlight) */}
          <ExploreIndia
            onSelectCityFilter={(cityName) => {
              navigateMarketplace(`/locations/${cityName.toLowerCase()}`);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenCityDetail={(city) => {
              navigateMarketplace(`/locations/${city.name.toLowerCase()}`);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />

          {/* 5. Premium Projects by Top Builders */}
          <PremiumProjects
            projects={homeProjects}
            savedProjectIds={savedProjectIds}
            onToggleSaveProject={handleToggleSaveProject}
            onSelectProject={(proj) => {
              navigateMarketplace(`/projects/${proj.id}`);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onViewAllProjects={() => {
              navigateMarketplace('/projects');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />

          {/* 6. Top Builders & Developers (DLF, Godrej, Lodha, etc.) */}
          <TopBuilders 
            onSelectBuilder={(builderName) => {
              const slug = builderName.toLowerCase().replace(/\s+/g, '-');
              navigateMarketplace(`/builders/${slug}`);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }} 
          />

          {/* 7. Real Estate Intelligence (Insights for Smarter Decisions) */}
          <RealEstateIntelligence 
            onOpenGuide={(guideId) => setActiveGuideId(guideId)}
            onNavigateRoute={(path) => {
              navigateMarketplace(path as any);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />

          {/* 8. Panoramic Cityscape Call-to-Action */}
          <PanoramicCta onExploreClick={handleExecuteSearch} />

        </main>
      )}

      {/* Footer (rendered inside Admin/Agent right column when workspace is active) */}
      {!isPortalWorkspaceActive && siteFooter}

      {/* --- Global Interactive Drawers & Utility Modals --- */}

      {/* Home Loan EMI Calculator Modal */}
      <EmiCalculatorModal
        isOpen={isEmiModalOpen}
        onClose={() => setIsEmiModalOpen(false)}
      />

      {/* Post/List Property Modal */}
      <ListPropertyModal
        isOpen={isListModalOpen}
        onClose={() => setIsListModalOpen(false)}
        onAddProperty={handleAddProperty}
      />

      {/* Saved Properties Drawer */}
      <SavedPropertiesDrawer
        isOpen={isSavedDrawerOpen}
        onClose={() => setIsSavedDrawerOpen(false)}
        savedProperties={savedPropertiesList}
        onRemoveSaved={handleToggleSaveProperty}
        onSelectProperty={(prop) => {
          if (!prop) return;
          const targetIdentifier = prop.slug || prop.id;
          if (!targetIdentifier || targetIdentifier === 'undefined' || targetIdentifier === 'null') return;
          navigateMarketplace(`/property/${targetIdentifier}`);
          setIsSavedDrawerOpen(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onClearAll={() => {
          setSavedPropertyIds([]);
          showToast('Wishlist cleared');
        }}
      />

      {/* Intelligence Guide Modal */}
      <GuideModal
        guideId={activeGuideId}
        onClose={() => setActiveGuideId(null)}
        onExploreLocality={(loc) => {
          navigateMarketplace(`/locations/${loc.toLowerCase()}`);
          setActiveGuideId(null);
        }}
      />

      {/* Auth Modal Fallback */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={(user) => {
          handleAuthSuccess(
            {
              name: user.name,
              email: user.email,
              phone: user.phone,
              role: user.role || 'user',
            },
            `Welcome back, ${user.name}!`
          );
        }}
      />

      {/* About & Corporate Info Modal */}
      <AboutModal
        isOpen={isAboutModalOpen}
        onClose={() => setIsAboutModalOpen(false)}
      />

      {/* Instant Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white border border-slate-700 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 text-xs font-medium animate-in slide-in-from-bottom-5 duration-200">
          <div className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center font-bold text-[10px]">
            ✓
          </div>
          <span>{toastMessage}</span>
        </div>
      )}

    </div>
  );
}
