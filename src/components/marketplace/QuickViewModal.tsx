import React, { useState } from 'react';
import { 
  X, 
  MapPin, 
  Bed, 
  Bath, 
  Maximize2, 
  Car, 
  Compass, 
  ShieldCheck, 
  Sparkles, 
  Heart, 
  Share2, 
  Phone, 
  Calendar,
  ArrowRight,
  Check
} from 'lucide-react';
import { MarketplaceProperty } from '../../types/marketplace';

interface QuickViewModalProps {
  property: MarketplaceProperty | null;
  onClose: () => void;
  isSaved: boolean;
  onToggleSave: (property: MarketplaceProperty) => void;
  onOpenFullDetail: (property: MarketplaceProperty) => void;
  onOpenContactModal: (property: MarketplaceProperty) => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  property,
  onClose,
  isSaved,
  onToggleSave,
  onOpenFullDetail,
  onOpenContactModal,
}) => {
  if (!property) return null;

  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const formatPrice = (p: number, type: string) => {
    if (type === 'rent') {
      return `₹${p.toLocaleString('en-IN')} / month`;
    }
    if (p >= 10000000) {
      return `₹${(p / 10000000).toFixed(2)} Crore`;
    }
    return `₹${(p / 100000).toFixed(2)} Lakh`;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-in fade-in">
      <div 
        className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-slate-900/70 hover:bg-slate-900 text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left: Image Gallery (aspect 16:9 on mobile, flex-1 on desktop) */}
        <div className="md:w-1/2 bg-slate-950 flex flex-col justify-between relative overflow-hidden">
          <div className="relative aspect-video md:aspect-auto md:h-full w-full">
            <img
              src={property.images[activeImageIndex] || property.images[0]}
              alt={property.title}
              className="w-full h-full object-cover"
            />
            
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent pointer-events-none" />

            {/* Badges */}
            <div className="absolute top-4 left-4 flex flex-wrap gap-1.5 z-10">
              {property.featured && (
                <span className="px-2.5 py-1 rounded-md bg-amber-400 text-slate-950 text-[11px] font-bold">
                  FEATURED
                </span>
              )}
              {property.verified && (
                <span className="px-2.5 py-1 rounded-md bg-emerald-600 text-white text-[11px] font-bold">
                  VERIFIED
                </span>
              )}
            </div>

            {/* Thumbnails row at bottom of image */}
            {property.images.length > 1 && (
              <div className="absolute bottom-4 left-4 right-4 flex items-center gap-2 overflow-x-auto no-scrollbar z-10">
                {property.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`w-14 h-14 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                      activeImageIndex === idx ? 'border-amber-400 scale-105' : 'border-white/50 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Content & Action */}
        <div className="md:w-1/2 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto max-h-[85vh] md:max-h-none space-y-6">
          <div className="space-y-4">
            
            {/* Top Meta */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                {property.propertyType} • {property.status}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleSave(property)}
                  className={`p-2 rounded-full border transition-all cursor-pointer ${
                    isSaved ? 'bg-rose-50 border-rose-200 text-rose-600' : 'border-slate-200 text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-600' : ''}`} />
                </button>
              </div>
            </div>

            {/* Price */}
            <div>
              <div className="font-serif text-3xl font-bold text-slate-900">
                {formatPrice(property.price, property.listingType)}
              </div>
              {property.pricePerSqFt && (
                <div className="text-xs text-slate-500 font-medium mt-0.5">
                  ₹{property.pricePerSqFt.toLocaleString('en-IN')} / {property.areaUnit}
                </div>
              )}
            </div>

            {/* Title & Location */}
            <div>
              <h2 className="font-serif text-xl font-bold text-slate-900">
                {property.title}
              </h2>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{property.locality}, {property.city}</span>
              </div>
            </div>

            {/* Specs Grid */}
            <div className="grid grid-cols-3 gap-2.5 p-3.5 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
              {property.bhk && (
                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">Bedrooms</span>
                  <div className="flex items-center gap-1 font-bold text-slate-900 mt-0.5">
                    <Bed className="w-3.5 h-3.5 text-blue-600" />
                    <span>{property.bhk} BHK</span>
                  </div>
                </div>
              )}
              <div>
                <span className="text-[10px] text-slate-400 block font-medium">Super Area</span>
                <div className="flex items-center gap-1 font-bold text-slate-900 mt-0.5">
                  <Maximize2 className="w-3.5 h-3.5 text-blue-600" />
                  <span>{property.area} {property.areaUnit}</span>
                </div>
              </div>
              {property.bathrooms && (
                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">Bathrooms</span>
                  <div className="flex items-center gap-1 font-bold text-slate-900 mt-0.5">
                    <Bath className="w-3.5 h-3.5 text-blue-600" />
                    <span>{property.bathrooms} Baths</span>
                  </div>
                </div>
              )}
              {property.furnishing && (
                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">Furnishing</span>
                  <span className="font-bold text-slate-900 mt-0.5 block">{property.furnishing}</span>
                </div>
              )}
              {property.facing && (
                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">Facing</span>
                  <span className="font-bold text-slate-900 mt-0.5 block">{property.facing}</span>
                </div>
              )}
              {property.parking && (
                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">Parking</span>
                  <span className="font-bold text-slate-900 mt-0.5 block">{property.parking} Reserved</span>
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1">
                Overview
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                {property.description}
              </p>
            </div>

            {/* Amenities Chips */}
            <div>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1.5">
                Key Amenities
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {property.amenities.slice(0, 6).map((amenity, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-medium"
                  >
                    <Check className="w-3 h-3 text-emerald-600" />
                    <span>{amenity}</span>
                  </span>
                ))}
              </div>
            </div>

          </div>

          {/* Action CTAs */}
          <div className="space-y-2 pt-4 border-t border-slate-100">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenContactModal(property);
                }}
                className="py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 transition-all cursor-pointer"
              >
                <Phone className="w-4 h-4" />
                <span>Contact Agent</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenContactModal(property);
                }}
                className="py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
              >
                <Calendar className="w-4 h-4" />
                <span>Schedule Visit</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFullDetail(property);
              }}
              className="w-full py-2.5 text-center text-xs font-bold text-slate-700 hover:text-blue-600 flex items-center justify-center gap-1 transition-colors cursor-pointer"
            >
              <span>Explore Complete Specification & Floor Plan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
