import React, { useState } from 'react';
import { usePlatformStore } from '../../hooks/usePlatformStore';
import { EmptyState } from '../common/EmptyState';
import { 
  Bookmark, 
  Bell, 
  BellOff, 
  Search, 
  Trash2, 
  Plus, 
  SlidersHorizontal, 
  MapPin, 
  DollarSign, 
  Bed, 
  X,
  CheckCircle2
} from 'lucide-react';
import { SavedSearch } from '../../types/models';

interface UserSavedSearchesViewProps {
  onNavigateRoute: (route: string) => void;
}

export const UserSavedSearchesView: React.FC<UserSavedSearchesViewProps> = ({ onNavigateRoute }) => {
  const { state, store } = usePlatformStore();
  const currentUserId = state.currentUser?.id || 1;
  const searches = state.savedSearches.filter((s) => s.user_id === currentUserId);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSearch, setEditingSearch] = useState<SavedSearch | null>(null);

  // Form State for Create/Edit Search
  const [searchName, setSearchName] = useState('');
  const [cityName, setCityName] = useState('Gurugram');
  const [localityName, setLocalityName] = useState('Golf Course Road');
  const [propertyType, setPropertyType] = useState('apartment');
  const [listingType, setListingType] = useState('sell');
  const [minPrice, setMinPrice] = useState('20000000');
  const [maxPrice, setMaxPrice] = useState('50000000');
  const [bedrooms, setBedrooms] = useState('3');
  const [furnishing, setFurnishing] = useState('semi-furnished');
  const [notifyAlerts, setNotifyAlerts] = useState(true);

  const handleOpenCreate = () => {
    setEditingSearch(null);
    setSearchName('');
    setCityName('Gurugram');
    setLocalityName('Golf Course Road');
    setPropertyType('apartment');
    setListingType('sell');
    setMinPrice('20000000');
    setMaxPrice('50000000');
    setBedrooms('3');
    setFurnishing('semi-furnished');
    setNotifyAlerts(true);
    setIsModalOpen(true);
  };

  const handleSaveSearch = (e: React.FormEvent) => {
    e.preventDefault();
    store.saveSearch({
      name: searchName || `${bedrooms} BHK in ${localityName}, ${cityName}`,
      city_name: cityName,
      locality_name: localityName,
      property_type: propertyType,
      listing_type: listingType,
      min_price: Number(minPrice) || undefined,
      max_price: Number(maxPrice) || undefined,
      bedrooms: Number(bedrooms) || undefined,
      furnishing_status: furnishing,
      notify_new_listings: notifyAlerts,
    });
    setIsModalOpen(false);
  };

  const handleRunSearch = (search: SavedSearch) => {
    const route = search.listing_type === 'rent' ? '/rent' : '/buy';
    onNavigateRoute(route);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-blue-600" />
            <span>Saved Searches & Real-time Alerts ({searches.length})</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Automated notifications for verified new listings matching your budget, BHK, and locality criteria.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition"
        >
          <Plus className="w-4 h-4" />
          <span>New Saved Search</span>
        </button>
      </div>

      {searches.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No Saved Searches Configured"
          description="Create customized search alerts for specific cities, budgets, and property configurations to receive instant email and in-app alerts."
          actionText="Create First Saved Search"
          onAction={handleOpenCreate}
        />
      ) : (
        <div className="space-y-4">
          {searches.map((search) => {
            const priceFormatted =
              search.min_price && search.max_price
                ? `₹${(search.min_price / 10000000).toFixed(1)} Cr – ₹${(search.max_price / 10000000).toFixed(1)} Cr`
                : search.min_price
                ? `Above ₹${(search.min_price / 10000000).toFixed(1)} Cr`
                : search.max_price
                ? `Under ₹${(search.max_price / 10000000).toFixed(1)} Cr`
                : 'Any Budget';

            return (
              <div
                key={search.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-sm font-bold text-slate-900">{search.name}</h3>
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {search.matching_count} Matching Properties
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{search.locality_name || search.city_name}</span>
                    </span>

                    <span className="flex items-center gap-1 font-semibold text-slate-900">
                      <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                      <span>{priceFormatted}</span>
                    </span>

                    {search.bedrooms && (
                      <span className="flex items-center gap-1">
                        <Bed className="w-3.5 h-3.5 text-slate-400" />
                        <span>{search.bedrooms} BHK</span>
                      </span>
                    )}

                    <span className="capitalize text-slate-500">
                      {search.property_type} · {search.listing_type}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end md:self-center border-t md:border-t-0 pt-3 md:pt-0 w-full md:w-auto justify-between md:justify-end">
                  {/* Alert toggle */}
                  <button
                    onClick={() => store.toggleSearchAlert(search.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                      search.notify_new_listings
                        ? 'bg-blue-50 border-blue-200 text-blue-700'
                        : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    {search.notify_new_listings ? (
                      <>
                        <Bell className="w-3.5 h-3.5 text-blue-600" />
                        <span>Alerts ON</span>
                      </>
                    ) : (
                      <>
                        <BellOff className="w-3.5 h-3.5" />
                        <span>Alerts OFF</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => handleRunSearch(search)}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white shadow-xs transition"
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>Run Search</span>
                  </button>

                  <button
                    onClick={() => store.deleteSavedSearch(search.id)}
                    title="Delete Search"
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE / EDIT SEARCH MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-blue-600" />
                <span>Create Saved Search Alert</span>
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSearch} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Search Label Name</label>
                <input
                  type="text"
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                  placeholder="e.g., 3 BHK under 3.5 Cr on Golf Course Ext"
                  className="w-full text-sm border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    value={cityName}
                    onChange={(e) => setCityName(e.target.value)}
                    className="w-full text-sm border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Locality / Sector</label>
                  <input
                    type="text"
                    value={localityName}
                    onChange={(e) => setLocalityName(e.target.value)}
                    className="w-full text-sm border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Property Type</label>
                  <select
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                    className="w-full text-sm border border-slate-300 rounded-lg p-2.5 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="apartment">Apartment / Flat</option>
                    <option value="villa">Independent Villa</option>
                    <option value="plot">Plot / Land</option>
                    <option value="commercial">Commercial Workspace</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Listing Type</label>
                  <select
                    value={listingType}
                    onChange={(e) => setListingType(e.target.value)}
                    className="w-full text-sm border border-slate-300 rounded-lg p-2.5 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="sell">Buy / Sale</option>
                    <option value="rent">Rent / Lease</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Min Price (₹)</label>
                  <input
                    type="number"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-full text-sm border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Max Price (₹)</label>
                  <input
                    type="number"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full text-sm border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="notifyAlerts"
                  checked={notifyAlerts}
                  onChange={(e) => setNotifyAlerts(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded border-slate-300"
                />
                <label htmlFor="notifyAlerts" className="text-xs text-slate-700 font-medium">
                  Send real-time alerts when new matching listings are published
                </label>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
                >
                  Save Search
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
