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
  ArrowRight
} from 'lucide-react';
import { MarketplaceProperty } from '../../types/marketplace';

interface PropertyListCardProps {
  property: MarketplaceProperty;
  isSaved: boolean;
  onToggleSave: (property: MarketplaceProperty) => void;
  isCompared: boolean;
  onToggleCompare: (property: MarketplaceProperty) => void;
  onQuickView: (property: MarketplaceProperty) => void;
  onSelect: (property: MarketplaceProperty) => void;
  onContactAgent: (property: MarketplaceProperty) => void;
}

export const PropertyListCard: React.FC<PropertyListCardProps> = ({
  property,
  isSaved,
  onToggleSave,
  isCompared,
  onToggleCompare,
  onQuickView,
  onSelect,
  onContactAgent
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
      className="group bg-white rounded-2xl border border-slate-200/80 hover:border-slate-300 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col md:flex-row overflow-hidden cursor-pointer"
      onClick={() => onSelect(property)}
    >
      {/* Left Image Section */}
      <div className="relative md:w-80 shrink-0 aspect-video md:aspect-auto overflow-hidden bg-slate-900">
        <img
          src={property.images[0]}
          alt={property.title}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />

        <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-slate-950/70 via-transparent to-transparent pointer-events-none" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          {property.featured && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-400 text-slate-950 text-[11px] font-bold shadow-md">
              <Sparkles className="w-3 h-3 fill-slate-950" />
              <span>FEATURED</span>
            </span>
          )}
          {property.verified && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-600 text-white text-[11px] font-semibold shadow-md">
              <ShieldCheck className="w-3 h-3" />
              <span>VERIFIED</span>
            </span>
          )}
        </div>

        {/* Action icons */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(property);
            }}
            title="Quick View"
            className="w-8 h-8 rounded-full bg-slate-900/70 hover:bg-slate-900 backdrop-blur-md text-white flex items-center justify-center transition-all"
          >
            <Eye className="w-4 h-4" />
          </button>
          
          <button
            type="button"
            onClick={handleShare}
            title="Share"
            className="w-8 h-8 rounded-full bg-slate-900/70 hover:bg-slate-900 backdrop-blur-md text-white flex items-center justify-center transition-all"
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
            className={`w-8 h-8 rounded-full backdrop-blur-md flex items-center justify-center transition-all ${
              isSaved
                ? 'bg-rose-600 text-white shadow-lg'
                : 'bg-slate-900/70 hover:bg-slate-900 text-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-white' : ''}`} />
          </button>
        </div>

        {/* Mobile Price Overlay */}
        <div className="md:hidden absolute bottom-3 left-3 text-white">
          <div className="font-serif text-xl font-bold">
            {formatPrice(property.price, property.listingType)}
          </div>
        </div>
      </div>

      {/* Middle Specs Section */}
      <div className="flex-1 p-5 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">
              {property.propertyType}
            </span>
            <span className="text-slate-300">•</span>
            <span className="text-xs text-slate-500 font-medium">
              Posted by {property.postedBy}
            </span>
          </div>

          <h3 className="font-semibold text-slate-900 text-lg group-hover:text-blue-600 transition-colors">
            {property.title}
          </h3>

          <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{property.locality}, {property.city}</span>
          </div>

          {/* Description snippet */}
          <p className="text-xs text-slate-600 mt-2 line-clamp-2">
            {property.description}
          </p>

          {/* Detailed specs grid */}
          <div className="flex flex-wrap items-center gap-4 py-3 mt-3 border-y border-slate-100 text-xs text-slate-700">
            {property.bhk && (
              <div className="flex items-center gap-1.5">
                <Bed className="w-4 h-4 text-blue-600" />
                <span className="font-medium">{property.bhk} Bedrooms</span>
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <Maximize2 className="w-3.5 h-3.5 text-blue-600" />
              <span className="font-medium">{property.area} {property.areaUnit}</span>
            </div>
            {property.bathrooms && (
              <div className="flex items-center gap-1.5">
                <Bath className="w-3.5 h-3.5 text-blue-600" />
                <span className="font-medium">{property.bathrooms} Baths</span>
              </div>
            )}
            {property.furnishing && (
              <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
                {property.furnishing}
              </span>
            )}
          </div>

          {/* Amenities tags */}
          <div className="flex items-center gap-1.5 pt-3 overflow-hidden">
            {property.amenities.slice(0, 5).map((amenity, idx) => (
              <span 
                key={idx} 
                className="inline-block px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200 text-slate-600 text-[11px] font-medium"
              >
                {amenity}
              </span>
            ))}
          </div>
        </div>

        {/* Compare Checkbox */}
        <div className="pt-2 flex items-center justify-between">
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
            <span className="text-xs font-medium">Add to Compare</span>
          </label>
        </div>
      </div>

      {/* Right Column: Pricing & Action CTA (Desktop) */}
      <div className="hidden md:flex flex-col justify-between p-5 bg-slate-50/70 border-l border-slate-200/80 w-64 shrink-0">
        <div>
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold uppercase tracking-wider mb-2">
            {property.status}
          </span>
          <div className="font-serif text-2xl font-bold text-slate-900">
            {formatPrice(property.price, property.listingType)}
          </div>
          {property.pricePerSqFt && (
            <div className="text-xs text-slate-500 font-medium mt-0.5">
              ₹{property.pricePerSqFt.toLocaleString('en-IN')} / sq.ft
            </div>
          )}
        </div>

        <div className="space-y-2 pt-4">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onContactAgent(property);
            }}
            className="w-full py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-colors shadow-sm cursor-pointer"
          >
            Contact Agent
          </button>
          
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(property);
            }}
            className="w-full py-2 px-3 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 font-semibold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer"
          >
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

    </div>
  );
};
