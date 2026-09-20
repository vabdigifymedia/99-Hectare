import React, { useState } from 'react';
import { 
  Search, 
  Bell, 
  Heart, 
  User, 
  ChevronDown, 
  Menu, 
  X, 
  Calculator, 
  Compass, 
  LogOut, 
  Plus, 
  Building2,
  MapPin,
  Sparkles
} from 'lucide-react';
import { PropertyMode } from '../types';

interface HeaderProps {
  activeMode: PropertyMode;
  onSelectMode: (mode: PropertyMode) => void;
  savedCount: number;
  onOpenSaved: () => void;
  onOpenListProperty: () => void;
  onOpenAuth: () => void;
  onOpenEmiCalculator: () => void;
  onOpenGuide: (guideId: string) => void;
  currentUser: { name: string; email: string; phone?: string; role?: string } | null;
  onLogout: () => void;
  onNavigateHome: () => void;
  onNavigateRoute?: (path: string, params?: Record<string, string>) => void;
}

export const Header: React.FC<HeaderProps> = ({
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
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const navItems = [
    { label: 'Buy', mode: 'Buy' as PropertyMode, path: '/buy' },
    { label: 'Rent', mode: 'Rent' as PropertyMode, path: '/rent' },
    { label: 'Projects', mode: 'Projects' as PropertyMode, path: '/projects' },
    { label: 'Commercial', mode: 'Commercial' as PropertyMode, path: '/commercial' },
    { label: 'Land', mode: 'Land' as PropertyMode, path: '/land' },
    { label: 'Builders', mode: null, path: '/builders/dlf-luxury-estates' },
    { label: 'Locations', mode: null, path: '/locations/gurgaon' },
    { label: 'Insights', mode: null, path: '/insights' },
  ];

  const handleNavClick = (item: typeof navItems[0]) => {
    setMobileMenuOpen(false);
    if (onNavigateRoute && item.path) {
      onNavigateRoute(item.path);
    } else if (item.mode) {
      onSelectMode(item.mode);
      const el = document.getElementById('featured-properties-section');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchModalOpen(false);
    if (onNavigateRoute) {
      onNavigateRoute('/rent', { query: searchQuery.trim() });
    }
  };

  const handleLogoutClick = () => {
    setUserDropdownOpen(false);
    onLogout();
  };

  const handleLoginClick = () => {
    if (onNavigateRoute) {
      onNavigateRoute('/login');
    } else {
      onOpenAuth();
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200/90 shadow-xs transition-colors">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between">
        
        {/* Left: 99 HECTARES Logo */}
        <div className="flex items-center">
          <button 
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

        {/* Center: Desktop Navigation */}
        <nav className="hidden lg:flex items-center space-x-6 xl:space-x-8 text-[14px] font-medium text-slate-700 h-full">
          {navItems.map((item) => {
            const isActive = 
              (item.mode && activeMode === item.mode) ||
              (item.label === 'Insights' && (window.location.pathname.startsWith('/insights') || activeMode === null && window.location.pathname.includes('insights'))) ||
              (item.label === 'Builders' && window.location.pathname.startsWith('/builders')) ||
              (item.label === 'Locations' && window.location.pathname.startsWith('/locations'));

            return (
              <button
                key={item.label}
                onClick={() => handleNavClick(item)}
                className={`relative h-full flex items-center px-1 text-[13px] xl:text-[14px] transition-colors cursor-pointer hover:text-slate-950 font-medium ${
                  isActive ? 'text-slate-950 font-semibold' : 'text-slate-600'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-slate-900 rounded-t-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Section: Authentication-State Aware */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          
          {/* Search Icon Button (Always Visible) */}
          <button
            type="button"
            onClick={() => setSearchModalOpen(true)}
            className="w-9 h-9 rounded-full text-slate-700 hover:text-slate-950 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
            title="Search Properties"
          >
            <Search className="w-[18px] h-[18px]" />
          </button>

          {/* Conditional Rendering Based on Authenticated User Session */}
          {currentUser ? (
            /* Logged-In State */
            <>
              {/* Notifications Bell with badge */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotificationsOpen(!notificationsOpen)}
                  className="relative w-9 h-9 rounded-full text-slate-700 hover:text-slate-950 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                  title="Notifications"
                >
                  <Bell className="w-[18px] h-[18px]" />
                  <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center shadow-xs">
                    3
                  </span>
                </button>

                {notificationsOpen && (
                  <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl border border-slate-200 shadow-xl p-3 z-50 animate-in fade-in">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100 text-xs font-bold text-slate-900">
                      <span>Notifications</span>
                      <span className="text-[10px] font-normal text-blue-600 cursor-pointer">Mark all as read</span>
                    </div>
                    <div className="space-y-2 pt-2 text-xs">
                      <div className="p-2 rounded-lg bg-blue-50/70 text-slate-800">
                        <p className="font-semibold text-slate-900">Price Drop Alert!</p>
                        <p className="text-[11px] text-slate-600">3 BHK Luxury Apartment in Sector 57 is now ₹75,000/mo</p>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-50 text-slate-800">
                        <p className="font-semibold text-slate-900">New Launch in Gurgaon</p>
                        <p className="text-[11px] text-slate-600">DLF Phase 1 added 4 BHK Luxury Villas.</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Favorites Heart with count */}
              <button
                type="button"
                onClick={onOpenSaved}
                className="relative w-9 h-9 rounded-full text-slate-700 hover:text-slate-950 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                title="Saved Properties"
              >
                <Heart className={`w-[18px] h-[18px] ${savedCount > 0 ? 'text-rose-500 fill-rose-500' : ''}`} />
                {savedCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center shadow-xs">
                    {savedCount}
                  </span>
                )}
              </button>

              {/* User Avatar + Profile Dropdown Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 p-1 sm:px-2 py-1 rounded-full hover:bg-slate-100 transition-colors cursor-pointer text-left"
                >
                  <div className="w-8 h-8 rounded-full overflow-hidden bg-amber-500 text-slate-950 font-bold flex items-center justify-center text-xs shrink-0 shadow-xs ring-1 ring-slate-200">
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
                        onClick={() => {
                          setUserDropdownOpen(false);
                          if (onNavigateRoute) onNavigateRoute(currentUser.role === 'admin' ? '/admin-dashboard' : currentUser.role === 'agent' ? '/agent-dashboard' : '/dashboard');
                        }}
                        className="w-full text-left px-3 py-2 text-slate-700 hover:text-slate-950 hover:bg-slate-50 rounded-lg flex items-center justify-between"
                      >
                        <span>My Dashboard</span>
                      </button>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          onOpenSaved();
                        }}
                        className="w-full text-left px-3 py-2 text-slate-700 hover:text-slate-950 hover:bg-slate-50 rounded-lg flex items-center justify-between"
                      >
                        <span>Saved Wishlist</span>
                        <span className="text-[11px] text-slate-400 font-bold">{savedCount}</span>
                      </button>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          onOpenListProperty();
                        }}
                        className="w-full text-left px-3 py-2 text-slate-700 hover:text-slate-950 hover:bg-slate-50 rounded-lg"
                      >
                        Post Property Free
                      </button>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          onOpenEmiCalculator();
                        }}
                        className="w-full text-left px-3 py-2 text-slate-700 hover:text-slate-950 hover:bg-slate-50 rounded-lg flex items-center gap-1.5"
                      >
                        <Calculator className="w-3.5 h-3.5 text-amber-500" />
                        <span>EMI Calculator</span>
                      </button>

                      <button
                        onClick={handleLogoutClick}
                        className="w-full text-left px-3 py-2 text-xs text-rose-600 hover:bg-rose-50 rounded-lg flex items-center gap-1.5 mt-1 border-t border-slate-100 pt-2"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            /* Logged-Out State: Only Search & Person/Login SVG */
            <button
              type="button"
              onClick={handleLoginClick}
              className="w-9 h-9 rounded-full text-slate-700 hover:text-slate-950 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              title="Sign In / Register"
            >
              <User className="w-[19px] h-[19px]" />
            </button>
          )}

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-1.5 text-slate-700 hover:text-slate-950 rounded-lg hover:bg-slate-100"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

        </div>

      </div>

      {/* Global Quick Search Popup Modal */}
      {searchModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-start justify-center pt-24 px-4">
          <div 
            className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 animate-in fade-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Quick Property Search</span>
              <button 
                type="button" 
                onClick={() => setSearchModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-md"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="mt-3">
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5">
                <Search className="w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by city, locality, project, or BHK (e.g. Sector 57, 3 BHK)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs font-medium text-slate-900 bg-transparent focus:outline-none"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold cursor-pointer shrink-0"
                >
                  Search
                </button>
              </div>
            </form>

            <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-1.5 text-xs text-slate-600">
              <span className="text-[11px] text-slate-400">Popular:</span>
              {['Sector 57, Gurgaon', 'DLF Phase 1', 'Bandra West, Mumbai', 'Whitefield, Bangalore'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setSearchQuery(tag);
                    setSearchModalOpen(false);
                    if (onNavigateRoute) onNavigateRoute('/rent', { location: tag.split(',')[0].toLowerCase() });
                  }}
                  className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-medium"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 pt-3 pb-6 space-y-3 animate-in slide-in-from-top-4">
          <div className="grid grid-cols-2 gap-2 text-sm">
            {navItems.map((item) => (
              <button
                key={item.label}
                onClick={() => handleNavClick(item)}
                className={`flex items-center justify-between p-2.5 rounded-xl border text-left text-xs font-semibold transition-all ${
                  (item.mode && activeMode === item.mode) ||
                  (item.label === 'Insights' && window.location.pathname.startsWith('/insights'))
                    ? 'bg-slate-900 text-white border-slate-900' 
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <span>{item.label}</span>
                <span className="text-[10px] opacity-70">→</span>
              </button>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-around text-xs text-slate-700">
            <button 
              onClick={() => { onOpenEmiCalculator(); setMobileMenuOpen(false); }}
              className="flex items-center gap-1.5 py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 font-medium"
            >
              <Calculator className="w-3.5 h-3.5 text-amber-500" />
              <span>EMI Calculator</span>
            </button>
            
            {currentUser ? (
              <button 
                onClick={handleLogoutClick}
                className="flex items-center gap-1.5 py-2 px-3 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 font-medium"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button 
                onClick={() => { setMobileMenuOpen(false); handleLoginClick(); }}
                className="flex items-center gap-1.5 py-2 px-3 rounded-lg bg-slate-900 text-white font-medium"
              >
                <User className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </div>
      )}

    </header>
  );
};
