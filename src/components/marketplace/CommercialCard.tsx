import React from 'react';
import { 
  Building, 
  MapPin, 
  Maximize2, 
  Car, 
  Briefcase, 
  ShieldCheck, 
  Sparkles,
  ArrowRight,
  Heart,
  Share2
} from 'lucide-react';
import { MarketplaceProperty } from '../../types/marketplace';

interface CommercialCardProps {
  property: MarketplaceProperty;
  isSaved: boolean;
  onToggleSave: (property: MarketplaceProperty) => void;
  onSelect: (property: MarketplaceProperty) => void;
  onContactAgent: (property: MarketplaceProperty) => void;
}

export const CommercialCard: React.FC<CommercialCardProps> = ({
  property,
  isSaved,
  onToggleSave,
  onSelect,
  onContactAgent
}) => {
  const formatPrice = (p: number, type: string) => {
    if (type === 'rent') {
      return `₹${p.toLocaleString('en-IN')} / mo`;
    }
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
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-indigo-600 text-white text-[11px] font-bold tracking-wide shadow-md">
            <Briefcase className="w-3 h-3" />
            <span>{property.propertyType.toUpperCase()}</span>
          </span>
          {property.verified && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-600 text-white text-[11px] font-semibold shadow-md">
              <ShieldCheck className="w-3 h-3" />
              <span>VERIFIED</span>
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
            title={isSaved ? 'Remove from Saved' : 'Save Property'}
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
              {formatPrice(property.price, property.listingType)}
            </div>
            {property.pricePerSqFt && (
              <div className="text-[11px] text-slate-300 font-medium">
                ₹{property.pricePerSqFt.toLocaleString('en-IN')} / sq.ft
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
              <Maximize2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <span className="font-medium truncate">{property.area} {property.areaUnit}</span>
            </div>
            {property.parking && (
              <div className="flex items-center gap-1.5">
                <Car className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span className="font-medium truncate">{property.parking} Reserved</span>
              </div>
            )}
          </div>

          {/* Furnishing & Amenities */}
          <div className="flex items-center gap-1.5 pt-2 overflow-hidden">
            {property.furnishing && (
              <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-semibold">
                {property.furnishing}
              </span>
            )}
            {property.amenities.slice(0, 2).map((amenity, idx) => (
              <span 
                key={idx} 
                className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-medium whitespace-nowrap"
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
            className="text-xs font-semibold text-slate-700 hover:text-blue-600"
          >
            Enquire Now
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(property);
            }}
            className="font-semibold text-blue-600 hover:text-blue-700 text-xs flex items-center gap-1 hover:underline"
          >
            <span>View Space</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </div>
  );
};
