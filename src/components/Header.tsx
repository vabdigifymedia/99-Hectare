import React, { useState } from 'react';
import { 
  Heart, 
  User, 
  Plus, 
  ChevronDown, 
  Menu, 
  X, 
  Building2, 
  ShieldCheck, 
  Calculator, 
  Compass,
  LogOut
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
  currentUser: { name: string; email: string; phone?: string } | null;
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
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  const navItems = [
    { 
      label: 'Buy', 
      mode: 'Buy' as PropertyMode,
      path: '/buy',
      subItems: [
        { label: 'Apartments in Gurgaon', path: '/buy', params: { location: 'gurgaon', propertyType: 'apartment' } },
        { label: 'Villas in Bangalore', path: '/buy', params: { location: 'bangalore', propertyType: 'villa' } },
        { label: 'Sea-Facing Homes Mumbai', path: '/buy', params: { location: 'mumbai' } },
        { label: 'Ready to Move Flats', path: '/buy', params: { status: 'ready-to-move' } }
      ]
    },
    { 
      label: 'Rent', 
      mode: 'Rent' as PropertyMode,
      path: '/rent',
      subItems: [
        { label: 'Furnished Rentals', path: '/rent', params: { furnishing: 'furnished' } },
        { label: 'Studio Apartments', path: '/rent', params: { propertyType: 'studio' } },
        { label: 'Corporate Leases', path: '/rent', params: { category: 'commercial' } },
        { label: 'Pet-Friendly Homes', path: '/rent', params: { amenities: 'pet friendly' } }
      ]
    },
    { 
      label: 'Projects', 
      mode: 'Projects' as PropertyMode,
      path: '/projects',
      subItems: [
        { label: 'New Launches 2026', path: '/projects', params: { status: 'new-launch' } },
        { label: 'Luxury Golf Estates', path: '/projects', params: { query: 'golf' } },
        { label: 'RERA Approved Projects', path: '/projects', params: { rera: 'true' } },
        { label: 'Top 10 Builders', path: '/projects', params: {} }
      ]
    },
    { 
      label: 'Commercial', 
      mode: 'Commercial' as PropertyMode,
      path: '/commercial',
      subItems: [
        { label: 'Grade-A Office Spaces', path: '/commercial', params: { type: 'office' } },
        { label: 'SCO Commercial Plots', path: '/commercial', params: { type: 'shop' } },
        { label: 'Retail High Streets', path: '/commercial', params: { type: 'showroom' } },
        { label: 'Pre-Leased Assets', path: '/commercial', params: {} }
      ]
    },
    { 
      label: 'Land', 
      mode: 'Land' as PropertyMode,
      path: '/land',
      subItems: [
        { label: 'Freehold Plots', path: '/land', params: { type: 'plot' } },
        { label: 'Gated Farmhouses', path: '/land', params: { type: 'plot' } },
        { label: 'Industrial Land', path: '/land', params: { type: 'commercial land' } },
        { label: 'Highway Express Parcels', path: '/land', params: {} }
      ]
    },
    { 
      label: 'Insights', 
      mode: null,
      path: '/insights',
      subItems: [
        { label: 'All Insights Hub', path: '/insights' },
        { label: 'Market Trends', path: '/insights/market-trends' },
        { label: 'Price Trends', path: '/insights/price-trends' },
        { label: 'Locality Guides', path: '/insights/locality-guides' },
        { label: 'Buying Guide', path: '/insights/buying-guide' },
        { label: 'Renting Guide', path: '/insights/renting-guide' },
        { label: 'Investment Guide', path: '/insights/investment-guide' },
        { label: 'Real Estate News', path: '/insights/news' },
        { label: 'EMI Calculator', action: 'emi' },
      ]
    },
  ];

  const handleItemClick = (item: typeof navItems[0]) => {
    if (onNavigateRoute && item.path) {
      onNavigateRoute(item.path);
    } else if (item.mode) {
      onSelectMode(item.mode);
      const el = document.getElementById('featured-properties-section');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSubItemClick = (sub: any) => {
    setActiveDropdown(null);
    setMobileMenuOpen(false);

    if (sub.action === 'emi') {
      onOpenEmiCalculator();
    } else if (sub.action && sub.action.startsWith('guide')) {
      onOpenGuide(sub.action);
    } else if (sub.path && onNavigateRoute) {
      onNavigateRoute(sub.path, sub.params);
    } else {
      const el = document.getElementById('featured-properties-section');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="relative z-30 w-full border-b border-white/10 backdrop-blur-md bg-slate-950/40 sticky top-0 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* Logo */}
        <div className="flex items-center space-x-2">
          <button 
            onClick={onNavigateHome}
            className="flex items-baseline space-x-1.5 group text-left cursor-pointer focus:outline-none"
            title="99 Hectares - Home"
          >
            <span className="font-serif text-3xl font-bold tracking-tight text-amber-400 group-hover:text-amber-300 transition-colors">
              99
            </span>
            <span className="text-xl font-bold tracking-widest text-white uppercase group-hover:text-amber-300 transition-colors">
              HECTARES
            </span>
          </button>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center space-x-7 text-[14px] font-medium text-slate-200">
          {navItems.map((item) => (
            <div 
              key={item.label}
              className="relative"
              onMouseEnter={() => setActiveDropdown(item.label)}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button
                onClick={() => handleItemClick(item)}
                className={`hover:text-amber-400 transition-colors flex items-center gap-1.5 py-2 cursor-pointer ${
                  item.mode === activeMode ? 'text-amber-400 font-semibold' : ''
                }`}
              >
                <span>{item.label}</span>
                <ChevronDown className={`w-3 h-3 opacity-70 transition-transform ${activeDropdown === item.label ? 'rotate-180 text-amber-400' : ''}`} />
              </button>

              {/* Mega Dropdown */}
              {activeDropdown === item.label && (
                <div className="absolute top-full left-0 mt-1 w-64 rounded-xl bg-slate-900/95 border border-slate-700/80 shadow-2xl backdrop-blur-xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1 border-b border-slate-800 mb-1">
                    Featured in {item.label}
                  </div>
                  {item.subItems.map((sub) => (
                    <button
                      key={sub.label}
                      onClick={() => handleSubItemClick(sub)}
                      className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:text-white hover:bg-slate-800/80 rounded-lg transition-colors flex items-center justify-between group"
                    >
                      <span>{sub.label}</span>
                      <span className="text-amber-400 opacity-0 group-hover:opacity-100 text-[11px] transition-opacity">→</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        {/* Header Actions: Saved, Login, List Property */}
        <div className="flex items-center space-x-3 sm:space-x-5 text-sm">
          
          {/* Saved Wishlist Button */}
          <button 
            onClick={onOpenSaved}
            className="flex items-center text-slate-200 hover:text-white transition-colors gap-1.5 cursor-pointer relative py-1 px-2 rounded-lg hover:bg-white/10"
            title="View saved properties"
          >
            <Heart className={`w-4 h-4 ${savedCount > 0 ? 'fill-red-500 text-red-500' : ''}`} />
            <span className="hidden sm:inline">Saved</span>
            {savedCount > 0 && (
              <span className="flex items-center justify-center bg-amber-400 text-slate-950 font-bold text-[10px] rounded-full w-4 h-4 ml-0.5">
                {savedCount}
              </span>
            )}
          </button>

          {/* Login / Profile Button */}
          {currentUser ? (
            <div className="relative group">
              <button 
                onClick={() => onNavigateRoute ? onNavigateRoute(currentUser.role === 'admin' ? '/admin-dashboard' : currentUser.role === 'agent' ? '/agent-dashboard' : '/dashboard') : onOpenAuth()}
                className="flex items-center text-slate-200 hover:text-white transition-colors gap-1.5 cursor-pointer py-1 px-2.5 rounded-full bg-white/10 border border-white/20 text-xs font-medium"
              >
                <div className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center font-bold text-[10px]">
                  {currentUser.name.charAt(0)}
                </div>
                <span className="hidden sm:inline max-w-[80px] truncate">{currentUser.name.split(' ')[0]}</span>
                <ChevronDown className="w-3 h-3 opacity-70" />
              </button>

              <div className="absolute right-0 top-full mt-2 w-52 bg-slate-900 border border-slate-800 rounded-xl shadow-xl p-2 hidden group-hover:block z-50">
                <div className="px-3 py-2 border-b border-slate-800 text-xs">
                  <p className="font-semibold text-white truncate">{currentUser.name}</p>
                  <p className="text-[11px] text-slate-400 truncate">{currentUser.email || currentUser.phone}</p>
                </div>
                <button
                  onClick={() => onNavigateRoute ? onNavigateRoute(currentUser.role === 'admin' ? '/admin-dashboard' : currentUser.role === 'agent' ? '/agent-dashboard' : '/dashboard') : onOpenAuth()}
                  className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:text-white hover:bg-slate-800 rounded-lg mt-1 flex items-center justify-between"
                >
                  <span>My Dashboard</span>
                  <span className="text-[10px] bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded font-mono">Active</span>
                </button>
                <button
                  onClick={() => onNavigateRoute ? onNavigateRoute('/dashboard/post-property') : onOpenListProperty()}
                  className="w-full text-left px-3 py-2 text-xs text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg"
                >
                  Post Property
                </button>
                <button
                  onClick={onLogout}
                  className="w-full text-left px-3 py-2 text-xs text-rose-400 hover:bg-rose-500/10 rounded-lg flex items-center gap-1.5 mt-1 border-t border-slate-800/80 pt-2"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : (
            <button 
              onClick={() => onNavigateRoute ? onNavigateRoute('/login') : onOpenAuth()}
              className="flex items-center text-slate-200 hover:text-white transition-colors gap-1.5 cursor-pointer py-1 px-2.5 rounded-lg hover:bg-white/10 text-xs sm:text-sm font-medium"
            >
              <User className="w-4 h-4" />
              <span>Login</span>
            </button>
          )}

          {/* List Property CTA */}
          <button 
            onClick={() => onNavigateRoute ? onNavigateRoute('/dashboard/post-property') : onOpenListProperty()}
            className="inline-flex items-center justify-center px-4 py-2 rounded-full font-medium text-white bg-blue-600 hover:bg-blue-500 shadow-md shadow-blue-600/30 transition-all transform active:scale-95 text-xs sm:text-sm cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 mr-1 stroke-[3]" />
            <span>List Property</span>
          </button>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden text-slate-200 hover:text-white p-1"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-slate-900/98 border-b border-slate-800 px-4 pt-3 pb-6 space-y-3 animate-in slide-in-from-top-4">
          <div className="grid grid-cols-2 gap-2 text-sm">
            {navItems.map((item) => (
              <button
                key={item.label}
                onClick={() => {
                  handleItemClick(item);
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center justify-between p-2.5 rounded-lg border text-left text-xs font-semibold ${
                  item.mode === activeMode 
                    ? 'bg-blue-600 text-white border-blue-500' 
                    : 'bg-slate-800/80 text-slate-200 border-slate-700/60'
                }`}
              >
                <span>{item.label}</span>
                <span className="text-[10px] text-amber-400">Explore</span>
              </button>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-800 flex items-center justify-around text-xs text-slate-300">
            <button 
              onClick={() => { onOpenEmiCalculator(); setMobileMenuOpen(false); }}
              className="flex items-center gap-1.5 py-1.5 px-3 rounded-md bg-slate-800 hover:bg-slate-700"
            >
              <Calculator className="w-3.5 h-3.5 text-amber-400" />
              <span>EMI Calculator</span>
            </button>
            <button 
              onClick={() => { onOpenGuide('guide-1'); setMobileMenuOpen(false); }}
              className="flex items-center gap-1.5 py-1.5 px-3 rounded-md bg-slate-800 hover:bg-slate-700"
            >
              <Compass className="w-3.5 h-3.5 text-blue-400" />
              <span>City Guides</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
