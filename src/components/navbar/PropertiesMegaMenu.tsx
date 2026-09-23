import React from 'react';
import { Home, Key, Building2, Briefcase, MapPin, ArrowRight } from 'lucide-react';
import { PropertyMode } from '../../types';

interface PropertiesMegaMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCategory: (mode: PropertyMode, path: string) => void;
  activeMode?: PropertyMode | null;
}

export const PropertiesMegaMenu: React.FC<PropertiesMegaMenuProps> = ({
  isOpen,
  onClose,
  onSelectCategory,
  activeMode,
}) => {
  if (!isOpen) return null;

  const categories = [
    {
      mode: 'Buy' as PropertyMode,
      path: '/buy',
      title: 'Buy Property',
      description: 'Find homes and properties for sale',
      icon: Home,
      iconColor: 'text-amber-600',
      iconBg: 'bg-amber-50 group-hover:bg-amber-100',
      borderColor: 'group-hover:border-amber-200',
      badge: 'Popular',
    },
    {
      mode: 'Rent' as PropertyMode,
      path: '/rent',
      title: 'Rent Property',
      description: 'Homes and apartments for rent',
      icon: Key,
      iconColor: 'text-blue-600',
      iconBg: 'bg-blue-50 group-hover:bg-blue-100',
      borderColor: 'group-hover:border-blue-200',
    },
    {
      mode: 'Projects' as PropertyMode,
      path: '/projects',
      title: 'New Projects',
      description: 'Explore new launches and developments',
      icon: Building2,
      iconColor: 'text-indigo-600',
      iconBg: 'bg-indigo-50 group-hover:bg-indigo-100',
      borderColor: 'group-hover:border-indigo-200',
      badge: 'New Launches',
    },
    {
      mode: 'Commercial' as PropertyMode,
      path: '/commercial',
      title: 'Commercial',
      description: 'Office, shops, showrooms and commercial spaces',
      icon: Briefcase,
      iconColor: 'text-emerald-600',
      iconBg: 'bg-emerald-50 group-hover:bg-emerald-100',
      borderColor: 'group-hover:border-emerald-200',
    },
    {
      mode: 'Land' as PropertyMode,
      path: '/land',
      title: 'Land & Plots',
      description: 'Residential, commercial and agricultural land',
      icon: MapPin,
      iconColor: 'text-orange-600',
      iconBg: 'bg-orange-50 group-hover:bg-orange-100',
      borderColor: 'group-hover:border-orange-200',
    },
  ];

  return (
    <div
      className="absolute left-0 top-full pt-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
      onMouseLeave={onClose}
    >
      <div className="w-[360px] sm:w-[400px] bg-white rounded-2xl shadow-2xl border border-slate-200/90 p-3 overflow-hidden ring-1 ring-black/5">
        <div className="px-3 py-2 border-b border-slate-100 flex items-center justify-between">
          <span className="text-[11px] font-bold tracking-wider uppercase text-slate-400">
            Property Categories
          </span>
          <span className="text-[11px] text-amber-600 font-medium">
            Explore All ▾
          </span>
        </div>

        <div className="space-y-1 pt-2">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeMode === cat.mode;

            return (
              <button
                key={cat.title}
                type="button"
                onClick={() => {
                  onSelectCategory(cat.mode, cat.path);
                  onClose();
                }}
                className={`w-full group text-left p-2.5 rounded-xl transition-all flex items-start gap-3.5 border cursor-pointer ${
                  isActive
                    ? 'bg-slate-50 border-slate-300 shadow-2xs'
                    : `border-transparent hover:bg-slate-50/90 ${cat.borderColor}`
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${cat.iconBg}`}
                >
                  <Icon className={`w-5 h-5 ${cat.iconColor}`} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                      {cat.title}
                    </span>
                    {cat.badge && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800 uppercase tracking-wide">
                        {cat.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 font-normal leading-snug mt-0.5 group-hover:text-slate-700">
                    {cat.description}
                  </p>
                </div>

                <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-600 group-hover:translate-x-0.5 transition-all self-center shrink-0 opacity-0 group-hover:opacity-100" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
