import React, { useState } from 'react';
import { X, Plus, Upload, Check, Building2, MapPin, IndianRupee } from 'lucide-react';
import { Property, PropertyMode, PropertyType } from '../types';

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
  if (!isOpen) return null;

  const [mode, setMode] = useState<PropertyMode>('Buy');
  const [type, setType] = useState<PropertyType>('Apartment');
  const [title, setTitle] = useState('');
  const [city, setCity] = useState('Gurgaon');
  const [locality, setLocality] = useState('');
  const [priceNumber, setPriceNumber] = useState('');
  const [priceUnit, setPriceUnit] = useState<'Lakh' | 'Cr'>('Cr');
  const [area, setArea] = useState('1,850 sq.ft');
  const [bhk, setBhk] = useState('3 BHK');
  const [baths, setBaths] = useState('3');
  const [parking, setParking] = useState('1');
  const [status, setStatus] = useState<'Ready to Move' | 'Under Construction' | 'New Launch'>('Ready to Move');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState(
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBreAoeV66AUudso5RIyZ4yJOdaomwJPE-l-apuEi5dz8B5PBwNebChPV9hyzgFqo1njFNy9rRpILJ1s1AlW944IwnSeygjCyjZXtiNLoJulj-LVJcknDJclw3zZiWZ7DSaDvB4sdIPolR6hkdjxlyK9pXxu8wmpT5s8Es2CxdviqlIFHYERkpKtN-MWAASNRg_r-T3PKYUieQKxSrT1WrJFe2m0fIEnJHEpLpLMYrQ8UR8Il_SgmUJQg'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const numericPrice = parseFloat(priceNumber) || 1.5;
    const finalPrice = priceUnit === 'Cr' ? numericPrice * 10000000 : numericPrice * 100000;
    const priceInLakhs = priceUnit === 'Cr' ? numericPrice * 100 : numericPrice;
    const displayPrice = `₹ ${numericPrice} ${priceUnit}`;

    const newProperty: Property = {
      id: `prop-user-${Date.now()}`,
      title: title || `${bhk} ${type} in ${locality || city}`,
      mode,
      type,
      location: locality ? `${locality}, ${city}` : city,
      city,
      price: finalPrice,
      numericPriceLakhs: priceInLakhs,
      priceDisplay: displayPrice,
      area: area || '1,800 sq.ft',
      bhk: type === 'Plot' ? undefined : bhk,
      baths: type === 'Plot' ? undefined : parseInt(baths, 10) || 2,
      parking: type === 'Plot' ? undefined : parseInt(parking, 10) || 1,
      status,
      isFeatured: true,
      image: imageUrl,
      galleryImages: [imageUrl],
      description: description || `Newly listed premium property located in the heart of ${city}. Verified legal documentation with high appreciation potential.`,
      amenities: ['Clubhouse', '24/7 Security', 'Power Backup', 'Gymnasium', 'Landscaped Gardens'],
      reraId: 'RERA/REG/2026/VERIFIED'
    };

    onAddProperty(newProperty);
    onClose();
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

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md transition cursor-pointer text-xs sm:text-sm"
            >
              Publish Property Listing (Instant Active)
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
