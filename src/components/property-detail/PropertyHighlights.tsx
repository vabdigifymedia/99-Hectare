import React from 'react';
import { 
  Maximize2, 
  Bed, 
  Bath, 
  Car, 
  Layers, 
  Compass, 
  Clock, 
  CheckCircle2 
} from 'lucide-react';
import { DetailedProperty } from '../../types/marketplace';

interface PropertyHighlightsProps {
  property: DetailedProperty;
}

export const PropertyHighlights: React.FC<PropertyHighlightsProps> = ({ property }) => {
  const highlights = [
    {
      label: 'Super Area',
      value: property.areaDisplay,
      icon: Maximize2,
    },
    {
      label: 'Bedrooms',
      value: property.bhk ? String(property.bhk) : 'N/A',
      icon: Bed,
    },
    {
      label: 'Bathrooms',
      value: `${property.bathrooms || 2} Baths`,
      icon: Bath,
    },
    {
      label: 'Parking',
      value: `${property.parking || 1} Covered`,
      icon: Car,
    },
    {
      label: 'Floor',
      value: property.floor || `${property.floorNumber || '12th'} Floor`,
      icon: Layers,
    },
    {
      label: 'Facing',
      value: property.facing || 'East',
      icon: Compass,
    },
    {
      label: 'Property Age',
      value: property.ageOfProperty || '2 Years',
      icon: Clock,
    },
    {
      label: 'Possession',
      value: property.status || 'Ready to Move',
      icon: CheckCircle2,
    },
  ];

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm mb-8" data-purpose="quick-highlights">
      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-6 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-blue-600" />
        Key Property Highlights
      </h2>

      {/* Horizontal Feature Strip (grid on desktop, 2-col on mobile) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
        {highlights.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div 
              key={idx} 
              className={`flex flex-col justify-center ${idx > 0 ? 'pt-3 sm:pt-0 sm:pl-3 lg:pl-4' : ''}`}
            >
              <div className="w-8 h-8 rounded-lg bg-slate-50 text-blue-600 flex items-center justify-center mb-2">
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                {item.label}
              </span>
              <span className="text-sm sm:text-base font-bold text-slate-900 mt-0.5 truncate">
                {item.value}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
};
