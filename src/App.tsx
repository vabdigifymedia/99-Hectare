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

import { PropertyDetailModal } from './components/PropertyDetailModal';
import { BuilderProjectModal } from './components/BuilderProjectModal';
import { CityDetailsModal } from './components/CityDetailsModal';
import { EmiCalculatorModal } from './components/EmiCalculatorModal';
import { ListPropertyModal } from './components/ListPropertyModal';
import { SavedPropertiesDrawer } from './components/SavedPropertiesDrawer';
import { GuideModal } from './components/GuideModal';
import { AuthModal } from './components/AuthModal';
import { AboutModal } from './components/AboutModal';

import { FEATURED_PROPERTIES, BUILDER_PROJECTS } from './data/properties';
import { Property, BuilderProject, CitySpotlight, FilterState, PropertyMode } from './types';
import { Check, Info } from 'lucide-react';

export default function App() {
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
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [selectedProject, setSelectedProject] = useState<BuilderProject | null>(null);
  const [selectedCityDetail, setSelectedCityDetail] = useState<CitySpotlight | null>(null);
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

  return (
    <div className="min-h-screen bg-slate-900 text-slate-800 font-sans selection:bg-amber-400 selection:text-slate-950 flex flex-col">
      
      {/* Fixed Sticky Header */}
      <Header
        activeMode={filterState.mode}
        onSelectMode={handleSelectMode}
        savedCount={savedPropertyIds.length}
        onOpenSaved={() => setIsSavedDrawerOpen(true)}
        onOpenListProperty={() => setIsListModalOpen(true)}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onOpenEmiCalculator={() => setIsEmiModalOpen(true)}
        onOpenGuide={(guideId) => setActiveGuideId(guideId)}
        currentUser={currentUser}
        onLogout={() => {
          setCurrentUser(null);
          showToast('Signed out successfully');
        }}
        onNavigateHome={() => {
          handleResetFilters();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Main Page Layout matching Screenshot */}
      <main className="flex-1">
        
        {/* 1. Hero Section with Rotating Cinematic Slides & Search Bar */}
        <HeroSection
          filterState={filterState}
          onFilterChange={handleFilterChange}
          onExecuteSearch={handleExecuteSearch}
        />

        {/* 2. Explore Categories (What Are You Looking For?) */}
        <ExploreCategories onSelectCategory={handleCategorySelect} />

        {/* 3. Featured Properties (Handpicked for You) */}
        <FeaturedProperties
          properties={filteredProperties}
          savedIds={savedPropertyIds}
          onToggleSave={handleToggleSaveProperty}
          onSelectProperty={(prop) => setSelectedProperty(prop)}
          filterState={filterState}
          onResetFilters={handleResetFilters}
          onViewAllClick={handleResetFilters}
        />

        {/* 4. Explore India (Interactive Map & City Spotlight) */}
        <ExploreIndia
          onSelectCityFilter={handleSelectCityFilter}
          onOpenCityDetail={(city) => setSelectedCityDetail(city)}
        />

        {/* 5. Premium Projects by Top Builders */}
        <PremiumProjects
          projects={BUILDER_PROJECTS}
          savedProjectIds={savedProjectIds}
          onToggleSaveProject={handleToggleSaveProject}
          onSelectProject={(proj) => setSelectedProject(proj)}
          onViewAllProjects={() => {
            handleSelectMode('Projects');
            const el = document.getElementById('featured-properties-section');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* 6. Top Builders & Developers (DLF, Godrej, Lodha, etc.) */}
        <TopBuilders onSelectBuilder={handleSelectBuilder} />

        {/* 7. Real Estate Intelligence (Insights for Smarter Decisions) */}
        <RealEstateIntelligence onOpenGuide={(guideId) => setActiveGuideId(guideId)} />

        {/* 8. Panoramic Cityscape Call-to-Action */}
        <PanoramicCta onExploreClick={handleExecuteSearch} />

      </main>

      {/* Footer */}
      <Footer
        onSelectMode={handleSelectMode}
        onSelectCity={handleSelectCityFilter}
        onOpenEmiCalculator={() => setIsEmiModalOpen(true)}
        onOpenGuide={(guideId) => setActiveGuideId(guideId)}
        onOpenAbout={() => setIsAboutModalOpen(true)}
      />

      {/* --- Interactive Modals & Drawers --- */}

      {/* Property Details Modal */}
      <PropertyDetailModal
        property={selectedProperty}
        onClose={() => setSelectedProperty(null)}
        isSaved={selectedProperty ? savedPropertyIds.includes(selectedProperty.id) : false}
        onToggleSave={handleToggleSaveProperty}
      />

      {/* Builder Project Modal */}
      <BuilderProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onSelectPropertyFilter={(projName) => {
          handleSelectBuilder(projName);
          setSelectedProject(null);
        }}
      />

      {/* City Deep-Dive Modal */}
      <CityDetailsModal
        city={selectedCityDetail}
        onClose={() => setSelectedCityDetail(null)}
        onExploreProperties={handleSelectCityFilter}
      />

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
        onSelectProperty={(prop) => setSelectedProperty(prop)}
        onClearAll={() => {
          setSavedPropertyIds([]);
          showToast('Wishlist cleared');
        }}
      />

      {/* Intelligence Guide Modal */}
      <GuideModal
        guideId={activeGuideId}
        onClose={() => setActiveGuideId(null)}
        onExploreLocality={(loc) => handleSelectCityFilter(loc)}
      />

      {/* Auth Modal */}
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
