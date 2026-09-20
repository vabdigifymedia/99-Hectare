import React from 'react';
import { X, Check, Minus, ShieldCheck, MapPin, Bed, Bath, Maximize2 } from 'lucide-react';
import { MarketplaceProperty } from '../../types/marketplace';

interface CompareModalProps {
  properties: MarketplaceProperty[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onSelectProperty: (property: MarketplaceProperty) => void;
}

export const CompareModal: React.FC<CompareModalProps> = ({
  properties,
  onClose,
  onRemove,
  onSelectProperty,
}) => {
  if (properties.length === 0) return null;

  const formatPrice = (p: number, type: string) => {
    if (type === 'rent') return `₹${p.toLocaleString('en-IN')} / mo`;
    if (p >= 10000000) return `₹${(p / 10000000).toFixed(2)} Cr`;
    return `₹${(p / 100000).toFixed(2)} L`;
  };

  const allAmenities: string[] = Array.from(
    new Set<string>(properties.flatMap(p => p.amenities))
  ).slice(0, 10);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div 
        className="relative w-full max-w-6xl bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div>
            <h3 className="font-serif text-xl font-bold">Property Comparison</h3>
            <p className="text-xs text-slate-400">Comparing {properties.length} selected properties side-by-side</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Comparison Table */}
        <div className="overflow-x-auto p-6 flex-1">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="py-3 px-4 text-xs font-bold text-slate-400 uppercase w-48">Feature</th>
                {properties.map(p => (
                  <th key={p.id} className="py-3 px-4 w-64 align-top">
                    <div className="relative group">
                      <button
                        type="button"
                        onClick={() => onRemove(p.id)}
                        className="absolute top-1 right-1 z-10 w-6 h-6 rounded-full bg-slate-900/80 hover:bg-rose-600 text-white flex items-center justify-center text-xs"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                      <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-100 mb-2">
                        <img src={p.images[0]} alt={p.title} className="w-full h-full object-cover" />
                      </div>
                      <h4 className="font-semibold text-slate-900 text-sm line-clamp-1">{p.title}</h4>
                      <div className="text-xs text-slate-500 truncate">{p.locality}, {p.city}</div>
                      <div className="font-serif text-base font-bold text-blue-600 mt-1">
                        {formatPrice(p.price, p.listingType)}
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              <tr>
                <td className="py-3 px-4 font-bold text-slate-500 bg-slate-50/50">Property Type</td>
                {properties.map(p => (
                  <td key={p.id} className="py-3 px-4 font-semibold text-slate-800">{p.propertyType}</td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-slate-500 bg-slate-50/50">Price / sq.ft</td>
                {properties.map(p => (
                  <td key={p.id} className="py-3 px-4 text-slate-700">
                    {p.pricePerSqFt ? `₹${p.pricePerSqFt.toLocaleString('en-IN')}` : '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-slate-500 bg-slate-50/50">Super Area</td>
                {properties.map(p => (
                  <td key={p.id} className="py-3 px-4 font-semibold text-slate-800">{p.area} {p.areaUnit}</td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-slate-500 bg-slate-50/50">BHK / Bedrooms</td>
                {properties.map(p => (
                  <td key={p.id} className="py-3 px-4 text-slate-800 font-semibold">{p.bhk ? `${p.bhk} BHK` : '—'}</td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-slate-500 bg-slate-50/50">Bathrooms</td>
                {properties.map(p => (
                  <td key={p.id} className="py-3 px-4 text-slate-800">{p.bathrooms ?? '—'}</td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-slate-500 bg-slate-50/50">Possession Status</td>
                {properties.map(p => (
                  <td key={p.id} className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold">
                      {p.status}
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-slate-500 bg-slate-50/50">Furnishing</td>
                {properties.map(p => (
                  <td key={p.id} className="py-3 px-4 text-slate-800">{p.furnishing ?? '—'}</td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-slate-500 bg-slate-50/50">Facing</td>
                {properties.map(p => (
                  <td key={p.id} className="py-3 px-4 text-slate-800">{p.facing ?? '—'}</td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-slate-500 bg-slate-50/50">RERA Approved</td>
                {properties.map(p => (
                  <td key={p.id} className="py-3 px-4">
                    {p.reraApproved ? (
                      <span className="flex items-center gap-1 text-emerald-600 font-bold">
                        <Check className="w-4 h-4" /> Yes
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                ))}
              </tr>
              {/* Amenities comparison rows */}
              {allAmenities.map(amenity => (
                <tr key={amenity}>
                  <td className="py-2.5 px-4 font-medium text-slate-600 bg-slate-50/50">{amenity}</td>
                  {properties.map(p => {
                    const has = p.amenities.some(a => a.toLowerCase().includes(amenity.toLowerCase()));
                    return (
                      <td key={p.id} className="py-2.5 px-4">
                        {has ? (
                          <Check className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Minus className="w-4 h-4 text-slate-300" />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
              {/* Action row */}
              <tr>
                <td className="py-4 px-4 bg-slate-50/50"></td>
                {properties.map(p => (
                  <td key={p.id} className="py-4 px-4">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectProperty(p);
                      }}
                      className="w-full py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-colors shadow-sm"
                    >
                      View Details
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
};
