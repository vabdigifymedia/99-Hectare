import React, { useMemo } from 'react';
import { 
  Heart, 
  MapPin, 
  Square, 
  Bed, 
  Bath, 
  Car, 
  Layers, 
  FileText, 
  ShieldAlert, 
  ShieldCheck, 
  ArrowRight,
  Sparkles,
  SlidersHorizontal,
  X,
  Navigation
} from 'lucide-react';
import { Property, FilterState } from '../types';
import { useUserLocation } from '../hooks/useUserLocation';
import { getNearbyProperties } from '../utils/nearbyProperties';

interface FeaturedPropertiesProps {
  properties: Property[];
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onSelectProperty: (property: Property) => void;
  filterState: FilterState;
  onResetFilters: () => void;
  onViewAllClick: () => void;
  isLoading?: boolean;
}

export const FeaturedProperties: React.FC<FeaturedPropertiesProps> = ({
  properties,
  savedIds,
  onToggleSave,
  onSelectProperty,
  filterState,
  onResetFilters,
  onViewAllClick,
  isLoading = false,
}) => {
  const { userLocation } = useUserLocation();

  const isFiltered = Boolean(
    filterState.query || 
    (filterState.propertyType && filterState.propertyType !== 'All Types') || 
    (filterState.budget && filterState.budget !== 'Any Budget') || 
    (filterState.bhk && filterState.bhk !== 'Any BHK')
  );

  // Compute nearby sorted properties
  const displayProperties = useMemo(() => {
    if (isFiltered) {
      // If user has applied explicit filters, enrich with distance but respect filter result
      return getNearbyProperties(userLocation, properties, { minResultsThreshold: 1 }).items;
    }
    return getNearbyProperties(userLocation, properties, { initialRadiusKm: 25 }).items;
  }, [userLocation, properties, isFiltered]);

  const cityName = userLocation?.locality 
    ? `${userLocation.locality}, ${userLocation.city}` 
    : userLocation?.city || 'Gurgaon';

  return (
    <section id="featured-properties-section" className="py-14 bg-[#f1f5f9]/70 transition-colors" data-purpose="featured-properties">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-2 gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>{userLocation?.source === 'browser' ? 'Properties Near You' : 'Featured Properties'}</span>
              {userLocation?.source === 'browser' && (
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse ml-0.5" />
              )}
            </p>
            <div className="flex items-center space-x-3">
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
                {userLocation ? `Homes Around ${cityName}` : 'Handpicked for You'}
              </h2>
              <span className="w-10 h-[2px] bg-amber-400 hidden sm:inline-block"></span>
            </div>
            
            {userLocation && (
              <p className="text-xs text-slate-500 mt-1 flex items-center gap-1 font-medium">
                <Navigation className="w-3.5 h-3.5 text-emerald-600" />
                <span>Based on your temporary location • nearest properties shown first</span>
              </p>
            )}

            {isFiltered && (
              <div className="flex items-center gap-2 mt-2 text-xs text-slate-600">
                <span>Showing filtered results ({displayProperties.length} found)</span>
                <button
                  onClick={onResetFilters}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-200 hover:bg-slate-300 text-slate-700 text-[11px] font-medium transition cursor-pointer"
                >
                  <X className="w-3 h-3" />
                  Clear Filters
                </button>
              </div>
            )}
          </div>

          <button 
            onClick={onViewAllClick}
            className="inline-flex items-center text-xs font-semibold text-blue-600 hover:text-blue-700 group transition cursor-pointer self-start sm:self-auto"
          >
            <span>View All Properties ({displayProperties.length})</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1.5 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        {/* Loading state */}
        {isLoading && properties.length === 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-white rounded-xl overflow-hidden border border-slate-200/80 h-80 animate-pulse" />
            ))}
          </div>
        )}

        {/* Empty state if filter has no properties */}
        {!isLoading && properties.length === 0 && (
          <div className="bg-white rounded-2xl p-10 text-center border border-slate-200">
            <ShieldAlert className="w-12 h-12 text-slate-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-800">No properties matched your criteria</h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto mt-1 mb-5">
              Try adjusting your search query, budget range, or property type to explore available verified homes.
            </p>
            <button
              onClick={onResetFilters}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-full shadow transition"
            >
              Reset All Filters
            </button>
          </div>
        )}

        {/* Property Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {displayProperties.map((prop) => {
            const isSaved = savedIds.includes(prop.id);
            const isPlot = prop.type === 'Plot';

            return (
              <div
                key={prop.id}
                onClick={() => onSelectProperty(prop)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectProperty(prop);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`View details for ${prop.title}`}
                className="bg-white rounded-xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-between group cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                <div>
                  {/* Photo with Badges */}
                  <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                    <img
                      alt={prop.title}
                      src={prop.image}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    
                    {/* Featured Shield Badge */}
                    <div className="absolute top-3 left-3 bg-blue-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-sm">
                      <ShieldCheck className="w-3 h-3" />
                      <span>Featured</span>
                    </div>

                    {/* Calculated Real Distance Badge */}
                    {prop.distanceDisplay && (
                      <div className="absolute bottom-2.5 left-2.5 bg-slate-900/90 text-white backdrop-blur-md px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 shadow-sm">
                        <Navigation className="w-2.5 h-2.5 text-emerald-400" />
                        <span>{prop.distanceDisplay}</span>
                      </div>
                    )}

                    {/* Wishlist Heart Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleSave(prop.id);
                      }}
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/85 hover:bg-white text-slate-700 flex items-center justify-center text-xs transition shadow-sm cursor-pointer active:scale-90"
                      title={isSaved ? 'Remove from Saved' : 'Save Property'}
                    >
                      <Heart className={`w-4 h-4 ${isSaved ? 'fill-red-500 text-red-500' : 'text-slate-700'}`} />
                    </button>
                  </div>

                  {/* Body Content */}
                  <div className="p-4">
                    <h3 className="font-bold text-slate-900 text-base leading-snug group-hover:text-blue-600 transition">
                      {prop.title}
                    </h3>

                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                      <MapPin className="text-slate-400 w-3.5 h-3.5 flex-shrink-0" />
                      <span className="truncate">{prop.location}</span>
                    </p>

                    <div className="mt-3 text-lg font-bold text-slate-900">
                      {prop.priceDisplay}
                    </div>

                    {/* Property Specs Grid */}
                    <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 gap-y-1.5 text-[11px] text-slate-600">
                      {isPlot ? (
                        <>
                          <span className="flex items-center gap-1.5">
                            <Square className="w-3.5 h-3.5 text-slate-400" />
                            {prop.area}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Layers className="w-3.5 h-3.5 text-slate-400" />
                            Plot
                          </span>
                          <span className="flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5 text-slate-400" />
                            Freehold
                          </span>
                          <span className="flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                            Gated
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="flex items-center gap-1.5">
                            <Square className="w-3.5 h-3.5 text-slate-400" />
                            {prop.area}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Bed className="w-3.5 h-3.5 text-slate-400" />
                            {prop.bhk}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Bath className="w-3.5 h-3.5 text-slate-400" />
                            {prop.baths} Bath
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Car className="w-3.5 h-3.5 text-slate-400" />
                            {prop.parking} Parking
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Card Footer Status Badges & Link */}
                <div className="px-4 pb-4 pt-1 flex items-center justify-between border-t border-slate-50">
                  <div className="flex items-center gap-1.5">
                    <span 
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                        prop.status === 'Ready to Move'
                          ? 'bg-emerald-50 text-emerald-700'
                          : prop.status === 'Under Construction'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-blue-50 text-blue-700'
                      }`}
                    >
                      {prop.status}
                    </span>
                    <span className="bg-slate-100 text-slate-700 text-[10px] font-semibold px-2 py-0.5 rounded">
                      {prop.type}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectProperty(prop);
                    }}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 transition cursor-pointer"
                  >
                    <span>View Details</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
