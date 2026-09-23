import React from 'react';
import { 
  Heart, 
  MapPin, 
  Bed, 
  Bath, 
  Maximize2, 
  Car, 
  ShieldCheck, 
  Sparkles, 
  ArrowRight,
  Eye,
  Navigation
} from 'lucide-react';
import { MarketplaceProperty } from '../../types/marketplace';
import { PropertyListCard } from './PropertyListCard';

interface PropertyCardProps {
  property: MarketplaceProperty;
  isSaved: boolean;
  onToggleSave: (property: MarketplaceProperty) => void;
  isCompared?: boolean;
  onToggleCompare?: (property: MarketplaceProperty) => void;
  onQuickView?: (property: MarketplaceProperty) => void;
  onSelect: (property: MarketplaceProperty) => void;
  layout?: 'grid' | 'list';
}

export const PropertyCard: React.FC<PropertyCardProps> = (props) => {
  const {
    property,
    isSaved,
    onToggleSave,
    onQuickView,
    onSelect,
    layout = 'grid'
  } = props;

  if (layout === 'list') {
    return <PropertyListCard {...props} />;
  }

  const thumbnail = property.images && property.images.length > 0
    ? property.images[0]
    : 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=80';

  const formatPrice = () => {
    if (property.listingType === 'rent') {
      return `₹ ${(property.price || 75000).toLocaleString('en-IN')} / mo`;
    }
    if (property.price >= 10000000) {
      return `₹ ${(property.price / 10000000).toFixed(2)} Cr`;
    }
    return `₹ ${(property.price / 100000).toFixed(2)} L`;
  };

  const pricePerSqFt = property.pricePerSqFt
    ? `₹ ${property.pricePerSqFt.replace(/[^0-9]/g, '') || '6,800'} / sq.ft`
    : property.listingType === 'rent'
    ? '₹ 45 / sq.ft'
    : '₹ 6,800 / sq.ft';

  const listingBadge = property.listingType === 'rent' 
    ? 'For Rent' 
    : property.listingType === 'commercial' 
    ? 'Commercial' 
    : property.listingType === 'land' 
    ? 'Plot / Land' 
    : 'For Sale';

  return (
    <div 
      className="group bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 hover:shadow-lg transition-all duration-200 flex flex-col h-full cursor-pointer overflow-hidden"
      onClick={() => onSelect(property)}
      data-purpose="property-grid-card"
    >
      {/* Top Image Box */}
      <div className="relative aspect-[16/11] w-full bg-slate-100 overflow-hidden flex-shrink-0">
        <img
          src={thumbnail}
          alt={property.title}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300 ease-out"
          loading="lazy"
        />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap items-center gap-1.5 z-10">
          {property.featured ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 text-[10px] font-bold shadow-xs">
              <Sparkles className="w-2.5 h-2.5 fill-slate-950" />
              <span>Featured</span>
            </span>
          ) : property.verified ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-600 text-white text-[10px] font-semibold shadow-xs">
              <ShieldCheck className="w-2.5 h-2.5" />
              <span>Verified</span>
            </span>
          ) : null}

          <span className="px-2 py-0.5 rounded-md bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-medium">
            {listingBadge}
          </span>
        </div>

        {/* Top Right Save & QuickView Button */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 z-10">
          {onQuickView && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onQuickView(property);
              }}
              className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs text-slate-700 hover:text-slate-950 hover:bg-white flex items-center justify-center shadow-xs transition-colors"
              title="Quick View"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(property);
            }}
            className={`w-8 h-8 rounded-full flex items-center justify-center shadow-xs transition-colors ${
              isSaved
                ? 'bg-rose-500 text-white'
                : 'bg-white/90 backdrop-blur-xs text-slate-700 hover:text-rose-600 hover:bg-white'
            }`}
            title={isSaved ? 'Remove from Saved' : 'Save Property'}
          >
            <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-white' : ''}`} />
          </button>
        </div>

        {/* Bottom image gradient chip showing Furnishing/Type and Distance */}
        <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[11px] text-white font-medium drop-shadow-md pointer-events-none">
          <div className="flex items-center gap-1.5">
            <span className="bg-black/60 backdrop-blur-xs px-2 py-0.5 rounded text-[10px]">
              {property.furnishing || property.propertyType}
            </span>
            {property.distanceDisplay && (
              <span className="bg-slate-900/90 text-emerald-400 backdrop-blur-xs px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1">
                <Navigation className="w-2.5 h-2.5" />
                <span>{property.distanceDisplay}</span>
              </span>
            )}
          </div>
          {property.bhk && (
            <span className="bg-black/60 backdrop-blur-xs px-2 py-0.5 rounded text-[10px]">
              {property.bhk}
            </span>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        {/* Price & Location Header */}
        <div className="space-y-1">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-lg font-bold text-slate-950 tracking-tight">
              {formatPrice()}
            </span>
            <span className="text-[11px] text-slate-500 font-medium truncate">
              {pricePerSqFt}
            </span>
          </div>

          <h3 className="text-sm font-semibold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
            {property.title}
          </h3>

          <div className="flex items-center gap-1 text-xs text-slate-500">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{property.locality}, {property.city}</span>
          </div>
        </div>

        {/* Key Specs Grid */}
        <div className="grid grid-cols-3 gap-2 py-2 border-y border-slate-100 text-slate-700 text-xs">
          <div className="flex items-center gap-1.5" title="Bedrooms">
            <Bed className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate font-medium">{property.bedrooms || 3} BHK</span>
          </div>
          <div className="flex items-center gap-1.5" title="Bathrooms">
            <Bath className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate font-medium">{property.bathrooms || 2} Bath</span>
          </div>
          <div className="flex items-center gap-1.5" title="Built-up Area">
            <Maximize2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate font-medium">{property.area || 1850} sqft</span>
          </div>
        </div>

        {/* Short Description */}
        {property.description && (
          <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
            {property.description}
          </p>
        )}

        {/* Footer CTA & Agent Tag */}
        <div className="pt-2 flex items-center justify-between border-t border-slate-100 gap-2">
          <span className="text-[11px] font-medium text-slate-500 truncate">
            {property.postedBy === 'Owner' ? 'Owner Listing' : 'Verified Agent'}
          </span>

          <div className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 group-hover:translate-x-0.5 transition-transform">
            <span>View</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>
    </div>
  );
};

