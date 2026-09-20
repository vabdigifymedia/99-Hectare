import React from 'react';
import { ChevronDown } from 'lucide-react';
import { MarketplaceRoute, SortOption } from '../../types/marketplace';

interface CategoryTabsProps {
  route: MarketplaceRoute;
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  totalCount: number;
  typeCounts?: Record<string, number>;
  sortOption: SortOption;
  onSortChange: (sort: SortOption) => void;
}

export const CategoryTabs: React.FC<CategoryTabsProps> = ({
  route,
  activeCategory,
  onSelectCategory,
  totalCount,
  typeCounts = {},
  sortOption,
  onSortChange,
}) => {
  const getTabsForRoute = (): { label: string; key: string }[] => {
    switch (route) {
      case 'rent':
        return [
          { label: 'All Properties', key: 'All' },
          { label: 'Apartment', key: 'Apartment' },
          { label: 'Villa', key: 'Villa' },
          { label: 'Independent House', key: 'Independent House' },
          { label: 'Builder Floor', key: 'Builder Floor' },
          { label: 'PG / Co-living', key: 'PG / Co-living' },
        ];
      case 'buy':
        return [
          { label: 'All Properties', key: 'All' },
          { label: 'Apartment', key: 'Apartment' },
          { label: 'Villa', key: 'Villa' },
          { label: 'Independent House', key: 'Independent House' },
          { label: 'Builder Floor', key: 'Builder Floor' },
          { label: 'Plot', key: 'Plot' },
        ];
      case 'projects':
        return [
          { label: 'All Projects', key: 'All' },
          { label: 'New Launch', key: 'New Launch' },
          { label: 'Under Construction', key: 'Under Construction' },
          { label: 'Ready to Move', key: 'Ready to Move' },
          { label: 'Luxury Estates', key: 'Luxury' },
        ];
      case 'commercial':
        return [
          { label: 'All Commercial', key: 'All' },
          { label: 'Office', key: 'Office' },
          { label: 'Shop', key: 'Shop' },
          { label: 'Showroom', key: 'Showroom' },
          { label: 'Warehouse', key: 'Warehouse' },
        ];
      case 'land':
        return [
          { label: 'All Land & Plots', key: 'All' },
          { label: 'Residential Plot', key: 'Residential Plot' },
          { label: 'Agricultural Land', key: 'Agricultural Land' },
          { label: 'Commercial Land', key: 'Commercial Land' },
        ];
      default:
        return [
          { label: 'All Properties', key: 'All' },
          { label: 'Apartment', key: 'Apartment' },
          { label: 'Villa', key: 'Villa' },
          { label: 'Independent House', key: 'Independent House' },
          { label: 'Builder Floor', key: 'Builder Floor' },
        ];
    }
  };

  const tabs = getTabsForRoute();

  const sortLabels: Record<SortOption, string> = {
    relevance: 'Relevance',
    newest: 'Newest',
    price_asc: 'Price: Low to High',
    price_desc: 'Price: High to Low',
    area_asc: 'Area: Low to High',
    area_desc: 'Area: High to Low',
  };

  const getItemCount = (key: string) => {
    if (key === 'All') return totalCount;
    return typeCounts[key.toLowerCase()] ?? typeCounts[key] ?? 12;
  };

  return (
    <div className="w-full flex flex-col md:flex-row md:items-center justify-between gap-4 py-2">
      
      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 no-scrollbar scroll-smooth">
        {tabs.map((tab) => {
          const isSelected = 
            (activeCategory === 'All' && tab.key === 'All') ||
            activeCategory.toLowerCase() === tab.key.toLowerCase();
          const count = getItemCount(tab.key);

          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onSelectCategory(tab.key)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-slate-900 text-white shadow-sm ring-1 ring-slate-900'
                  : 'bg-white text-slate-700 hover:text-slate-950 border border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span>{tab.label}</span>
              {count !== undefined && (
                <span className={`text-[11px] font-normal ${isSelected ? 'text-slate-300' : 'text-slate-400'}`}>
                  ({count})
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Sort By Dropdown (Right-aligned, clean styling) */}
      <div className="flex items-center gap-2 shrink-0 self-end md:self-auto text-xs">
        <span className="text-slate-500 font-medium whitespace-nowrap">Sort by</span>
        <div className="relative inline-block">
          <select
            value={sortOption}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="appearance-none bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs font-semibold py-2 pl-3.5 pr-8 rounded-full cursor-pointer focus:outline-none focus:ring-1 focus:ring-slate-400 transition-colors shadow-2xs"
          >
            {Object.entries(sortLabels).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

    </div>
  );
};
