import React from 'react';
import { INSIGHT_CATEGORIES, InsightCategoryType, SLUG_FROM_CATEGORY } from '../../data/insights';

interface CategoryNavigationProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  onNavigateCategoryRoute?: (categorySlug: string) => void;
}

export const CategoryNavigation: React.FC<CategoryNavigationProps> = ({
  selectedCategory,
  onSelectCategory,
  onNavigateCategoryRoute,
}) => {
  const handleCategoryClick = (cat: InsightCategoryType) => {
    onSelectCategory(cat);
    if (onNavigateCategoryRoute) {
      if (cat === 'All') {
        onNavigateCategoryRoute('');
      } else {
        const slug = SLUG_FROM_CATEGORY[cat] || cat.toLowerCase().replace(/\s+/g, '-');
        onNavigateCategoryRoute(slug);
      }
    }
  };

  return (
    <nav 
      aria-label="Insights Category Navigation"
      className="sticky top-20 z-30 bg-[#081225]/95 backdrop-blur-md border-b border-slate-800 shadow-lg"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center overflow-x-auto scrollbar-none py-3.5 space-x-2 sm:space-x-3">
          {INSIGHT_CATEGORIES.map((cat) => {
            const isActive = selectedCategory.toLowerCase() === cat.toLowerCase();
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryClick(cat)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold tracking-wide whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-md ring-2 ring-amber-400/80 font-bold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/80 bg-slate-900/60 border border-slate-800'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
