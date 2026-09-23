import React, { useState } from 'react';
import { 
  X, 
  ChevronDown, 
  ChevronRight, 
  Home, 
  Key, 
  Building2, 
  Briefcase, 
  MapPin, 
  Bell, 
  Heart, 
  User, 
  LogOut, 
  Calculator, 
  PlusCircle, 
  Sparkles 
} from 'lucide-react';
import { PropertyMode } from '../../types';

interface MobileNavigationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedLocation: string;
  onOpenLocationSelector: () => void;
  onSelectMode: (mode: PropertyMode, path: string) => void;
  onNavigateRoute?: (path: string, params?: Record<string, string>) => void;
  onOpenSaved: () => void;
  savedCount: number;
  onOpenEmiCalculator: () => void;
  onOpenListProperty: () => void;
  currentUser: { name: string; email: string; phone?: string; role?: string } | null;
  onLogout: () => void;
  onOpenAuth: () => void;
}

export const MobileNavigationDrawer: React.FC<MobileNavigationDrawerProps> = ({
  isOpen,
  onClose,
  selectedLocation,
  onOpenLocationSelector,
  onSelectMode,
  onNavigateRoute,
  onOpenSaved,
  savedCount,
  onOpenEmiCalculator,
  onOpenListProperty,
  currentUser,
  onLogout,
  onOpenAuth,
}) => {
  const [propertiesExpanded, setPropertiesExpanded] = useState(true);

  if (!isOpen) return null;

  const propertyCategories = [
    { mode: 'Buy' as PropertyMode, path: '/buy', title: 'Buy Property', desc: 'Homes for sale', icon: Home, color: 'text-amber-500' },
    { mode: 'Rent' as PropertyMode, path: '/rent', title: 'Rent Property', desc: 'Flats & houses for rent', icon: Key, color: 'text-blue-500' },
    { mode: 'Projects' as PropertyMode, path: '/projects', title: 'New Projects', desc: 'New launches & townships', icon: Building2, color: 'text-indigo-500' },
    { mode: 'Commercial' as PropertyMode, path: '/commercial', title: 'Commercial', desc: 'Offices, shops & retail', icon: Briefcase, color: 'text-emerald-500' },
    { mode: 'Land' as PropertyMode, path: '/land', title: 'Land & Plots', desc: 'Residential & farm plots', icon: MapPin, color: 'text-orange-500' },
  ];

  return (
    <div className="fixed inset-0 z-50 lg:hidden flex">
      {/* Backdrop overlay */}
      <div 
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-2xs transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Drawer Panel - Slides in strictly from LEFT */}
      <div className="relative w-[310px] sm:w-[350px] max-w-[85vw] h-full bg-white shadow-2xl z-50 flex flex-col justify-between overflow-y-auto animate-in slide-in-from-left duration-300 ease-out border-r border-slate-200">
        
        {/* Top Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-baseline space-x-1.5">
            <span className="font-serif text-2xl font-extrabold tracking-tight text-amber-500">
              99
            </span>
            <span className="text-base font-extrabold tracking-[0.2em] text-slate-900 uppercase">
              HECTARES
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
            title="Close menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Body Items */}
        <div className="flex-1 px-4 py-4 space-y-4 overflow-y-auto">
          
          {/* User Profile / Status Summary */}
          {currentUser ? (
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-500 text-slate-950 font-bold flex items-center justify-center text-sm shadow-xs shrink-0">
                {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-slate-900 truncate">
                  {currentUser.name}
                </div>
                <div className="text-[10px] text-slate-500 font-medium">
                  {currentUser.role || 'Verified User'}
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAuth();
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              <User className="w-4 h-4" />
              <span>Sign In / Register</span>
            </button>
          )}

          {/* Navigation Links */}
          <div className="space-y-1">
            
            {/* Properties (Expandable) */}
            <div className="border border-slate-200/90 rounded-2xl overflow-hidden bg-white">
              <button
                type="button"
                onClick={() => setPropertiesExpanded(!propertiesExpanded)}
                className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Properties</span>
                </div>
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${propertiesExpanded ? 'rotate-180' : ''}`} />
              </button>

              {propertiesExpanded && (
                <div className="px-3 pb-3 pt-1 space-y-1 border-t border-slate-100 bg-slate-50/50">
                  {propertyCategories.map((cat) => {
                    const Icon = cat.icon;
                    return (
                      <button
                        key={cat.title}
                        type="button"
                        onClick={() => {
                          onSelectMode(cat.mode, cat.path);
                          onClose();
                        }}
                        className="w-full text-left p-2 rounded-xl hover:bg-white transition-all flex items-center gap-3 border border-transparent hover:border-slate-200 cursor-pointer"
                      >
                        <div className="w-7 h-7 rounded-lg bg-white border border-slate-200/80 flex items-center justify-center shrink-0">
                          <Icon className={`w-3.5 h-3.5 ${cat.color}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-semibold text-slate-900">{cat.title}</div>
                          <div className="text-[10px] text-slate-500 truncate">{cat.desc}</div>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Builders */}
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onNavigateRoute) onNavigateRoute('/builders/dlf-luxury-estates');
              }}
              className="w-full px-4 py-3 rounded-xl hover:bg-slate-100 text-left text-xs font-bold text-slate-800 flex items-center justify-between transition-colors cursor-pointer"
            >
              <span>Builders & Developers</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {/* Insights */}
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onNavigateRoute) onNavigateRoute('/insights');
              }}
              className="w-full px-4 py-3 rounded-xl hover:bg-slate-100 text-left text-xs font-bold text-slate-800 flex items-center justify-between transition-colors cursor-pointer"
            >
              <span>Insights & Market Intelligence</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {/* Location Selector in Drawer */}
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenLocationSelector();
              }}
              className="w-full px-4 py-3 rounded-xl bg-amber-50/70 hover:bg-amber-100/70 border border-amber-200/80 text-left text-xs font-bold text-slate-900 flex items-center justify-between transition-colors cursor-pointer mt-2"
            >
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-600" />
                <span>Location: {selectedLocation}</span>
              </div>
              <span className="text-[10px] text-amber-700 font-semibold uppercase">Change &gt;</span>
            </button>

            {/* Wishlist */}
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSaved();
              }}
              className="w-full px-4 py-3 rounded-xl hover:bg-slate-100 text-left text-xs font-bold text-slate-800 flex items-center justify-between transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Heart className={`w-4 h-4 ${savedCount > 0 ? 'text-rose-500 fill-rose-500' : 'text-slate-400'}`} />
                <span>Saved Wishlist</span>
              </div>
              {savedCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold">
                  {savedCount}
                </span>
              )}
            </button>

            {/* Post Property Free */}
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenListProperty();
              }}
              className="w-full px-4 py-3 rounded-xl hover:bg-slate-100 text-left text-xs font-bold text-slate-800 flex items-center justify-between transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <PlusCircle className="w-4 h-4 text-amber-600" />
                <span>Post Property Free</span>
              </div>
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 uppercase">
                Free
              </span>
            </button>

            {/* EMI Calculator */}
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenEmiCalculator();
              }}
              className="w-full px-4 py-3 rounded-xl hover:bg-slate-100 text-left text-xs font-bold text-slate-800 flex items-center justify-between transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Calculator className="w-4 h-4 text-blue-600" />
                <span>EMI Calculator</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            </button>

          </div>

        </div>

        {/* Drawer Footer / Sign Out */}
        {currentUser && (
          <div className="p-4 border-t border-slate-100 bg-slate-50/50">
            <button
              type="button"
              onClick={() => {
                onClose();
                onLogout();
              }}
              className="w-full py-2.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
