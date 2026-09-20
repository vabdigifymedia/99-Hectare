import React from 'react';
import { 
  LayoutGrid, 
  TrendingUp, 
  Home, 
  Coins, 
  MapPin, 
  FileText, 
  Lightbulb, 
  Users, 
  Search 
} from 'lucide-react';

interface InsightsCategoryNavProps {
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const InsightsCategoryNav: React.FC<InsightsCategoryNavProps> = ({
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
}) => {
  const categories = [
    { label: 'All', icon: LayoutGrid },
    { label: 'Market Trends', icon: TrendingUp },
    { label: 'Buying Guide', icon: Home },
    { label: 'Investment', icon: Coins },
    { label: 'Locations', icon: MapPin },
    { label: 'Legal & RERA', icon: FileText },
    { label: 'Home Tips', icon: Lightbulb },
    { label: 'Expert Advice', icon: Users },
  ];

  return (
    <div className="w-full flex flex-col lg:flex-row lg:items-center justify-between gap-4 py-3 border-b border-slate-200/80">
      
      {/* Category Pills (Horizontal Scroll on Mobile) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 no-scrollbar scroll-smooth">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isSelected = 
            (activeCategory.toLowerCase() === cat.label.toLowerCase()) ||
            (activeCategory === 'All' && cat.label === 'All');

          return (
            <button
              key={cat.label}
              type="button"
              onClick={() => onSelectCategory(cat.label)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer flex items-center gap-1.5 shrink-0 ${
                isSelected
                  ? 'bg-slate-900 text-white shadow-sm ring-1 ring-slate-900'
                  : 'bg-white text-slate-700 hover:text-slate-950 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 shadow-2xs'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-slate-500'}`} />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Search Input on Right */}
      <div className="relative shrink-0 w-full sm:w-72 self-end lg:self-auto">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search articles..."
          className="w-full bg-white border border-slate-200 text-slate-800 placeholder-slate-400 text-xs font-medium py-2 pl-4 pr-9 rounded-full focus:outline-none focus:ring-1 focus:ring-slate-400 shadow-2xs transition-colors"
        />
        <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      </div>

    </div>
  );
};
