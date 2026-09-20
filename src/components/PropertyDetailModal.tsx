import React, { useState } from 'react';
import { 
  X, 
  MapPin, 
  Heart, 
  Share2, 
  CheckCircle2, 
  ShieldCheck, 
  Calculator, 
  Calendar, 
  Phone, 
  Mail, 
  Clock, 
  Compass, 
  Check, 
  Sparkles,
  Bed,
  Bath,
  Car,
  Square,
  Building,
  ArrowRight
} from 'lucide-react';
import { Property } from '../types';

interface PropertyDetailModalProps {
  property: Property | null;
  onClose: () => void;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onOpenFullPage?: (property: Property) => void;
}

export const PropertyDetailModal: React.FC<PropertyDetailModalProps> = ({
  property,
  onClose,
  isSaved,
  onToggleSave,
  onOpenFullPage,
}) => {
  if (!property) return null;

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [inquirySent, setInquirySent] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    visitDate: '',
    message: "I am interested in this property and would like to schedule a site visit."
  });

  // Calculate quick EMI
  const rawPrice = property.price || ((property.numericPriceLakhs || 100) * 100000);
  const loanAmount = Math.round(rawPrice * 0.8);
  const tenureYears = 20;
  const annualRate = 0.085;
  const monthlyRate = annualRate / 12;
  const totalMonths = tenureYears * 12;
  const calculatedEmi = Math.round(
    (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) / 
    (Math.pow(1 + monthlyRate, totalMonths) - 1)
  );

  const handleSendInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    setInquirySent(true);
  };

  const images = property.galleryImages && property.galleryImages.length > 0 
    ? property.galleryImages 
    : [property.image];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col border border-slate-100">
        
        {/* Header Bar */}
        <div className="p-4 sm:px-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center space-x-2">
            <span className="bg-blue-600 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              {property.status}
            </span>
            <span className="text-xs text-slate-500 font-medium">
              ID: 99H-{property.id.toUpperCase()}
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => onToggleSave(property.id)}
              className="p-2 rounded-full hover:bg-slate-200 text-slate-600 transition"
              title={isSaved ? 'Remove from saved' : 'Save property'}
            >
              <Heart className={`w-5 h-5 ${isSaved ? 'fill-red-500 text-red-500' : ''}`} />
            </button>
            <button
              onClick={() => {
                if (navigator.clipboard) {
                  navigator.clipboard.writeText(window.location.href);
                  alert('Property link copied to clipboard!');
                }
              }}
              className="p-2 rounded-full hover:bg-slate-200 text-slate-600 transition"
              title="Share property"
            >
              <Share2 className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-slate-200 text-slate-700 transition"
              title="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-6">
          
          {/* Main Gallery */}
          <div>
            <div className="h-64 sm:h-96 rounded-xl overflow-hidden bg-slate-900 relative">
              <img
                alt={property.title}
                src={images[activeImageIndex]}
                className="w-full h-full object-cover transition-all duration-300"
              />
              <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-white text-xs font-medium">
                Photo {activeImageIndex + 1} of {images.length}
              </div>
            </div>

            {images.length > 1 && (
              <div className="flex gap-2 mt-2 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={img}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative w-20 h-14 rounded-lg overflow-hidden flex-shrink-0 border-2 transition ${
                      activeImageIndex === idx ? 'border-blue-600' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img alt="Thumbnail" src={img} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Property Info & Price Overview */}
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-2xl font-serif font-bold text-slate-900 leading-snug">
                {property.title}
              </h2>
              <p className="text-sm text-slate-500 mt-1 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-slate-400" />
                <span>{property.location}</span>
                {property.developer && (
                  <>
                    <span className="text-slate-300">•</span>
                    <span className="text-slate-700 font-medium">by {property.developer}</span>
                  </>
                )}
              </p>
            </div>

            <div className="md:text-right">
              <div className="text-3xl font-bold text-slate-900">
                {property.priceDisplay}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                EMI starts at ₹{calculatedEmi.toLocaleString('en-IN')}/month
              </p>
            </div>
          </div>

          {/* Key Specifications Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs">
            <div>
              <span className="block text-slate-400 uppercase font-semibold text-[10px]">Carpet Area</span>
              <span className="font-bold text-slate-800 text-sm mt-0.5 flex items-center gap-1">
                <Square className="w-4 h-4 text-blue-600" />
                {property.area}
              </span>
            </div>
            <div>
              <span className="block text-slate-400 uppercase font-semibold text-[10px]">Configuration</span>
              <span className="font-bold text-slate-800 text-sm mt-0.5 flex items-center gap-1">
                <Bed className="w-4 h-4 text-blue-600" />
                {property.bhk || property.type}
              </span>
            </div>
            <div>
              <span className="block text-slate-400 uppercase font-semibold text-[10px]">Bathrooms</span>
              <span className="font-bold text-slate-800 text-sm mt-0.5 flex items-center gap-1">
                <Bath className="w-4 h-4 text-blue-600" />
                {property.baths ? `${property.baths} Bath` : 'N/A'}
              </span>
            </div>
            <div>
              <span className="block text-slate-400 uppercase font-semibold text-[10px]">Parking</span>
              <span className="font-bold text-slate-800 text-sm mt-0.5 flex items-center gap-1">
                <Car className="w-4 h-4 text-blue-600" />
                {property.parking ? `${property.parking} Dedicated` : 'Covered'}
              </span>
            </div>
          </div>

          {/* RERA and Verification Badge */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <div>
                <span className="font-bold block">100% Verified Property &amp; Legal Title</span>
                <span className="text-[11px] text-emerald-700">RERA Registration ID: {property.reraId || 'PRM/KA/RERA/1251/310/PR/171015/000450'}</span>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold text-[10px] uppercase">
              Approved
            </span>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2">
              About This Property
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {property.description}
            </p>
          </div>

          {/* Amenities Checklist */}
          {property.amenities && property.amenities.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">
                Included Amenities &amp; Features
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {property.amenities.map((item) => (
                  <div key={item} className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 text-xs text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 flex-shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Schedule Visit & Contact Form */}
          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Interested in this Property?
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Schedule an in-person site visit or request instant developer assistance.
            </p>

            {inquirySent ? (
              <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-center animate-in fade-in">
                <Check className="w-8 h-8 text-blue-600 mx-auto mb-1" />
                <h4 className="font-bold text-sm">Site Visit Requested Successfully!</h4>
                <p className="text-xs text-blue-700 mt-1">
                  Our certified relationship manager will contact you at {formData.phone || 'your phone number'} within 15 minutes.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSendInquiry} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Your Full Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter full name"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="name@domain.com"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Preferred Date</label>
                  <input
                    type="date"
                    value={formData.visitDate}
                    onChange={(e) => setFormData({ ...formData, visitDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md transition cursor-pointer"
                  >
                    Schedule Free Site Visit
                  </button>
                </div>
              </form>
            )}

            {onOpenFullPage && (
              <div className="mt-4 pt-3 border-t border-slate-100 text-center">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenFullPage(property);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors"
                >
                  <span>Open Full Dedicated 360° Property Page with Documents & Analytics</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
