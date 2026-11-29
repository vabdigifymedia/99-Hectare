import React, { useState, useEffect } from 'react';
import { X, Plus, Upload, Check, Building2, MapPin, IndianRupee } from 'lucide-react';
import { Property, PropertyMode, PropertyType } from '../types';
import { propertiesService, locationsService, tokenStorage, ApiError } from '../api';
import { mapPropertyResponseToHomeProperty } from '../utils/propertyAdapter';

interface ListPropertyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddProperty: (newProperty: Property) => void;
}

export const ListPropertyModal: React.FC<ListPropertyModalProps> = ({
  isOpen,
  onClose,
  onAddProperty,
}) => {
  const [mode, setMode] = useState<PropertyMode>('Buy');
  const [type, setType] = useState<PropertyType>('Apartment');
  const [title, setTitle] = useState('');
  const [city, setCity] = useState('Gurgaon');
  const [cities, setCities] = useState<{ id: number; name: string }[]>([]);
  const [locality, setLocality] = useState('');
  const [priceNumber, setPriceNumber] = useState('');
  const [priceUnit, setPriceUnit] = useState<'Lakh' | 'Cr'>('Cr');
  const [area, setArea] = useState('1,850 sq.ft');
  const [bhk, setBhk] = useState('3 BHK');
  const [baths, setBaths] = useState('3');
  const [parking, setParking] = useState('1');
  const [status, setStatus] = useState<'Ready to Move' | 'Under Construction' | 'New Launch'>('Ready to Move');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [imageUrl, setImageUrl] = useState(
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'
  );

  useEffect(() => {
    if (isOpen) {
      locationsService.listCities().then((res) => {
        if (res?.data && res.data.length > 0) setCities(res.data);
      }).catch(() => {});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!tokenStorage.getAccess()) {
      setError('Please sign in first to publish a property listing.');
      return;
    }

    const numericPrice = parseFloat(priceNumber) || 1.5;
    const finalPrice = priceUnit === 'Cr' ? numericPrice * 10000000 : numericPrice * 100000;
    const numericArea = parseFloat(area.replace(/[^0-9.]/g, '')) || 1800;
    const bhkNum = parseInt(bhk, 10) || 3;
    const matchedCity = cities.find(
      (c) =>
        c.name.toLowerCase() === city.toLowerCase() ||
        (city.toLowerCase() === 'gurgaon' && c.name.toLowerCase().includes('gurugram')) ||
        (city.toLowerCase() === 'bangalore' && c.name.toLowerCase().includes('bengaluru'))
    );

    const listingTypeApi =
      mode === 'Rent' ? 'RENT' : mode === 'Commercial' ? 'COMMERCIAL' : type === 'Plot' ? 'PLOT' : 'SALE';

    setIsSubmitting(true);
    try {
      const res = await propertiesService.create({
        title: title.trim() || `${bhk} ${type} in ${locality || city}`,
        property_type: type.toLowerCase(),
        listing_type: listingTypeApi,
        price: finalPrice,
        carpet_area: numericArea,
        area_unit: 'SQFT',
        bedrooms: type === 'Plot' ? undefined : bhkNum,
        bathrooms: type === 'Plot' ? undefined : parseInt(baths, 10) || 2,
        parking_spaces: type === 'Plot' ? undefined : parseInt(parking, 10) || 1,
        construction_status: status === 'Under Construction' ? 'under_construction' : 'ready_to_move',
        city_id: matchedCity?.id,
        address: locality ? `${locality}, ${city}` : city,
        landmark: locality || undefined,
        description: description.trim() || undefined,
      });

      if (res?.data) {
        if (imageUrl) {
          await propertiesService.addMedia(res.data.id, {
            media_type: 'IMAGE',
            url: imageUrl,
            is_primary: true,
            sort_order: 0,
          }).catch(() => {});
        }
        onAddProperty(mapPropertyResponseToHomeProperty(res.data));
      }
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to publish listing. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col border border-slate-100">
        
        {/* Header */}
        <div className="p-4 sm:px-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
              <Plus className="w-4 h-4 stroke-[3]" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                List Your Property on 99 Hectares
              </h3>
              <p className="text-[11px] text-slate-500">
                Reach verified buyers and tenants across India with zero listing fee
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs sm:text-sm">
          
          {/* Purpose Mode */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Listing Purpose</label>
            <div className="grid grid-cols-3 gap-2 text-xs font-medium">
              {(['Buy', 'Rent', 'Commercial'] as PropertyMode[]).map((m) => (
                <button
                  type="button"
                  key={m}
                  onClick={() => setMode(m)}
                  className={`py-2 px-3 rounded-lg border text-center transition cursor-pointer ${
                    mode === m 
                      ? 'bg-blue-600 text-white border-blue-600 font-bold' 
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {m === 'Buy' ? 'For Sale' : m === 'Rent' ? 'For Rent' : 'Commercial'}
                </button>
              ))}
            </div>
          </div>

          {/* Property Type */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Property Type</label>
            <div className="grid grid-cols-4 gap-2 text-xs font-medium">
              {(['Apartment', 'Villa', 'Plot', 'Penthouse'] as PropertyType[]).map((t) => (
                <button
                  type="button"
                  key={t}
                  onClick={() => setType(t)}
                  className={`py-2 px-2 rounded-lg border text-center transition cursor-pointer ${
                    type === t 
                      ? 'bg-blue-600 text-white border-blue-600 font-bold' 
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Property Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 3 BHK Luxury Apartment in Central Park"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-blue-600"
            />
          </div>

          {/* Location details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-blue-600 bg-white"
              >
                <option value="Gurgaon">Gurgaon</option>
                <option value="Noida">Noida</option>
                <option value="Delhi">Delhi</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Bangalore">Bangalore</option>
                <option value="Faridabad">Faridabad</option>
                <option value="Pune">Pune</option>
                <option value="Hyderabad">Hyderabad</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Locality / Sector</label>
              <input
                type="text"
                required
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                placeholder="e.g. Sector 57 or Golf Course Road"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          {/* Price */}
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Expected Price</label>
              <input
                type="number"
                step="0.01"
                required
                value={priceNumber}
                onChange={(e) => setPriceNumber(e.target.value)}
                placeholder="e.g. 1.45"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Unit</label>
              <select
                value={priceUnit}
                onChange={(e) => setPriceUnit(e.target.value as 'Lakh' | 'Cr')}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-blue-600 bg-white"
              >
                <option value="Cr">Crore (₹ Cr)</option>
                <option value="Lakh">Lakh (₹ Lakh)</option>
              </select>
            </div>
          </div>

          {/* Configuration & Area */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">BHK Config</label>
              <select
                value={bhk}
                onChange={(e) => setBhk(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-blue-600 bg-white"
              >
                <option value="1 BHK">1 BHK</option>
                <option value="2 BHK">2 BHK</option>
                <option value="3 BHK">3 BHK</option>
                <option value="4 BHK">4 BHK</option>
                <option value="5+ BHK">5+ BHK</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Carpet Area</label>
              <input
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="e.g. 1,850 sq.ft"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-blue-600 bg-white"
              >
                <option value="Ready to Move">Ready to Move</option>
                <option value="Under Construction">Under Construction</option>
                <option value="New Launch">New Launch</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Property Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Highlight key features such as high-floor view, modular kitchen, park-facing balcony, etc."
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-blue-600"
            />
          </div>

          {error && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {error}
            </div>
          )}

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold rounded-xl shadow-md transition cursor-pointer text-xs sm:text-sm"
            >
              {isSubmitting ? 'Publishing Listing...' : 'Publish Property Listing'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
