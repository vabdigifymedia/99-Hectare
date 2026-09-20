import React, { useState } from 'react';
import { 
  MapPin, 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  ArrowRight, 
  Building2, 
  Compass, 
  Layers,
  Sparkles,
  Bell
} from 'lucide-react';
import { MarketplaceRoute, MarketplaceProperty } from '../../types/marketplace';

interface RightMapPanelProps {
  route: MarketplaceRoute;
  activeCity?: string;
  onOpenFullMap?: () => void;
  onSelectLocality?: (locality: string) => void;
  onOpenAlertModal?: () => void;
}

export const RightMapPanel: React.FC<RightMapPanelProps> = ({
  route,
  activeCity = 'Gurgaon',
  onOpenFullMap,
  onSelectLocality,
  onOpenAlertModal,
}) => {
  const [mapType, setMapType] = useState<'map' | 'satellite'>('map');
  const [zoomLevel, setZoomLevel] = useState(1);

  // Localities adapted by city/mode
  const isRent = route === 'rent';

  const nearbyLocalities = [
    { name: 'Sector 56', distance: '2.1 km', price: isRent ? '₹ 48,000 / month' : '₹ 1.15 Cr' },
    { name: 'Sushant Lok', distance: '3.4 km', price: isRent ? '₹ 55,000 / month' : '₹ 2.45 Cr' },
    { name: 'DLF Phase 4', distance: '4.2 km', price: isRent ? '₹ 65,000 / month' : '₹ 3.80 Cr' },
    { name: 'Sector 63', distance: '5.1 km', price: isRent ? '₹ 42,000 / month' : '₹ 95 Lakh' },
  ];

  // Promotional card data by route
  const getPromoData = () => {
    switch (route) {
      case 'rent':
        return {
          title: 'Looking for a rental property?',
          subtitle: 'Get personalized recommendations based on your preferences.',
          buttonText: 'Set Rental Alert',
        };
      case 'buy':
        return {
          title: 'Looking for your next property?',
          subtitle: 'Get personalized recommendations based on your preferences.',
          buttonText: 'Explore Properties',
        };
      case 'projects':
        return {
          title: 'Looking for a new project?',
          subtitle: 'Explore premium developments from trusted builders.',
          buttonText: 'Explore Projects',
        };
      case 'commercial':
        return {
          title: 'Looking for the right business space?',
          subtitle: 'Explore commercial properties in high-potential locations.',
          buttonText: 'Explore Commercial',
        };
      case 'land':
        return {
          title: 'Looking for land for your future?',
          subtitle: 'Explore verified land and plot opportunities.',
          buttonText: 'Explore Land',
        };
      default:
        return {
          title: 'Looking for a rental property?',
          subtitle: 'Get personalized recommendations based on your preferences.',
          buttonText: 'Set Rental Alert',
        };
    }
  };

  const promo = getPromoData();

  return (
    <div className="w-full space-y-5">
      
      {/* 1. Map Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        
        {/* Map Header Controls */}
        <div className="relative h-64 sm:h-72 w-full bg-[#e8ecef] overflow-hidden">
          
          {/* Cartographic Vector Background */}
          <div 
            className="absolute inset-0 w-full h-full transition-transform duration-300"
            style={{ transform: `scale(${zoomLevel})` }}
          >
            {/* Map Roads & Contours */}
            <svg className="w-full h-full opacity-60" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="city-grid" width="30" height="30" patternUnits="userSpaceOnUse">
                  <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#cbd5e1" strokeWidth="0.8" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="#f1f5f9" />
              <rect width="100%" height="100%" fill="url(#city-grid)" />
              
              {/* Arterial Roads */}
              <path d="M 0 100 Q 150 80 350 200" fill="none" stroke="#94a3b8" strokeWidth="4" />
              <path d="M 120 0 Q 180 150 220 300" fill="none" stroke="#cbd5e1" strokeWidth="3" />
              <path d="M 50 250 Q 200 180 350 120" fill="none" stroke="#60a5fa" strokeWidth="2.5" opacity="0.6" />
              <path d="M 0 40 L 350 280" fill="none" stroke="#cbd5e1" strokeWidth="2" />
            </svg>

            {/* Live Center Pin (Sector 57, Gurgaon) */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
              <div className="flex items-center gap-1.5 bg-slate-900 text-white px-3 py-1.5 rounded-xl shadow-lg border border-slate-700 font-bold text-xs">
                <Building2 className="w-3.5 h-3.5 text-amber-400" />
                <span>Sector 57</span>
                <span className="text-[10px] text-slate-300 font-normal">Gurgaon</span>
              </div>
              <div className="w-2.5 h-2.5 bg-slate-900 rotate-45 mx-auto -mt-1 shadow-md" />
            </div>

            {/* Surrounding Cluster Pins */}
            <div className="absolute top-[28%] left-[28%] w-3 h-3 rounded-full bg-blue-600 border-2 border-white shadow-md" />
            <div className="absolute top-[68%] left-[24%] w-3 h-3 rounded-full bg-blue-600 border-2 border-white shadow-md" />
            <div className="absolute top-[35%] left-[78%] w-3 h-3 rounded-full bg-blue-600 border-2 border-white shadow-md" />
            <div className="absolute top-[72%] left-[72%] w-3 h-3 rounded-full bg-blue-600 border-2 border-white shadow-md" />
          </div>

          {/* Top Left: Map / Satellite Pill */}
          <div className="absolute top-3 left-3 z-30 flex items-center bg-white/95 backdrop-blur-xs p-0.5 rounded-lg border border-slate-200 shadow-xs">
            <button
              type="button"
              onClick={() => setMapType('map')}
              className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition-colors ${
                mapType === 'map' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Map
            </button>
            <button
              type="button"
              onClick={() => setMapType('satellite')}
              className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition-colors ${
                mapType === 'satellite' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Satellite
            </button>
          </div>

          {/* Top Right: Fullscreen Expand */}
          <button
            type="button"
            onClick={onOpenFullMap}
            className="absolute top-3 right-3 z-30 w-7 h-7 rounded-lg bg-white/95 backdrop-blur-xs border border-slate-200 flex items-center justify-center text-slate-700 hover:text-slate-950 shadow-xs cursor-pointer"
            title="Expand Map"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>

          {/* Bottom Left: View on Map CTA Button */}
          <div className="absolute bottom-3 left-3 z-30">
            <button
              type="button"
              onClick={onOpenFullMap}
              className="px-3 py-1.5 bg-slate-900/95 hover:bg-slate-900 text-white rounded-lg text-xs font-semibold shadow-md flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5 text-amber-400" />
              <span>View on Map</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {/* Bottom Right: Zoom Controls */}
          <div className="absolute bottom-3 right-3 z-30 flex flex-col bg-white/95 backdrop-blur-xs border border-slate-200 rounded-lg shadow-xs overflow-hidden">
            <button
              type="button"
              onClick={() => setZoomLevel(prev => Math.min(prev + 0.2, 1.6))}
              className="w-7 h-7 flex items-center justify-center text-slate-700 hover:bg-slate-100 border-b border-slate-200 text-xs font-bold"
              title="Zoom In"
            >
              +
            </button>
            <button
              type="button"
              onClick={() => setZoomLevel(prev => Math.max(prev - 0.2, 0.8))}
              className="w-7 h-7 flex items-center justify-center text-slate-700 hover:bg-slate-100 text-xs font-bold"
              title="Zoom Out"
            >
              -
            </button>
          </div>

        </div>

      </div>

      {/* 2. Nearby Localities Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h4 className="text-sm font-bold text-slate-900">Nearby Localities</h4>
          <button
            type="button"
            onClick={() => onSelectLocality && onSelectLocality('all')}
            className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-0.5"
          >
            <span>View All</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="space-y-3.5 pt-3.5">
          {nearbyLocalities.map((loc) => (
            <div
              key={loc.name}
              onClick={() => onSelectLocality && onSelectLocality(loc.name)}
              className="flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 group-hover:bg-slate-900 group-hover:text-white transition-colors">
                  <Building2 className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {loc.name}
                  </div>
                  <div className="text-[10px] text-slate-400 font-medium">
                    {loc.distance}
                  </div>
                </div>
              </div>

              <div className="text-xs font-bold text-slate-800 text-right">
                {loc.price}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Promotional Alert Card */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#0c182b] via-[#102038] to-[#1a2f50] p-6 text-white shadow-md border border-slate-800">
        
        {/* Architectural Image Background Texture */}
        <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-25 pointer-events-none overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&auto=format&fit=crop&q=80"
            alt="Modern Tower"
            className="w-full h-full object-cover object-left"
          />
        </div>

        <div className="relative z-10 space-y-2.5 max-w-[240px]">
          <h4 className="font-serif text-lg font-bold leading-snug tracking-tight text-white">
            {promo.title}
          </h4>

          <p className="text-xs text-slate-300 leading-relaxed font-normal">
            {promo.subtitle}
          </p>

          <div className="pt-2">
            <button
              type="button"
              onClick={onOpenAlertModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-slate-950 hover:bg-slate-100 text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-xs"
            >
              <span>{promo.buttonText}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
