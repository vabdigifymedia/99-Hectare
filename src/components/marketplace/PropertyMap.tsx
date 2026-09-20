import React, { useState } from 'react';
import { 
  MapPin, 
  ZoomIn, 
  ZoomOut, 
  Compass, 
  Layers, 
  X, 
  Maximize2, 
  Bed, 
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { MarketplaceProperty, MarketplaceProject } from '../../types/marketplace';

interface PropertyMapProps {
  properties: MarketplaceProperty[];
  onSelectProperty: (property: MarketplaceProperty) => void;
  selectedCity?: string;
}

export const PropertyMap: React.FC<PropertyMapProps> = ({
  properties,
  onSelectProperty,
  selectedCity,
}) => {
  const [selectedProperty, setSelectedProperty] = useState<MarketplaceProperty | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [activeAreaSearch, setActiveAreaSearch] = useState(false);

  // Format short price badge
  const getPriceBadge = (price: number, listingType: string) => {
    if (listingType === 'rent') {
      return `₹${(price / 1000).toFixed(0)}k/m`;
    }
    if (price >= 10000000) {
      return `₹${(price / 10000000).toFixed(1)} Cr`;
    }
    return `₹${(price / 100000).toFixed(0)} L`;
  };

  // Generate deterministic coordinates on map canvas for each property
  const getCoordinates = (p: MarketplaceProperty, idx: number) => {
    // If real lat/lng exist, map into percentage, or use deterministic formula
    if (p.coordinates?.lat && p.coordinates?.lng) {
      // Normalize between 15% and 85%
      const x = 20 + ((Math.abs(p.coordinates.lng) * 100) % 65);
      const y = 20 + ((Math.abs(p.coordinates.lat) * 100) % 60);
      return { x, y };
    }
    const x = 15 + ((idx * 29 + 17) % 70);
    const y = 20 + ((idx * 43 + 23) % 60);
    return { x, y };
  };

  return (
    <div className="relative w-full h-[650px] bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl flex">
      
      {/* Map Graphic Canvas / Cartographic Grid */}
      <div 
        className="relative w-full h-full overflow-hidden transition-transform duration-300 select-none cursor-grab active:cursor-grabbing"
        style={{ transform: `scale(${zoomLevel})` }}
      >
        {/* Background Grid & Architectural Contour lines */}
        <svg className="absolute inset-0 w-full h-full opacity-20 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#38bdf8" strokeWidth="0.5" />
            </pattern>
            <pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="#94a3b8" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          {/* Arterial Highway Network */}
          <path d="M -50 150 Q 300 120 600 350 T 1200 450" fill="none" stroke="#f59e0b" strokeWidth="3" opacity="0.6" />
          <path d="M 250 -50 Q 400 300 500 700" fill="none" stroke="#3b82f6" strokeWidth="2.5" opacity="0.5" />
          <path d="M 0 500 Q 500 400 1000 650" fill="none" stroke="#06b6d4" strokeWidth="2" opacity="0.4" />
          {/* Waterway / Green belt */}
          <path d="M 150 700 Q 350 450 700 550 T 1200 300" fill="none" stroke="#10b981" strokeWidth="4" strokeDasharray="6,6" opacity="0.4" />
        </svg>

        {/* Locality Markers on Map */}
        <div className="absolute top-[18%] left-[22%] text-[10px] font-bold tracking-widest text-slate-500 uppercase pointer-events-none">
          Golf Course Road Hub
        </div>
        <div className="absolute top-[55%] left-[60%] text-[10px] font-bold tracking-widest text-slate-500 uppercase pointer-events-none">
          Expressway Tech Corridor
        </div>
        <div className="absolute top-[75%] left-[30%] text-[10px] font-bold tracking-widest text-slate-500 uppercase pointer-events-none">
          Central Cyber City
        </div>

        {/* Property Price Markers */}
        {properties.map((p, idx) => {
          const { x, y } = getCoordinates(p, idx);
          const isSelected = selectedProperty?.id === p.id;
          return (
            <div
              key={p.id}
              style={{ left: `${x}%`, top: `${y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
            >
              <button
                type="button"
                onClick={() => setSelectedProperty(p)}
                className={`group relative flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold transition-all duration-200 shadow-xl cursor-pointer ${
                  isSelected
                    ? 'bg-amber-400 text-slate-950 ring-4 ring-amber-400/40 scale-110 z-30'
                    : 'bg-slate-900/90 text-white border border-slate-700 hover:border-amber-400 hover:bg-slate-800 hover:scale-105'
                }`}
              >
                <MapPin className={`w-3 h-3 ${isSelected ? 'text-slate-950' : 'text-amber-400'}`} />
                <span>{getPriceBadge(p.price, p.listingType)}</span>
                
                {/* Pin pointer tip */}
                <div 
                  className={`absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 ${
                    isSelected ? 'bg-amber-400' : 'bg-slate-900 border-r border-b border-slate-700'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>

      {/* Map Control Tools (Floating Top Right) */}
      <div className="absolute top-4 right-4 flex flex-col gap-2 z-30">
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-1 shadow-xl flex flex-col">
          <button
            type="button"
            onClick={() => setZoomLevel(prev => Math.min(prev + 0.2, 1.8))}
            className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoomLevel(prev => Math.max(prev - 0.2, 0.8))}
            className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setZoomLevel(1)}
          className="p-2.5 bg-slate-900/90 border border-slate-800 rounded-xl text-slate-300 hover:text-white shadow-xl hover:bg-slate-800 transition-colors cursor-pointer"
          title="Reset View"
        >
          <Compass className="w-4 h-4" />
        </button>
      </div>

      {/* Floating "Search This Area" Pill (Top Center) */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30">
        <button
          type="button"
          onClick={() => setActiveAreaSearch(true)}
          className="px-4 py-2 bg-slate-900/90 hover:bg-slate-900 border border-slate-700/90 backdrop-blur-md rounded-full text-xs font-semibold text-white shadow-2xl flex items-center gap-2 transition-all hover:border-amber-400"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Search in This Area ({properties.length} Homes)</span>
        </button>
      </div>

      {/* Selected Property Popup Card (Floating Bottom Left) */}
      {selectedProperty && (
        <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-96 z-40 bg-white rounded-2xl border border-slate-200 shadow-2xl p-4 animate-in fade-in slide-in-from-bottom-3">
          <div className="relative flex gap-3.5">
            {/* Thumbnail */}
            <div className="w-24 h-24 rounded-xl overflow-hidden shrink-0 bg-slate-100">
              <img
                src={selectedProperty.images[0]}
                alt={selectedProperty.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Details */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                  {selectedProperty.propertyType}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedProperty(null)}
                  className="p-1 -mr-1 -mt-1 text-slate-400 hover:text-slate-700 rounded-md"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <h4 className="font-semibold text-slate-900 text-sm truncate mt-0.5">
                {selectedProperty.title}
              </h4>

              <div className="text-xs text-slate-500 truncate">
                {selectedProperty.locality}, {selectedProperty.city}
              </div>

              <div className="font-serif text-base font-bold text-slate-900 mt-1">
                {getPriceBadge(selectedProperty.price, selectedProperty.listingType)}
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-600 mt-1">
                {selectedProperty.bhk && (
                  <span className="flex items-center gap-1 font-medium">
                    <Bed className="w-3 h-3 text-blue-600" />
                    {selectedProperty.bhk} BHK
                  </span>
                )}
                <span className="flex items-center gap-1 font-medium">
                  <Maximize2 className="w-3 h-3 text-blue-600" />
                  {selectedProperty.area} sq.ft
                </span>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
              {selectedProperty.status}
            </span>

            <button
              type="button"
              onClick={() => onSelectProperty(selectedProperty)}
              className="font-semibold text-blue-600 hover:text-blue-800 text-xs flex items-center gap-1"
            >
              <span>View Property Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
