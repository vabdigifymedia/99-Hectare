import React from 'react';
import { 
  MapPin, 
  Bed, 
  Bath, 
  Car, 
  Maximize2, 
  ShieldCheck, 
  Phone, 
  MessageCircle, 
  Calendar, 
  Share2, 
  Heart,
  Send,
  Building2,
  CheckCircle2,
  Info
} from 'lucide-react';
import { DetailedProperty } from '../../types/marketplace';
import {
  hasOfficialInquiryContact,
  openOfficialCall,
  openOfficialWhatsApp,
} from '../../utils/officialContact';

interface PropertySummaryProps {
  property: DetailedProperty;
  isSaved: boolean;
  onToggleSave: () => void;
  onContactAgent: () => void;
  onScheduleVisit: () => void;
  onOpenEmiCalculator?: () => void;
}

export const PropertySummary: React.FC<PropertySummaryProps> = ({
  property,
  isSaved,
  onToggleSave,
  onContactAgent,
  onScheduleVisit,
  onOpenEmiCalculator,
}) => {
  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: property.title,
        text: `Check out ${property.title} in ${property.locality}, ${property.city}`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Property link copied to clipboard!');
    }
  };

  const officialContactReady = hasOfficialInquiryContact();

  const handleCall = () => {
    openOfficialCall();
  };

  const handleWhatsApp = () => {
    openOfficialWhatsApp(property.title, property.id);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm mb-8" data-purpose="property-summary">
      {/* Top Meta Line: Status, Type & Verified Badges */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <Building2 className="w-3.5 h-3.5" />
            {property.propertyType}
          </span>
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
            {property.status}
          </span>
          {property.verified && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5" />
              Verified Property
            </span>
          )}
          {property.reraId && (
            <span className="hidden sm:inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-slate-50 text-slate-600 border border-slate-200">
              <CheckCircle2 className="w-3 h-3 text-emerald-500" />
              RERA: {property.reraId}
            </span>
          )}
        </div>

        <div className="text-xs text-slate-500 font-medium">
          Listing ID: <span className="font-mono text-slate-700 font-semibold">{property.id}</span>
        </div>
      </div>

      {/* Main Title & Location */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 pb-6 border-b border-slate-100">
        <div className="space-y-2 flex-1">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-slate-900 tracking-tight leading-snug">
            {property.title}
          </h1>
          <div className="flex items-center gap-2 text-slate-600 text-sm sm:text-base">
            <MapPin className="w-4 h-4 text-blue-600 flex-shrink-0" />
            <span>{property.location || `${property.locality}, ${property.city}, ${property.state}`}</span>
          </div>
        </div>

        {/* Pricing Block */}
        <div className="flex flex-col sm:items-start lg:items-end flex-shrink-0 bg-slate-50 lg:bg-transparent p-4 lg:p-0 rounded-xl border lg:border-none border-slate-200/70">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-bold font-sans text-slate-950 tracking-tight">
              {property.priceDisplay}
            </span>
            {property.listingType === 'rent' && (
              <span className="text-sm text-slate-500 font-medium">/ month</span>
            )}
          </div>
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 mt-1">
            <span className="font-medium text-slate-700">{property.pricePerSqFt || property.pricePerSqft}</span>
            {property.listingType !== 'rent' && onOpenEmiCalculator && (
              <>
                <span>•</span>
                <button
                  onClick={onOpenEmiCalculator}
                  className="text-blue-600 hover:text-blue-800 font-medium hover:underline flex items-center gap-1"
                >
                  Est. EMI ₹{(property.price * 0.0075).toFixed(0)}/mo
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Compact Key Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
            <Maximize2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Super Area</p>
            <p className="text-sm sm:text-base font-bold text-slate-900">{property.areaDisplay}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
            <Bed className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Bedrooms</p>
            <p className="text-sm sm:text-base font-bold text-slate-900">{property.bhk || 'N/A'}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
            <Bath className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Bathrooms</p>
            <p className="text-sm sm:text-base font-bold text-slate-900">{property.bathrooms || 2} Baths</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
            <Car className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Parking</p>
            <p className="text-sm sm:text-base font-bold text-slate-900">{property.parking || 1} Reserved</p>
          </div>
        </div>
      </div>

      {/* Section 4: Action Buttons */}
      <div className="pt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Prominent Primary Actions: Contact Agent + Schedule Visit */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1 max-w-xl">
          <button
            onClick={onContactAgent}
            id="btn-summary-contact-agent"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-sm hover:shadow transition-all active:scale-[0.99]"
          >
            <Send className="w-4 h-4" />
            <span>Contact Agent</span>
          </button>

          <button
            onClick={onScheduleVisit}
            id="btn-summary-schedule-visit"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm shadow-sm hover:shadow transition-all active:scale-[0.99]"
          >
            <Calendar className="w-4 h-4 text-amber-400" />
            <span>Schedule Visit</span>
          </button>
        </div>

        {/* Secondary Action Icons / Buttons */}
        <div className="flex items-center justify-end gap-2 pt-2 sm:pt-0">
          <button
            onClick={handleCall}
            disabled={!officialContactReady}
            id="btn-summary-call"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
            title={officialContactReady ? 'Call 99 Hectare Inquiry Desk' : 'Official helpline number not configured yet'}
          >
            <Phone className="w-4 h-4 text-emerald-600" />
            <span className="hidden md:inline">Call</span>
          </button>

          <button
            onClick={handleWhatsApp}
            disabled={!officialContactReady}
            id="btn-summary-whatsapp"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-emerald-200 hover:border-emerald-300 bg-emerald-50 hover:bg-emerald-100/70 text-emerald-800 text-xs font-semibold transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
            title={officialContactReady ? 'WhatsApp 99 Hectare Inquiry Desk' : 'Official WhatsApp number not configured yet'}
          >
            <MessageCircle className="w-4 h-4 text-emerald-600" />
            <span className="hidden md:inline">WhatsApp</span>
          </button>

          <button
            onClick={handleShare}
            id="btn-summary-share"
            className="inline-flex items-center justify-center p-2.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
            title="Share Property"
          >
            <Share2 className="w-4 h-4 text-slate-600" />
          </button>

          <button
            onClick={onToggleSave}
            id="btn-summary-save"
            className={`inline-flex items-center justify-center p-2.5 rounded-xl border text-xs font-semibold transition-colors ${
              isSaved
                ? 'bg-rose-50 border-rose-200 text-rose-600'
                : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-slate-300 text-slate-700'
            }`}
            title={isSaved ? 'Remove from Saved' : 'Save Property'}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-500 text-rose-500' : 'text-slate-600'}`} />
          </button>
        </div>
      </div>
    </div>
  );
};
