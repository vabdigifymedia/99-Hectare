import React from 'react';
import { Sparkles, MapPin, Navigation, ArrowRight, Heart } from 'lucide-react';
import { Property } from '../../types';
import { useUserLocation } from '../../hooks/useUserLocation';
import { getNearbyProperties } from '../../utils/nearbyProperties';

interface NearbyPropertiesProps {
  properties: Property[];
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onSelectProperty: (property: Property) => void;
  onViewAll?: () => void;
}

export const NearbyProperties: React.FC<NearbyPropertiesProps> = ({
  properties,
  savedIds,
  onToggleSave,
  onSelectProperty,
  onViewAll,
}) => {
  const { userLocation, isLocationLoading } = useUserLocation();

  const nearbyResult = React.useMemo(() => {
    return getNearbyProperties(userLocation, properties, {
      initialRadiusKm: 25,
      minResultsThreshold: 3,
    });
  }, [userLocation, properties]);

  const cityName = userLocation?.locality 
    ? `${userLocation.locality}, ${userLocation.city}` 
    : userLocation?.city || 'Gurgaon';

  const radiusLabel = nearbyResult.radiusUsedKm <= 25 
    ? 'Within 25 km' 
    : nearbyResult.radiusUsedKm <= 50 
    ? 'Within 50 km' 
    : nearbyResult.radiusUsedKm <= 100 
    ? 'Within 100 km' 
    : 'In Your Region';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2 border-b border-slate-200/80">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-600 uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Properties Near You</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse ml-1" />
          </div>
          <h3 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
            Based on your current location
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-amber-500" />
            <span>
              {cityName} • <strong className="text-slate-700">{radiusLabel}</strong> ({nearbyResult.items.length} verified listings)
            </span>
          </p>
        </div>

        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 cursor-pointer self-start sm:self-auto"
          >
            <span>Explore All Near {userLocation?.city || 'You'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {nearbyResult.items.slice(0, 8).map((prop) => {
          const isSaved = savedIds.includes(prop.id);
          return (
            <div
              key={prop.id}
              onClick={() => onSelectProperty(prop)}
              className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs hover:shadow-xl transition-all duration-300 flex flex-col cursor-pointer hover:-translate-y-1"
            >
              {/* Image & Badges */}
              <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                <img
                  src={prop.image}
                  alt={prop.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />

                {/* Distance Badge */}
                {prop.distanceDisplay && (
                  <div className="absolute bottom-2.5 left-2.5 bg-slate-900/90 text-white backdrop-blur-md px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 shadow-sm">
                    <Navigation className="w-3 h-3 text-emerald-400" />
                    <span>{prop.distanceDisplay}</span>
                  </div>
                )}

                {/* Save Heart Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleSave(prop.id);
                  }}
                  className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-slate-700 hover:text-rose-500 hover:bg-white transition-colors shadow-2xs cursor-pointer"
                >
                  <Heart className={`w-4 h-4 ${isSaved ? 'text-rose-500 fill-rose-500' : ''}`} />
                </button>
              </div>

              {/* Info Body */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="text-xs font-semibold text-slate-500 flex items-center gap-1 truncate mb-1">
                    <MapPin className="w-3 h-3 text-amber-500 shrink-0" />
                    <span className="truncate">{prop.location}</span>
                  </div>
                  <h4 className="font-bold text-sm text-slate-900 line-clamp-1 group-hover:text-blue-600 transition-colors">
                    {prop.title}
                  </h4>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <div className="text-sm font-extrabold text-slate-900">
                    {prop.priceDisplay}
                  </div>
                  <span className="text-[11px] font-medium text-slate-500">
                    {prop.area}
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
