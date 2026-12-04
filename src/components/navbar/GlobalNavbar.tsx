import React, { useState, useRef, useEffect } from 'react';
import { 
  Bell, 
  Heart, 
  User, 
  ChevronDown, 
  Menu, 
  X, 
  Calculator, 
  LogOut, 
  PlusCircle, 
  Search,
  Sparkles 
} from 'lucide-react';
import { PropertyMode } from '../../types';
import { PropertiesMegaMenu } from './PropertiesMegaMenu';
import { LocationSelector } from './LocationSelector';
import { NavbarSearch } from './NavbarSearch';
import { MobileNavigationDrawer } from './MobileNavigationDrawer';

export interface GlobalNavbarProps {
  activeMode?: PropertyMode | null;
  onSelectMode: (mode: PropertyMode) => void;
  savedCount: number;
  onOpenSaved: () => void;
  onOpenListProperty: () => void;
  onOpenAuth: () => void;
  onOpenEmiCalculator: () => void;
  onOpenGuide?: (guideId: string) => void;
  currentUser: { name: string; email: string; phone?: string; role?: string } | null;
  onLogout: () => void;
  onNavigateHome: () => void;
  onNavigateRoute?: (path: string, params?: Record<string, string>) => void;
  selectedLocation?: string;
  onLocationChange?: (location: string) => void;
  showMobileSubLocation?: boolean;
}

export const GlobalNavbar: React.FC<GlobalNavbarProps> = ({
  activeMode,
  onSelectMode,
  savedCount,
  onOpenSaved,
  onOpenListProperty,
  onOpenAuth,
  onOpenEmiCalculator,
  onOpenGuide,
  currentUser,
  onLogout,
  onNavigateHome,
  onNavigateRoute,
  selectedLocation: propLocation,
  onLocationChange: propOnLocationChange,
  showMobileSubLocation = true,
}) => {
  // Navigation & Dropdown States
  const [propertiesMenuOpen, setPropertiesMenuOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileSearchQuery, setMobileSearchQuery] = useState('');
  const [mobileLocationOpen, setMobileLocationOpen] = useState(false);

  // Location State
  const [selectedLocation, setSelectedLocation] = useState<string>(() => {
    if (propLocation) return propLocation;
    try {
      return localStorage.getItem('99h_selected_location') || 'Gurgaon';
    } catch {
      return 'Gurgaon';
    }
  });

  const propertiesRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Sync external prop location
  useEffect(() => {
    if (propLocation && propLocation !== selectedLocation) {
      setSelectedLocation(propLocation);
    }
  }, [propLocation]);

  const handleLocationChange = (newLoc: string) => {
    setSelectedLocation(newLoc);
    try {
      localStorage.setItem('99h_selected_location', newLoc);
    } catch {}
    if (propOnLocationChange) {
      propOnLocationChange(newLoc);
    }
  };

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleCategorySelect = (mode: PropertyMode, path: string) => {
    setPropertiesMenuOpen(false);
    if (onNavigateRoute) {
      onNavigateRoute(path);
    } else {
      onSelectMode(mode);
    }
  };

  const handleSearchSubmit = (query: string) => {
    if (!query.trim()) return;
    if (onNavigateRoute) {
      onNavigateRoute('/rent', { query: query.trim() });
    }
  };

  const handleMobileSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mobileSearchQuery.trim()) return;
    setMobileSearchOpen(false);
    if (onNavigateRoute) {
      onNavigateRoute('/rent', { query: mobileSearchQuery.trim() });
    }
  };

  const isBuildersActive = typeof window !== 'undefined' && window.location.pathname.startsWith('/builders');
  const isInsightsActive = typeof window !== 'undefined' && window.location.pathname.startsWith('/insights');
  const isPropertiesActive = activeMode !== null && activeMode !== undefined;

  return (
    <>
      <header className="sticky top-0 z-40 shrink-0 w-full bg-white border-b border-slate-200/90 shadow-xs transition-colors">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-[72px] sm:h-[76px] flex items-center justify-between gap-4">
          
          {/* =========================================
              MOBILE LEFT: Hamburger Menu Toggle
             ========================================= */}
          <div className="flex lg:hidden items-center">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="p-2 -ml-2 rounded-xl text-slate-700 hover:text-slate-950 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>

          {/* =========================================
              LEFT (DESKTOP) / CENTER (MOBILE): 99 HECTARES Logo
             ========================================= */}
          <div className="flex items-center justify-center lg:justify-start flex-1 lg:flex-initial">
            <button
              type="button"
              onClick={onNavigateHome}
              className="flex items-baseline space-x-1.5 group text-left cursor-pointer focus:outline-none"
              title="99 HECTARES - Home"
            >
              <span className="font-serif text-2xl sm:text-[26px] font-extrabold tracking-tight text-amber-500 group-hover:text-amber-600 transition-colors">
                99
              </span>
              <span className="text-base sm:text-lg font-extrabold tracking-[0.2em] text-slate-900 uppercase group-hover:text-slate-700 transition-colors">
                HECTARES
              </span>
            </button>
          </div>

          {/* =========================================
              CENTER: Desktop Navigation Links
              (Properties ▾ | Builders | Insights)
             ========================================= */}
          <nav className="hidden lg:flex items-center space-x-6 xl:space-x-8 text-[14px] font-medium text-slate-700 h-full">
            
            {/* Properties ▾ with Mega-Menu */}
            <div 
              className="relative h-full flex items-center"
              ref={propertiesRef}
              onMouseEnter={() => setPropertiesMenuOpen(true)}
            >
              <button
                type="button"
                onClick={() => setPropertiesMenuOpen(!propertiesMenuOpen)}
                className={`flex items-center gap-1.5 h-full px-1 text-[13px] xl:text-[14px] font-semibold transition-colors cursor-pointer ${
                  isPropertiesActive || propertiesMenuOpen ? 'text-slate-950' : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                <span>Properties</span>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${propertiesMenuOpen ? 'rotate-180' : ''}`} />
                {isPropertiesActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-slate-900 rounded-t-full" />
                )}
              </button>

              <PropertiesMegaMenu
                isOpen={propertiesMenuOpen}
                onClose={() => setPropertiesMenuOpen(false)}
                onSelectCategory={handleCategorySelect}
                activeMode={activeMode}
              />
            </div>

            {/* Builders */}
            <button
              type="button"
              onClick={() => {
                if (onNavigateRoute) onNavigateRoute('/builders/dlf-luxury-estates');
              }}
              className={`relative h-full flex items-center px-1 text-[13px] xl:text-[14px] font-semibold transition-colors cursor-pointer ${
                isBuildersActive ? 'text-slate-950' : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              <span>Builders</span>
              {isBuildersActive && (
                <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-slate-900 rounded-t-full" />
              )}
            </button>

            {/* Insights */}
            <button
              type="button"
              onClick={() => {
                if (onNavigateRoute) onNavigateRoute('/insights');
              }}
              className={`relative h-full flex items-center px-1 text-[13px] xl:text-[14px] font-semibold transition-colors cursor-pointer ${
                isInsightsActive ? 'text-slate-950' : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              <span>Insights</span>
              {isInsightsActive && (
                <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-slate-900 rounded-t-full" />
              )}
            </button>
          </nav>

          {/* =========================================
              RIGHT: Desktop Hierarchy
              Location | Search | 🔔 | ♡ | Profile
             ========================================= */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            
            {/* 1. Location Selector (Desktop) */}
            <div className="hidden md:block">
              <LocationSelector
                selectedLocation={selectedLocation}
                onLocationChange={handleLocationChange}
              />
            </div>

            {/* 2. Compact Search Box (Desktop) */}
            <div className="hidden lg:block">
              <NavbarSearch onSearch={handleSearchSubmit} />
            </div>

            {/* Mobile Search Icon Button */}
            <button
              type="button"
              onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
              className="lg:hidden w-9 h-9 rounded-full text-slate-700 hover:text-slate-950 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              title="Search"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            {/* 3. Notification Icon with unread badge & dropdown (Desktop/Tablet) */}
            <div className="relative hidden sm:block" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative w-9 h-9 rounded-full text-slate-700 hover:text-slate-950 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                title="Notifications"
              >
                <Bell className="w-[18px] h-[18px]" />
                <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center shadow-2xs">
                  3
                </span>
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl border border-slate-200 shadow-xl p-3 z-50 animate-in fade-in">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 text-xs font-bold text-slate-900">
                    <span>Notifications</span>
                    <span className="text-[10px] font-semibold text-blue-600 cursor-pointer">
                      Mark all as read
                    </span>
                  </div>
                  <div className="space-y-2 pt-2 text-xs">
                    <div className="p-2 rounded-lg bg-blue-50/70 text-slate-800">
                      <p className="font-semibold text-slate-900">Price Drop Alert!</p>
                      <p className="text-[11px] text-slate-600">
                        3 BHK Luxury Apartment in Sector 57 is now ₹75,000/mo
                      </p>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-50 text-slate-800">
                      <p className="font-semibold text-slate-900">New Launch in Gurgaon</p>
                      <p className="text-[11px] text-slate-600">
                        DLF Phase 1 added 4 BHK Luxury Villas.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 4. Wishlist Icon with count badge */}
            <button
              type="button"
              onClick={onOpenSaved}
              className="relative w-9 h-9 rounded-full text-slate-700 hover:text-slate-950 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              title="Saved Properties"
            >
              <Heart className={`w-[18px] h-[18px] ${savedCount > 0 ? 'text-rose-500 fill-rose-500' : ''}`} />
              {savedCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center shadow-2xs">
                  {savedCount}
                </span>
              )}
            </button>

            {/* 5. Profile / Login Authentication State */}
            {currentUser ? (
              /* LOGGED IN: User Avatar, Name, Role & Dropdown */
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 p-1 sm:px-2 py-1 rounded-full hover:bg-slate-100 transition-colors cursor-pointer text-left"
                >
                  <div className="w-8 h-8 rounded-full overflow-hidden bg-amber-500 text-slate-950 font-bold flex items-center justify-center text-xs shrink-0 shadow-2xs ring-1 ring-slate-200">
                    {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                  </div>

                  <div className="hidden sm:flex flex-col leading-tight">
                    <span className="text-xs font-bold text-slate-900 leading-none truncate max-w-[110px]">
                      {currentUser.name}
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium">
                      {currentUser.role || 'Buyer'}
                    </span>
                  </div>

                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl border border-slate-200 shadow-xl p-2 z-50 animate-in fade-in">
                    <div className="px-3 py-2 border-b border-slate-100 text-xs">
                      <p className="font-bold text-slate-900 truncate">{currentUser.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{currentUser.email || currentUser.phone}</p>
                    </div>

                    <div className="space-y-0.5 pt-1 text-xs font-medium">
                      <button
                        type="button"
                        onClick={() => {
                          setUserDropdownOpen(false);
                          if (onNavigateRoute) {
                            onNavigateRoute(
                              currentUser.role === 'admin'
                                ? '/admin-dashboard'
                                : currentUser.role === 'agent'
                                ? '/agent-dashboard'
                                : '/dashboard'
                            );
                          }
                        }}
                        className="w-full text-left px-3 py-2 text-slate-700 hover:text-slate-950 hover:bg-slate-50 rounded-lg flex items-center justify-between cursor-pointer"
                      >
                        <span>My Dashboard</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setUserDropdownOpen(false);
                          onOpenSaved();
                        }}
                        className="w-full text-left px-3 py-2 text-slate-700 hover:text-slate-950 hover:bg-slate-50 rounded-lg flex items-center justify-between cursor-pointer"
                      >
                        <span>Saved Wishlist</span>
                        <span className="text-[11px] text-slate-400 font-bold">{savedCount}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setUserDropdownOpen(false);
                          onOpenListProperty();
                        }}
                        className="w-full text-left px-3 py-2 text-slate-700 hover:text-slate-950 hover:bg-slate-50 rounded-lg flex items-center gap-1.5 cursor-pointer"
                      >
                        <PlusCircle className="w-3.5 h-3.5 text-amber-500" />
                        <span>Post Property Free</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setUserDropdownOpen(false);
                          onOpenEmiCalculator();
                        }}
                        className="w-full text-left px-3 py-2 text-slate-700 hover:text-slate-950 hover:bg-slate-50 rounded-lg flex items-center gap-1.5 cursor-pointer"
                      >
                        <Calculator className="w-3.5 h-3.5 text-blue-500" />
                        <span>EMI Calculator</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setUserDropdownOpen(false);
                          onLogout();
                        }}
                        className="w-full text-left px-3 py-2 text-xs text-rose-600 hover:bg-rose-50 rounded-lg flex items-center gap-1.5 mt-1 border-t border-slate-100 pt-2 cursor-pointer font-semibold"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* LOGGED OUT: Clean Profile / Sign In Icon Button */
              <button
                type="button"
                onClick={() => {
                  if (onNavigateRoute) onNavigateRoute('/login');
                  else onOpenAuth();
                }}
                className="w-9 h-9 rounded-full text-slate-700 hover:text-slate-950 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                title="Sign In / Register"
              >
                <User className="w-[19px] h-[19px]" />
              </button>
            )}

          </div>

        </div>

        {/* Mobile Search Expandable Overlay */}
        {mobileSearchOpen && (
          <div className="lg:hidden px-4 pb-3 pt-1 border-t border-slate-100 bg-white">
            <form onSubmit={handleMobileSearchSubmit} className="relative flex items-center">
              <input
                type="text"
                placeholder="Search properties, localities, projects..."
                value={mobileSearchQuery}
                onChange={(e) => setMobileSearchQuery(e.target.value)}
                className="w-full h-10 pl-4 pr-10 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 outline-none focus:border-slate-900 focus:bg-white"
                autoFocus
              />
              <button
                type="submit"
                className="absolute right-2 p-1.5 bg-slate-900 text-white rounded-lg cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}

        {/* Mobile Compact Location Selector Below Navbar */}
        {showMobileSubLocation && (
          <div className="md:hidden px-4 py-1.5 bg-slate-50/90 border-t border-slate-100 flex items-center justify-between gap-2">
            <div className="w-full max-w-[200px] min-w-0">
              <LocationSelector
                selectedLocation={selectedLocation}
                onLocationChange={handleLocationChange}
                compact
                isOpen={mobileLocationOpen}
                onOpenChange={setMobileLocationOpen}
              />
            </div>
            <span className="text-[10px] text-slate-400 font-medium shrink-0">99 Hectares Verified</span>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer Sliding from Left */}
      <MobileNavigationDrawer
        isOpen={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        selectedLocation={selectedLocation}
        onOpenLocationSelector={() => {
          setMobileLocationOpen(true);
        }}
        onSelectMode={handleCategorySelect}
        onNavigateRoute={onNavigateRoute}
        onOpenSaved={onOpenSaved}
        savedCount={savedCount}
        onOpenEmiCalculator={onOpenEmiCalculator}
        onOpenListProperty={onOpenListProperty}
        currentUser={currentUser}
        onLogout={onLogout}
        onOpenAuth={onOpenAuth}
      />
    </>
  );
};
