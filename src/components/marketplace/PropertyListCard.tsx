import React, { useState } from 'react';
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
  Check,
  Navigation
} from 'lucide-react';
import { MarketplaceProperty } from '../../types/marketplace';

interface PropertyListCardProps {
  property: MarketplaceProperty;
  isSaved: boolean;
  onToggleSave: (property: MarketplaceProperty) => void;
  isCompared?: boolean;
  onToggleCompare?: (property: MarketplaceProperty) => void;
  onQuickView?: (property: MarketplaceProperty) => void;
  onSelect: (property: MarketplaceProperty) => void;
  onContactAgent?: (property: MarketplaceProperty) => void;
}

export const PropertyListCard: React.FC<PropertyListCardProps> = ({
  property,
  isSaved,
  onToggleSave,
  onSelect,
}) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Gallery thumbnails with graceful fallback
  const images = property.images && property.images.length > 0
    ? property.images
    : ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=80'];

  // Fill up thumbnails to 4 for rich realistic aesthetic if available
  const sampleThumbnails = [
    images[0],
    images[1] || 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?w=400&auto=format&fit=crop&q=80',
    images[2] || 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=400&auto=format&fit=crop&q=80',
    images[3] || 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=400&auto=format&fit=crop&q=80'
  ];

  // Dynamic posted string
  const postedTime = property.createdAt
    ? `Posted ${Math.max(1, Math.floor((new Date().getTime() - new Date(property.createdAt).getTime()) / (1000 * 60 * 60 * 24)) % 7 + 1)} days ago`
    : 'Posted 2 days ago';

  const formatPrice = () => {
    if (property.listingType === 'rent') {
      return `₹ ${(property.price || 75000).toLocaleString('en-IN')} / month`;
    }
    if (property.price >= 10000000) {
      return `₹ ${(property.price / 10000000).toFixed(2)} Cr`;
    }
    return `₹ ${(property.price / 100000).toFixed(2)} L`;
  };

  const pricePerSqFtText = property.pricePerSqFt
    ? `₹ ${property.pricePerSqFt.replace(/[^0-9]/g, '') || '45'} / sq.ft`
    : property.listingType === 'rent'
    ? '₹ 45 / sq.ft'
    : '₹ 6,800 / sq.ft';

  // Agent data fallback
  const agentName = property.postedBy === 'Owner' ? 'Rajesh Verma (Owner)' : 'Amit Sharma';
  const agentRole = property.postedBy === 'Owner' ? 'Verified Owner' : 'Property Consultant';
  const agentAvatar = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80';

  return (
    <div 
      className="group bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 shadow-xs hover:shadow-md transition-all duration-200 overflow-hidden cursor-pointer flex flex-col md:flex-row p-4 sm:p-5 gap-5"
      onClick={() => onSelect(property)}
    >
      {/* Left Column: Primary Image & Thumbnail Strip (approx 42% width) */}
      <div className="w-full md:w-[42%] shrink-0 flex flex-col gap-2">
        {/* Main Image Box */}
        <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-slate-100">
          <img
            src={sampleThumbnails[activeImageIndex] || sampleThumbnails[0]}
            alt={property.title}
            className="w-full h-full object-cover object-center group-hover:scale-102 transition-transform duration-300 ease-out"
            loading="lazy"
          />

          {/* Top Left Badges */}
          <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 z-10">
            {property.featured ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-500 text-slate-950 text-[10px] font-bold shadow-xs">
                <Sparkles className="w-3 h-3 fill-slate-950" />
                <span>Featured</span>
              </span>
            ) : property.verified ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-sky-600 text-white text-[10px] font-semibold shadow-xs">
                <ShieldCheck className="w-3 h-3" />
                <span>Verified</span>
              </span>
            ) : (
              <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-blue-600 text-white text-[10px] font-semibold shadow-xs">
                <span>New</span>
              </span>
            )}
          </div>

          {/* Top Right Mobile Heart Icon */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(property);
            }}
            className="md:hidden absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-slate-900/60 backdrop-blur-xs flex items-center justify-center text-white z-10"
          >
            <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
          </button>

          {/* Bottom Right Image Counter Badge */}
          <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-slate-950/70 text-white text-[10px] font-medium backdrop-blur-xs">
            {activeImageIndex + 1} / 12
          </div>
        </div>

        {/* Thumbnail Preview Row */}
        <div className="grid grid-cols-4 gap-1.5 pt-0.5">
          {sampleThumbnails.map((thumb, idx) => (
            <div
              key={idx}
              onMouseEnter={(e) => {
                e.stopPropagation();
                setActiveImageIndex(idx);
              }}
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex(idx);
              }}
              className={`aspect-video rounded-md overflow-hidden bg-slate-100 cursor-pointer border transition-all ${
                activeImageIndex === idx ? 'border-slate-900 ring-1 ring-slate-900' : 'border-transparent opacity-80 hover:opacity-100'
              }`}
            >
              <img
                src={thumb}
                alt={`Preview ${idx + 1}`}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Right Column: Title, Specs, Description & Agent Info */}
      <div className="flex-1 min-w-0 flex flex-col justify-between space-y-3">
        
        {/* Top Header Row: Title, Posted time, Heart */}
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-slate-900 text-base sm:text-lg leading-snug group-hover:text-blue-600 transition-colors line-clamp-1">
              {property.title}
            </h3>

            <div className="flex items-center gap-3 shrink-0">
              <span className="text-[11px] text-slate-400 font-medium whitespace-nowrap">
                {postedTime}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSave(property);
                }}
                className="text-slate-400 hover:text-slate-900 transition-colors p-0.5 cursor-pointer hidden md:block"
                title={isSaved ? 'Remove from Saved' : 'Save Property'}
              >
                <Heart className={`w-4 h-4 ${isSaved ? 'text-rose-500 fill-rose-500' : ''}`} />
              </button>
            </div>
          </div>

          {/* Location with Pin & Distance */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium mt-1">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{property.locality || 'Sector 57'}, {property.city || 'Gurgaon'}</span>
            </div>
            {property.distanceDisplay && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200/80">
                <Navigation className="w-2.5 h-2.5 text-emerald-600" />
                <span>{property.distanceDisplay}</span>
              </span>
            )}
          </div>

          {/* Category / Status Badges Row */}
          <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
            <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-semibold">
              {property.propertyType || 'Apartment'}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-medium">
              {property.furnishing || 'Semi Furnished'}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-medium">
              {property.listingType === 'rent' ? 'For Rent' : 'For Sale'}
            </span>
          </div>

          {/* Price Row */}
          <div className="flex items-baseline gap-2.5 mt-3">
            <span className="font-extrabold text-lg sm:text-xl text-slate-900 tracking-tight">
              {formatPrice()}
            </span>
            <span className="text-xs text-slate-400 font-medium">
              {pricePerSqFtText}
            </span>
          </div>

          {/* Specs Row with Icons */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-5 text-xs text-slate-600 font-medium mt-2.5 py-1">
            {property.bhk && (
              <div className="flex items-center gap-1.5">
                <Bed className="w-3.5 h-3.5 text-slate-400" />
                <span>{property.bhk}</span>
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <Bath className="w-3.5 h-3.5 text-slate-400" />
              <span>{property.bathrooms || 3} Bathrooms</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Car className="w-3.5 h-3.5 text-slate-400" />
              <span>{property.parking || 2} Parking</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
              <span>{property.area ? `${property.area.toLocaleString()} sq.ft` : '1,650 sq.ft'}</span>
            </div>
          </div>

          {/* Description Snippet */}
          <p className="text-xs text-slate-500 line-clamp-2 mt-2 leading-relaxed">
            {property.description || 'Spacious 3 BHK apartment with modern interiors, premium amenities and excellent connectivity to major locations.'}
          </p>
        </div>

        {/* Footer: Agent Info & View Details Button */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          {/* Agent Info */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-200 shrink-0">
              <img
                src={agentAvatar}
                alt={agentName}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-900 truncate">{agentName}</span>
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold shrink-0">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                  <span>Verified</span>
                </span>
              </div>
              <p className="text-[10px] text-slate-400 truncate">{agentRole}</p>
            </div>
          </div>

          {/* CTA View Details */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(property);
            }}
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer shadow-2xs"
          >
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </div>
  );
};
