import React from 'react';
import { MarketplaceRoute } from '../../types/marketplace';

interface CategoryTabsProps {
  route: MarketplaceRoute;
  activeCategory: string;
  onSelectCategory: (category: string) => void;
}

export const CategoryTabs: React.FC<CategoryTabsProps> = ({
  route,
  activeCategory,
  onSelectCategory,
}) => {
  const getTabsForRoute = (): string[] => {
    switch (route) {
      case 'buy':
        return [
          'All',
          'Residential',
          'Apartments',
          'Villas',
          'Independent Houses',
          'Plots / Land',
          'Commercial'
        ];
      case 'rent':
        return [
          'All',
          'Residential',
          'Apartments',
          'Houses',
          'Villas',
          'Commercial',
          'PG / Co-living'
        ];
      case 'projects':
        return [
          'All',
          'New Launch',
          'Under Construction',
          'Ready to Move',
          'Luxury Projects'
        ];
      case 'commercial':
        return [
          'All',
          'Office',
          'Shop',
          'Showroom',
          'Warehouse',
          'Industrial'
        ];
      case 'land':
        return [
          'All',
          'Plots',
          'Agricultural Land',
          'Residential Land',
          'Commercial Land'
        ];
      default:
        return ['All'];
    }
  };

  const tabs = getTabsForRoute();

  return (
    <div className="w-full bg-slate-50 border-b border-slate-200/70 px-4 sm:px-6 lg:px-8 py-2.5">
      <div className="max-w-7xl mx-auto flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const isSelected = activeCategory.toLowerCase() === tab.toLowerCase();
          return (
            <button
              key={tab}
              type="button"
              onClick={() => onSelectCategory(tab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                isSelected
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>
    </div>
  );
};
