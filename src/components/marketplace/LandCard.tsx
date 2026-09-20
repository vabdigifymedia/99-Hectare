import React from 'react';
import { 
  Compass, 
  MapPin, 
  Maximize2, 
  ShieldCheck, 
  Sparkles,
  ArrowRight,
  Heart,
  Landmark
} from 'lucide-react';
import { MarketplaceProperty } from '../../types/marketplace';

interface LandCardProps {
  property: MarketplaceProperty;
  isSaved: boolean;
  onToggleSave: (property: MarketplaceProperty) => void;
  onSelect: (property: MarketplaceProperty) => void;
  onContactAgent: (property: MarketplaceProperty) => void;
}

export const LandCard: React.FC<LandCardProps> = ({
  property,
  isSaved,
  onToggleSave,
  onSelect,
  onContactAgent
}) => {
  const formatPrice = (p: number) => {
    if (p >= 10000000) {
      return `₹${(p / 10000000).toFixed(2)} Cr`;
    }
    return `₹${(p / 100000).toFixed(2)} L`;
  };

  return (
    <div 
      className="group bg-white rounded-2xl border border-slate-200/80 hover:border-slate-300 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden cursor-pointer"
      onClick={() => onSelect(property)}
    >
      {/* Image */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
        <img
          src={property.images[0]}
          alt={property.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/30 pointer-events-none" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-700 text-white text-[11px] font-bold tracking-wide shadow-md">
            <Landmark className="w-3 h-3" />
            <span>{property.propertyType.toUpperCase()}</span>
          </span>
          {property.verified && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-blue-600 text-white text-[11px] font-semibold shadow-md">
              <ShieldCheck className="w-3 h-3" />
              <span>VERIFIED TITLE</span>
            </span>
          )}
        </div>

        {/* Save button */}
        <div className="absolute top-3 right-3 z-10">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(property);
            }}
            title={isSaved ? 'Remove from Saved' : 'Save Plot'}
            className={`w-8 h-8 rounded-full backdrop-blur-md flex items-center justify-center transition-all ${
              isSaved
                ? 'bg-rose-600 text-white shadow-lg'
                : 'bg-slate-900/70 hover:bg-slate-900 text-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-white' : ''}`} />
          </button>
        </div>

        {/* Bottom Price */}
        <div className="absolute bottom-3 left-3 right-3 flex items-baseline justify-between z-10 text-white">
          <div>
            <div className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-white drop-shadow-sm">
              {formatPrice(property.price)}
            </div>
            {property.pricePerSqFt && (
              <div className="text-[11px] text-slate-300 font-medium">
                ₹{property.pricePerSqFt.toLocaleString('en-IN')} / {property.areaUnit}
              </div>
            )}
          </div>

          <span className="px-2 py-0.5 rounded bg-white/20 backdrop-blur-md text-white text-[11px] font-semibold uppercase tracking-wider">
            {property.status}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <h3 className="font-semibold text-slate-900 text-base line-clamp-1 group-hover:text-blue-600 transition-colors">
            {property.title}
          </h3>

          <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{property.locality}, {property.city}</span>
          </div>

          {/* Specs */}
          <div className="grid grid-cols-2 gap-2 py-3 mt-2 border-y border-slate-100 text-xs text-slate-700">
            <div className="flex items-center gap-1.5">
              <Maximize2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="font-bold text-slate-900">{property.area} {property.areaUnit}</span>
            </div>
            {property.facing && (
              <div className="flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="font-medium">{property.facing} Facing</span>
              </div>
            )}
          </div>

          {/* Highlights */}
          <div className="flex items-center gap-1.5 pt-2 overflow-hidden">
            {property.amenities.slice(0, 3).map((amenity, idx) => (
              <span 
                key={idx} 
                className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 text-[10px] font-medium whitespace-nowrap border border-emerald-100"
              >
                {amenity}
              </span>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="pt-2 flex items-center justify-between border-t border-slate-100">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onContactAgent(property);
            }}
            className="text-xs font-semibold text-slate-700 hover:text-emerald-700"
          >
            Contact Seller
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(property);
            }}
            className="font-semibold text-emerald-700 hover:text-emerald-800 text-xs flex items-center gap-1 hover:underline"
          >
            <span>View Plot</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </div>
  );
};
