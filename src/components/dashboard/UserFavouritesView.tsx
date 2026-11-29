import React from 'react';
import { usePlatformStore } from '../../hooks/usePlatformStore';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { Heart, MapPin, Bed, Maximize2, Share2, ExternalLink, Trash2 } from 'lucide-react';

import { Property } from '../../types/models';
import { favoritesService, tokenStorage, ApiError } from '../../api';
import { mapPropertyResponseToModel } from '../../utils/propertyAdapter';

interface UserFavouritesViewProps {
  onNavigateRoute: (route: string) => void;
  onExploreProperties?: () => void;
}

export const UserFavouritesView: React.FC<UserFavouritesViewProps> = ({ onNavigateRoute }) => {
  const { store } = usePlatformStore();
  const [apiFavorites, setApiFavorites] = React.useState<Property[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  const fetchFavorites = React.useCallback(() => {
    if (!tokenStorage.getAccess()) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError('');
    favoritesService
      .list()
      .then((res) => {
        if (res && Array.isArray(res.data)) {
          setApiFavorites(res.data.map(mapPropertyResponseToModel));
        }
      })
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : 'Unable to load saved favourites.');
      })
      .finally(() => setIsLoading(false));
  }, []);

  React.useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const favoritedProperties = apiFavorites;

  const handleRemoveFavorite = async (propertyId: number) => {
    try {
      await favoritesService.delete(propertyId);
      store.toggleFavorite(propertyId);
      setApiFavorites((prev) => prev.filter((p) => p.id !== propertyId));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to remove property from favourites.');
    }
  };

  const handleShare = (slug: string, title: string) => {
    if (navigator.share) {
      navigator.share({
        title,
        url: window.location.origin + `/property/${slug}`,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.origin + `/property/${slug}`);
      alert('Property link copied to clipboard!');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
            <span>My Saved Favourites ({favoritedProperties.length})</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Properties you have bookmarked for comparison, pricing updates, and site visit scheduling.
          </p>
        </div>
        <button
          onClick={() => onNavigateRoute('/buy')}
          className="px-4 py-2 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition"
        >
          Explore More Listings
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
          Loading saved properties...
        </div>
      ) : favoritedProperties.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No Saved Properties Yet"
          description="Click the heart icon on any property card across the marketplace to bookmark and monitor it here."
          actionText="Browse Luxury Properties"
          onAction={() => onNavigateRoute('/buy')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favoritedProperties.map((property) => {
            const displayPrice =
              property.price >= 10000000
                ? `₹${(property.price / 10000000).toFixed(2)} Cr`
                : `₹${(property.price / 100000).toFixed(2)} Lakh`;

            return (
              <div
                key={property.id}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  {/* Image with badges */}
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={property.cover_image}
                      alt={property.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      <StatusBadge status={property.status} size="sm" />
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded-full bg-slate-900/80 text-white backdrop-blur-xs">
                        {property.property_type}
                      </span>
                    </div>

                    <button
                      onClick={() => handleRemoveFavorite(property.id)}
                      title="Remove from favourites"
                      className="absolute top-3 right-3 p-2 rounded-full bg-white/90 text-rose-600 hover:bg-rose-50 transition shadow-xs"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Body Content */}
                  <div className="p-5">
                    <div className="flex items-baseline justify-between mb-1.5">
                      <p className="text-lg font-extrabold text-slate-900">{displayPrice}</p>
                      {property.price_per_sqft && (
                        <p className="text-xs text-slate-500 font-medium">₹{property.price_per_sqft.toLocaleString()}/sq.ft</p>
                      )}
                    </div>

                    <h3
                      onClick={() => onNavigateRoute(`/property/${property.slug}`)}
                      className="text-sm font-bold text-slate-900 hover:text-blue-600 transition cursor-pointer line-clamp-1 mb-2"
                    >
                      {property.title}
                    </h3>

                    <p className="text-xs text-slate-500 flex items-center gap-1 mb-4">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{property.locality_name}, {property.city_name}</span>
                    </p>

                    {/* Specs Pills */}
                    <div className="flex items-center gap-4 text-xs text-slate-600 pt-3 border-t border-slate-100">
                      {property.bedrooms !== undefined && (
                        <span className="flex items-center gap-1">
                          <Bed className="w-3.5 h-3.5 text-slate-400" />
                          <span>{property.bedrooms} BHK</span>
                        </span>
                      )}
                      {(property.carpet_area || property.built_up_area) && (
                        <span className="flex items-center gap-1">
                          <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
                          <span>{property.carpet_area || property.built_up_area} {property.area_unit}</span>
                        </span>
                      )}
                      <span className="capitalize">{property.furnishing_status?.replace('-', ' ')}</span>
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => handleShare(property.slug, property.title)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 transition"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </button>

                  <button
                    onClick={() => onNavigateRoute(`/property/${property.slug}`)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 transition"
                  >
                    <span>View Property</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
