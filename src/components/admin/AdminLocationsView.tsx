import React, { useState } from 'react';
import { usePlatformStore } from '../../hooks/usePlatformStore';
import { 
  MapPin, 
  Globe, 
  Building, 
  Plus, 
  Check, 
  Layers, 
  Sparkles,
  Search
} from 'lucide-react';

export const AdminLocationsView: React.FC = () => {
  const { state, store } = usePlatformStore();
  const [activeTab, setActiveTab] = useState<'LOCALITIES' | 'AMENITIES'>('LOCALITIES');

  // New Locality Form
  const [newLocalityName, setNewLocalityName] = useState('');
  const [newLocalityCityId, setNewLocalityCityId] = useState<number>(1);
  const [newLocalityPincode, setNewLocalityPincode] = useState('');

  // New Amenity Form
  const [newAmenityName, setNewAmenityName] = useState('');
  const [newAmenityCategory, setNewAmenityCategory] = useState('LEISURE');

  const handleAddLocality = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLocalityName.trim()) return;

    store.addLocality({
      city_id: newLocalityCityId,
      name: newLocalityName.trim(),
      slug: newLocalityName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      pincode: newLocalityPincode.trim(),
    });

    setNewLocalityName('');
    setNewLocalityPincode('');
    alert('New locality added to geographical database.');
  };

  const handleAddAmenity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAmenityName.trim()) return;

    store.addAmenity({
      name: newAmenityName.trim(),
      icon: 'sparkles',
      category: newAmenityCategory,
    });

    setNewAmenityName('');
    alert('New platform amenity feature catalogued.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-600" />
            <span>Geographical Hierarchy & Amenity Taxonomies</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure cities, micro-markets, sectors, postal codes, and verified property amenities.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('LOCALITIES')}
            className={`px-3 py-1.5 rounded-lg transition ${
              activeTab === 'LOCALITIES' ? 'bg-slate-900 text-white shadow-xs' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            Localities & Sectors ({state.localities.length})
          </button>
          <button
            onClick={() => setActiveTab('AMENITIES')}
            className={`px-3 py-1.5 rounded-lg transition ${
              activeTab === 'AMENITIES' ? 'bg-slate-900 text-white shadow-xs' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            Amenities Catalog ({state.amenities.length})
          </button>
        </div>
      </div>

      {activeTab === 'LOCALITIES' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Create Locality Form */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-blue-600" />
              <span>Add New Micro-Market / Sector</span>
            </h3>

            <form onSubmit={handleAddLocality} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Parent City</label>
                <select
                  value={newLocalityCityId}
                  onChange={(e) => setNewLocalityCityId(Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg p-2 bg-white text-slate-900"
                >
                  {state.cities.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}, {c.state_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Locality Name</label>
                <input
                  type="text"
                  required
                  value={newLocalityName}
                  onChange={(e) => setNewLocalityName(e.target.value)}
                  placeholder="e.g. Golf Course Extension Road"
                  className="w-full border border-slate-300 rounded-lg p-2 text-slate-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Postal PIN Code</label>
                <input
                  type="text"
                  value={newLocalityPincode}
                  onChange={(e) => setNewLocalityPincode(e.target.value)}
                  placeholder="e.g. 122018"
                  className="w-full border border-slate-300 rounded-lg p-2 text-slate-900"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition"
              >
                Save Locality
              </button>
            </form>
          </div>

          {/* Localities Directory List */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">Verified Marketplace Sectors</span>
              <span className="text-[11px] text-slate-400">{state.localities.length} Localities Configured</span>
            </div>

            <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto text-xs">
              {state.localities.map((loc) => {
                const city = state.cities.find((c) => c.id === loc.city_id);
                return (
                  <div key={loc.id} className="p-3.5 flex items-center justify-between hover:bg-slate-50 transition">
                    <div className="flex items-center gap-2.5">
                      <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                        <MapPin className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <span className="font-bold text-slate-900">{loc.name}</span>
                        <span className="text-[10px] text-slate-400 block">
                          {city?.name}, {city?.state_name} · PIN: {loc.pincode || 'N/A'}
                        </span>
                      </div>
                    </div>

                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-600">
                      /{loc.slug}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* AMENITIES TAB */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Add Amenity Form */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-blue-600" />
              <span>Create Amenity Taxonomy</span>
            </h3>

            <form onSubmit={handleAddAmenity} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Amenity Title</label>
                <input
                  type="text"
                  required
                  value={newAmenityName}
                  onChange={(e) => setNewAmenityName(e.target.value)}
                  placeholder="e.g. Private Helipad, Infinity Pool"
                  className="w-full border border-slate-300 rounded-lg p-2 text-slate-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Category</label>
                <select
                  value={newAmenityCategory}
                  onChange={(e) => setNewAmenityCategory(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 bg-white text-slate-900"
                >
                  <option value="LEISURE">Leisure & Wellness</option>
                  <option value="FITNESS">Sports & Fitness</option>
                  <option value="SAFETY">Security & Surveillance</option>
                  <option value="CONVENIENCE">Convenience & Utilities</option>
                  <option value="ECO">Eco & Sustainability</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition"
              >
                Register Amenity
              </button>
            </form>
          </div>

          {/* Amenities Grid */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs">
            <h3 className="text-xs font-bold text-slate-800 mb-4">Standardized Property Feature Badges</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {state.amenities.map((am) => (
                <div
                  key={am.id}
                  className="p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition flex items-center gap-2 text-xs"
                >
                  <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <div className="min-w-0">
                    <span className="font-semibold text-slate-800 block truncate">{am.name}</span>
                    <span className="text-[9px] text-slate-400 block uppercase">{am.category}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
