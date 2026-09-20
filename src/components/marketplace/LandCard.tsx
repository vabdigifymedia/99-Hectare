import React, { useState } from 'react';
import { 
  Landmark, 
  MapPin, 
  Maximize2, 
  Compass, 
  ShieldCheck, 
  Sparkles, 
  ArrowRight,
  Heart,
  Fence
} from 'lucide-react';
import { MarketplaceProperty } from '../../types/marketplace';

interface LandCardProps {
  property: MarketplaceProperty;
  isSaved: boolean;
  onToggleSave: (property: MarketplaceProperty) => void;
  onSelect: (property: MarketplaceProperty) => void;
  onContactAgent?: (property: MarketplaceProperty) => void;
}

export const LandCard: React.FC<LandCardProps> = ({
  property,
  isSaved,
  onToggleSave,
  onSelect,
}) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const images = property.images && property.images.length > 0 
    ? property.images 
    : ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&auto=format&fit=crop&q=80'];

  const sampleThumbnails = [
    images[0],
    images[1] || 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=400&auto=format&fit=crop&q=80',
    images[2] || 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400&auto=format&fit=crop&q=80',
    images[3] || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400&auto=format&fit=crop&q=80',
  ];

  const formatPrice = (p: number) => {
    if (p >= 10000000) {
      return `₹ ${(p / 10000000).toFixed(2)} Cr`;
    }
    return `₹ ${(p / 100000).toFixed(2)} L`;
  };

  return (
    <div 
      className="group bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 shadow-xs hover:shadow-md transition-all duration-200 overflow-hidden cursor-pointer flex flex-col md:flex-row p-4 sm:p-5 gap-5"
      onClick={() => onSelect(property)}
    >
      {/* Left Column: Image & Thumbnails */}
      <div className="w-full md:w-[42%] shrink-0 flex flex-col gap-2">
        <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-slate-100">
          <img
            src={sampleThumbnails[activeImageIndex] || sampleThumbnails[0]}
            alt={property.title}
            className="w-full h-full object-cover object-center group-hover:scale-102 transition-transform duration-300 ease-out"
            loading="lazy"
          />

          <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 z-10">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-800 text-white text-[10px] font-bold shadow-xs">
              <Landmark className="w-3 h-3" />
              <span>{property.propertyType}</span>
            </span>
            {property.verified && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-600 text-white text-[10px] font-semibold shadow-xs">
                <ShieldCheck className="w-3 h-3" />
                <span>Verified Title</span>
              </span>
            )}
          </div>

          <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-slate-950/70 text-white text-[10px] font-medium backdrop-blur-xs">
            {activeImageIndex + 1} / 6
          </div>
        </div>

        {/* Thumbnails */}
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

      {/* Right Column: Land Info */}
      <div className="flex-1 min-w-0 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-slate-900 text-base sm:text-lg leading-snug group-hover:text-blue-600 transition-colors line-clamp-1">
              {property.title}
            </h3>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleSave(property);
              }}
              className="text-slate-400 hover:text-slate-900 transition-colors p-0.5 cursor-pointer"
              title={isSaved ? 'Remove from Saved' : 'Save Plot'}
            >
              <Heart className={`w-4 h-4 ${isSaved ? 'text-rose-500 fill-rose-500' : ''}`} />
            </button>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium mt-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{property.locality}, {property.city}</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-semibold">
              {property.propertyType}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-medium">
              Freehold Ownership
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-medium">
              Gated Boundary
            </span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-2.5 mt-3">
            <span className="font-extrabold text-lg sm:text-xl text-slate-900 tracking-tight">
              {formatPrice(property.price)}
            </span>
            {property.pricePerSqFt && (
              <span className="text-xs text-slate-400 font-medium">
                ₹ {property.pricePerSqFt.replace(/[^0-9]/g, '') || '4,500'} / {property.areaUnit}
              </span>
            )}
          </div>

          {/* Specs */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 font-medium mt-2 py-1">
            <div className="flex items-center gap-1.5">
              <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
              <span>{property.area.toLocaleString()} {property.areaUnit}</span>
            </div>
            {property.facing && (
              <div className="flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-slate-400" />
                <span>{property.facing} Facing</span>
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <Fence className="w-3.5 h-3.5 text-slate-400" />
              <span>Boundary Wall Ready</span>
            </div>
          </div>

          <p className="text-xs text-slate-500 line-clamp-2 mt-2 leading-relaxed">
            {property.description}
          </p>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <div className="text-xs text-slate-500 font-medium">
            <span>Posted by <strong className="text-slate-800">{property.postedBy}</strong></span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(property);
            }}
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer shadow-2xs"
          >
            <span>View Plot</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </div>
  );
};
