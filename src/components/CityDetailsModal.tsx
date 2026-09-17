import React from 'react';
import { X, MapPin, TrendingUp, Building, ArrowRight, ShieldCheck } from 'lucide-react';
import { CitySpotlight } from '../types';

interface CityDetailsModalProps {
  city: CitySpotlight | null;
  onClose: () => void;
  onExploreProperties: (cityName: string) => void;
}

export const CityDetailsModal: React.FC<CityDetailsModalProps> = ({
  city,
  onClose,
  onExploreProperties,
}) => {
  if (!city) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col border border-slate-100">
        
        {/* Banner */}
        <div className="relative h-48 w-full overflow-hidden bg-slate-950">
          <img
            alt={city.name}
            src={city.image}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>

          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="absolute bottom-4 left-6 text-white">
            <span className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
              {city.state} • India
            </span>
            <h2 className="text-3xl font-serif font-bold text-white">
              {city.name}
            </h2>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs sm:text-sm text-slate-700">
          
          {/* Key Metrics */}
          <div className="grid grid-cols-3 gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-100 text-center">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Available Listings</span>
              <span className="font-bold text-slate-900 text-base">{city.propertiesCount}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Average Capital Price</span>
              <span className="font-bold text-slate-900 text-base">{city.avgPrice}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Annual Appreciation</span>
              <span className="font-bold text-emerald-600 text-base flex items-center justify-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" />
                {city.growthRate}
              </span>
            </div>
          </div>

          {/* Overview */}
          <div>
            <h3 className="font-bold text-slate-900 uppercase tracking-wider text-xs mb-1.5">
              Market Overview
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {city.description}
            </p>
          </div>

          {/* Micro-markets */}
          <div>
            <h3 className="font-bold text-slate-900 uppercase tracking-wider text-xs mb-2">
              High-Growth Micro-Markets &amp; Corridors
            </h3>
            <div className="flex flex-wrap gap-2">
              {city.topLocalities.map((loc) => (
                <span
                  key={loc}
                  className="px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-100 text-blue-700 text-xs font-medium flex items-center gap-1.5"
                >
                  <MapPin className="w-3 h-3 text-blue-500" />
                  {loc}
                </span>
              ))}
            </div>
          </div>

          {/* Popular Types */}
          <div>
            <h3 className="font-bold text-slate-900 uppercase tracking-wider text-xs mb-2">
              Demand by Property Type
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {city.popularTypes.map((type) => (
                <div key={type} className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">{type}</span>
                  <span className="text-blue-600 font-bold">High Demand</span>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Action */}
          <div className="pt-2">
            <button
              onClick={() => {
                onExploreProperties(city.name);
                onClose();
              }}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md transition cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Explore Verified Properties in {city.name}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
