import React from 'react';
import { 
  Heart, 
  MapPin, 
  Bed, 
  Bath, 
  Maximize2, 
  Car, 
  Share2, 
  Eye, 
  ShieldCheck, 
  Sparkles,
  Check
} from 'lucide-react';
import { MarketplaceProperty } from '../../types/marketplace';

interface PropertyCardProps {
  property: MarketplaceProperty;
  isSaved: boolean;
  onToggleSave: (property: MarketplaceProperty) => void;
  isCompared: boolean;
  onToggleCompare: (property: MarketplaceProperty) => void;
  onQuickView: (property: MarketplaceProperty) => void;
  onSelect: (property: MarketplaceProperty) => void;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  isSaved,
  onToggleSave,
  isCompared,
  onToggleCompare,
  onQuickView,
  onSelect,
}) => {
  const formatPrice = (p: number, type: string) => {
    if (type === 'rent') {
      return `₹${p.toLocaleString('en-IN')} / mo`;
    }
    if (p >= 10000000) {
      const cr = (p / 10000000).toFixed(2);
      return `₹${cr} Cr`;
    }
    const lk = (p / 100000).toFixed(2);
    return `₹${lk} L`;
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (navigator.share) {
      navigator.share({
        title: property.title,
        text: `Check out this property on 99 HECTARES: ${property.title}`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  return (
    <div 
      className="group bg-white rounded-2xl border border-slate-200/80 hover:border-slate-300 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden cursor-pointer"
      onClick={() => onSelect(property)}
    >
      {/* 16:9 Image Container */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
        <img
          src={property.images[0]}
          alt={property.title}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />

        {/* Gradient Overlay for legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/30 pointer-events-none" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          {property.featured && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-400 text-slate-950 text-[11px] font-bold tracking-wide shadow-md">
              <Sparkles className="w-3 h-3 fill-slate-950" />
              <span>FEATURED</span>
            </span>
          )}
          {property.verified && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-600 text-white text-[11px] font-semibold tracking-wide shadow-md">
              <ShieldCheck className="w-3 h-3" />
              <span>VERIFIED</span>
            </span>
          )}
          {property.reraApproved && (
            <span className="inline-flex items-center px-2 py-1 rounded-md bg-blue-600 text-white text-[10px] font-bold tracking-wide shadow-md">
              RERA
            </span>
          )}
        </div>

        {/* Top Right Buttons: Heart, Share, Quick View */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(property);
            }}
            title="Quick View"
            className="w-8 h-8 rounded-full bg-slate-900/70 hover:bg-slate-900 backdrop-blur-md text-white flex items-center justify-center transition-transform active:scale-90"
          >
            <Eye className="w-4 h-4" />
          </button>
          
          <button
            type="button"
            onClick={handleShare}
            title="Share"
            className="w-8 h-8 rounded-full bg-slate-900/70 hover:bg-slate-900 backdrop-blur-md text-white flex items-center justify-center transition-transform active:scale-90"
          >
            <Share2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(property);
            }}
            title={isSaved ? 'Remove from Saved' : 'Save Property'}
            className={`w-8 h-8 rounded-full backdrop-blur-md flex items-center justify-center transition-all active:scale-90 ${
              isSaved
                ? 'bg-rose-600 text-white shadow-lg'
                : 'bg-slate-900/70 hover:bg-slate-900 text-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-white' : ''}`} />
          </button>
        </div>

        {/* Bottom overlay: Price & Price/sq.ft */}
        <div className="absolute bottom-3 left-3 right-3 flex items-baseline justify-between z-10 text-white">
          <div>
            <div className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-white drop-shadow-sm">
              {formatPrice(property.price, property.listingType)}
            </div>
            {property.pricePerSqFt && (
              <div className="text-[11px] text-slate-300 font-medium drop-shadow-sm">
                ₹{property.pricePerSqFt.toLocaleString('en-IN')} / sq.ft
              </div>
            )}
          </div>

          <div className="text-right">
            <span className="inline-block px-2 py-0.5 rounded bg-white/20 backdrop-blur-md text-white text-[11px] font-semibold uppercase tracking-wider">
              {property.status}
            </span>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          {/* Title */}
          <h3 className="font-semibold text-slate-900 text-base line-clamp-1 group-hover:text-blue-600 transition-colors">
            {property.title}
          </h3>

          {/* Location */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{property.locality}, {property.city}</span>
          </div>

          {/* Key Specs Row */}
          <div className="grid grid-cols-3 gap-2 py-3 mt-2 border-y border-slate-100 text-xs text-slate-700">
            {property.bhk && (
              <div className="flex items-center gap-1.5">
                <Bed className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="font-medium truncate">{property.bhk} BHK</span>
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <Maximize2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span className="font-medium truncate">{property.area} {property.areaUnit}</span>
            </div>
            {property.bathrooms && (
              <div className="flex items-center gap-1.5">
                <Bath className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span className="font-medium truncate">{property.bathrooms} Baths</span>
              </div>
            )}
          </div>

          {/* Amenities snippets */}
          <div className="flex items-center gap-1.5 pt-2 overflow-hidden">
            {property.amenities.slice(0, 3).map((amenity, idx) => (
              <span 
                key={idx} 
                className="inline-block px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium whitespace-nowrap"
              >
                {amenity}
              </span>
            ))}
            {property.amenities.length > 3 && (
              <span className="text-[10px] text-slate-400 font-medium">
                +{property.amenities.length - 3}
              </span>
            )}
          </div>
        </div>

        {/* Card Footer: Compare & Details CTA */}
        <div className="pt-2 flex items-center justify-between border-t border-slate-100 text-xs">
          {/* Compare Checkbox */}
          <label 
            className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 cursor-pointer select-none"
            onClick={(e) => e.stopPropagation()}
          >
            <input
              type="checkbox"
              checked={isCompared}
              onChange={() => onToggleCompare(property)}
              className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-[11px] font-medium">Compare</span>
          </label>

          {/* View Details Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(property);
            }}
            className="font-semibold text-blue-600 hover:text-blue-700 text-xs flex items-center gap-1 hover:underline cursor-pointer"
          >
            <span>View Details</span>
            <span>&rarr;</span>
          </button>
        </div>

      </div>
    </div>
  );
};
