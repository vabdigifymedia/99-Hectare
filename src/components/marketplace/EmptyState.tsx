import React from 'react';
import { SearchX, RotateCcw, Home, Sparkles } from 'lucide-react';

interface EmptyStateProps {
  onResetFilters: () => void;
  onExploreAll: () => void;
  keyword?: string;
  location?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  onResetFilters,
  onExploreAll,
  keyword,
  location,
}) => {
  return (
    <div className="w-full bg-white rounded-3xl border border-slate-200/80 p-8 sm:p-12 text-center space-y-6 shadow-sm">
      <div className="w-20 h-20 rounded-full bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center mx-auto">
        <SearchX className="w-10 h-10" />
      </div>

      <div className="max-w-md mx-auto space-y-2">
        <h3 className="font-serif text-2xl font-bold text-slate-900">
          No Properties Found
        </h3>
        <p className="text-sm text-slate-600 leading-relaxed">
          {keyword || location ? (
            <>
              We couldn't find any properties matching your exact criteria
              {location ? ` in "${location}"` : ''}
              {keyword ? ` with keyword "${keyword}"` : ''}.
            </>
          ) : (
            'We couldn\'t find any properties matching all your selected filter criteria.'
          )}
        </p>
      </div>

      {/* Suggested actions */}
      <div className="p-4 bg-slate-50 border border-slate-200/70 rounded-2xl max-w-lg mx-auto text-left text-xs text-slate-600 space-y-2">
        <div className="font-bold text-slate-900 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>Suggestions to expand your search:</span>
        </div>
        <ul className="list-disc list-inside space-y-1 text-slate-600">
          <li>Try widening your budget range or unchecking specific BHK filters.</li>
          <li>Remove specific amenity constraints or clear the keyword query.</li>
          <li>Browse popular cities like Gurgaon, Noida, Mumbai, or Bangalore.</li>
        </ul>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={onResetFilters}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset All Filters</span>
        </button>

        <button
          type="button"
          onClick={onExploreAll}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Home className="w-4 h-4" />
          <span>Browse All Verified Listings</span>
        </button>
      </div>
    </div>
  );
};
