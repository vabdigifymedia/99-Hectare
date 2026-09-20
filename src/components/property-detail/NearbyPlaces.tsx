import React, { useState } from 'react';
import { 
  Train, 
  GraduationCap, 
  HeartPulse, 
  ShoppingBag, 
  Plane, 
  MapPin, 
  Navigation,
  Clock
} from 'lucide-react';
import { NearbyPlace } from '../../types/marketplace';

interface NearbyPlacesProps {
  places?: NearbyPlace[];
}

const defaultPlaces: NearbyPlace[] = [
  { name: 'Rapid Metro Station (Sec 55-56)', category: 'Metro', distance: '1.2 km', time: '4 mins drive' },
  { name: 'Huda City Centre Metro', category: 'Metro', distance: '4.8 km', time: '12 mins drive' },
  { name: 'The Heritage School', category: 'School', distance: '1.5 km', time: '5 mins drive' },
  { name: 'DPS International Gurgaon', category: 'School', distance: '2.8 km', time: '8 mins drive' },
  { name: 'Artemis Super Speciality Hospital', category: 'Hospital', distance: '3.1 km', time: '9 mins drive' },
  { name: 'Fortis Memorial Research Institute', category: 'Hospital', distance: '5.2 km', time: '14 mins drive' },
  { name: 'WorldMark & Horizon Plaza', category: 'Mall', distance: '2.3 km', time: '6 mins drive' },
  { name: 'Galleria Market & Cross Point', category: 'Mall', distance: '4.2 km', time: '11 mins drive' },
  { name: 'Indira Gandhi International Airport (T3)', category: 'Airport', distance: '21.5 km', time: '28 mins drive' },
];

const categoryIcons: Record<string, React.ElementType> = {
  Metro: Train,
  School: GraduationCap,
  Hospital: HeartPulse,
  Mall: ShoppingBag,
  Airport: Plane,
  Default: MapPin,
};

export const NearbyPlaces: React.FC<NearbyPlacesProps> = ({ places = defaultPlaces }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', 'Metro', 'School', 'Hospital', 'Mall', 'Airport'];

  const filteredPlaces = selectedCategory === 'All' 
    ? places 
    : places.filter(p => p.category.toLowerCase() === selectedCategory.toLowerCase());

  return (
    <div className="mt-8" data-purpose="nearby-places-directory">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Navigation className="w-4 h-4 text-blue-600" />
            Neighborhood Landmarks & Commute Times
          </h3>
          <p className="text-xs text-slate-500">Key civic infrastructure and transit hubs within immediate reach</p>
        </div>

        {/* Category selector pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Nearby Place cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredPlaces.map((place, idx) => {
          const Icon = categoryIcons[place.category] || categoryIcons.Default;
          return (
            <div
              key={idx}
              className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60 hover:bg-white hover:border-blue-200 hover:shadow-xs transition-all"
            >
              <div className="w-9 h-9 rounded-lg bg-blue-100/70 text-blue-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Icon className="w-4 h-4" />
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-800 line-clamp-1">
                  {place.name}
                </p>
                <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500 font-medium">
                  <span className="font-semibold text-slate-700">{place.distance}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1 text-emerald-700">
                    <Clock className="w-3 h-3" />
                    {place.time}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
