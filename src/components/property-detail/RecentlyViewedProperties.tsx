import React from 'react';
import { History, ArrowRight } from 'lucide-react';
import { MarketplaceProperty } from '../../types/marketplace';
import { PropertyCard } from '../marketplace/PropertyCard';

interface RecentlyViewedPropertiesProps {
  properties: MarketplaceProperty[];
  savedIds: Set<string>;
  onToggleSave: (property: MarketplaceProperty) => void;
  compareIds: Set<string>;
  onToggleCompare: (property: MarketplaceProperty) => void;
  onQuickView: (property: MarketplaceProperty) => void;
  onSelectProperty: (property: MarketplaceProperty) => void;
}

export const RecentlyViewedProperties: React.FC<RecentlyViewedPropertiesProps> = ({
  properties,
  savedIds,
  onToggleSave,
  compareIds,
  onToggleCompare,
  onQuickView,
  onSelectProperty,
}) => {
  if (!properties || properties.length === 0) return null;

  return (
    <section className="mt-12 pt-8 border-t border-slate-200" data-purpose="recently-viewed-properties">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
            <History className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
              Recently Viewed Properties
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">Pick up where you left off</p>
          </div>
        </div>
      </div>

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
