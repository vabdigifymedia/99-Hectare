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

import { FEATURED_PROPERTIES, BUILDER_PROJECTS } from './data/properties';
import { Property, BuilderProject, FilterState, PropertyMode } from './types';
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
import { MARKETPLACE_PROPERTIES } from './data/marketplaceData';
import { MarketplaceProperty, MarketplaceProject } from './types/marketplace';
import { authService, tokenStorage } from './api';
import { useUserLocation } from './hooks/useUserLocation';

export default function App() {
  const { userLocation, setManualLocation } = useUserLocation();

  // --- Persistent & Local States ---
  const [properties, setProperties] = useState<Property[]>(FEATURED_PROPERTIES);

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

  const [currentUser, setCurrentUser] = useState<{ name: string; email: string; phone?: string } | null>(() => {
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

  // Sync session with backend on initial load if token exists
  useEffect(() => {
    const token = tokenStorage.getAccess();
    if (token) {
      authService
        .me()
        .then((res) => {
          if (res?.data) {
            setCurrentUser({
              name: res.data.full_name || 'User',
              email: res.data.email,
              phone: res.data.phone || undefined,
            });
          }
        })
        .catch(() => {
          tokenStorage.clear();
          setCurrentUser(null);
        });
    }
  }, []);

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

  const handleToggleSaveProperty = (id: string) => {
    setSavedPropertyIds((prev) => {
      const exists = prev.includes(id);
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

  return (
    <div className="min-h-screen bg-slate-900 text-slate-800 font-sans selection:bg-amber-400 selection:text-slate-950 flex flex-col">
      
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
        <UserLoginPage
          onLoginSuccess={(u) => {
            setCurrentUser(u);
            showToast(`Welcome back, ${u.name}!`);
          }}
          onNavigateRoute={(path, params) => navigateMarketplace(path as any, params)}
        />
      ) : route === 'agent-login' ? (
        <AgentLoginPage
          onLoginSuccess={(u) => {
            setCurrentUser(u);
            showToast(`Welcome back, ${u.name}!`);
          }}
          onNavigateRoute={(path, params) => navigateMarketplace(path as any, params)}
        />
      ) : route === 'admin' ? (
        <AdminLoginPage
          onAdminLoginSuccess={(u) => {
            setCurrentUser(u);
            showToast('Admin access authorized.');
          }}
          onNavigateRoute={(path, params) => navigateMarketplace(path as any, params)}
        />
      ) : route === 'dashboard' ? (
        <UserDashboardPage
          currentUser={currentUser}
          savedPropertyIds={savedPropertyIds}
          onToggleSaveProperty={handleToggleSaveMarketplaceItem}
          onNavigateRoute={(path, params) => navigateMarketplace(path as any, params)}
          onLogout={handleLogout}
          onOpenListProperty={() => setIsListModalOpen(true)}
          section={dashboardSection}
        />
      ) : route === 'agent-dashboard' ? (
        <AgentDashboardPage
          currentUser={currentUser}
          onNavigateRoute={(path, params) => navigateMarketplace(path as any, params)}
          onLogout={handleLogout}
          onOpenListProperty={() => setIsListModalOpen(true)}
          section={agentSection}
        />
      ) : route === 'admin-dashboard' ? (
        <AdminDashboardPage
          currentUser={currentUser}
          onNavigateRoute={(path, params) => navigateMarketplace(path as any, params)}
          onLogout={handleLogout}
          section={adminSection}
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
            projects={BUILDER_PROJECTS}
            savedProjectIds={savedProjectIds}
            onToggleSaveProject={handleToggleSaveProject}
            onSelectProject={(proj) => {
              const slug = proj.id === 'proj-1' ? 'the-camellias-dlf-phase-5' :
                proj.id === 'proj-2' ? 'godrej-aristocrat-sector-49' :
                proj.id === 'proj-3' ? 'lodha-altamount-altamount-road' :
                'sobha-neopolis-panathur';
              navigateMarketplace(`/projects/${slug}`);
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

      {/* Footer */}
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
          setCurrentUser(user);
          showToast(`Welcome back, ${user.name}!`);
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
