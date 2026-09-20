import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { MarketplaceProperty } from '../../types/marketplace';
import { PropertyCard } from '../marketplace/PropertyCard';

interface SimilarPropertiesProps {
  properties: MarketplaceProperty[];
  savedIds: Set<string>;
  onToggleSave: (property: MarketplaceProperty) => void;
  compareIds: Set<string>;
  onToggleCompare: (property: MarketplaceProperty) => void;
  onQuickView: (property: MarketplaceProperty) => void;
  onSelectProperty: (property: MarketplaceProperty) => void;
  locality?: string;
}

export const SimilarProperties: React.FC<SimilarPropertiesProps> = ({
  properties,
  savedIds,
  onToggleSave,
  compareIds,
  onToggleCompare,
  onQuickView,
  onSelectProperty,
  locality = 'this area',
}) => {
  if (!properties || properties.length === 0) return null;

  return (
    <section className="mt-12 pt-8 border-t border-slate-200" data-purpose="similar-properties">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 mb-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Curated Recommendations
          </div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
            Similar Properties in {locality}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Comparable configurations, budget brackets, and lifestyle specifications
          </p>
        </div>
      </div>

      {/* Grid of 4 Property Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {properties.slice(0, 4).map((prop) => (
          <PropertyCard
            key={prop.id}
            property={prop}
            isSaved={savedIds.has(prop.id)}
            onToggleSave={onToggleSave}
            isCompared={compareIds.has(prop.id)}
            onToggleCompare={onToggleCompare}
            onQuickView={onQuickView}
            onSelect={onSelectProperty}
          />
        ))}
      </div>
    </section>
  );
};
