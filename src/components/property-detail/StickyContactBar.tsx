import React, { useState, useEffect } from 'react';
import { Phone, MessageCircle, Calendar, Send, ShieldCheck, Heart } from 'lucide-react';
import { DetailedProperty } from '../../types/marketplace';
import {
  hasOfficialInquiryContact,
  openOfficialCall,
  openOfficialWhatsApp,
} from '../../utils/officialContact';

interface StickyContactBarProps {
  property: DetailedProperty;
  onContactAgent: () => void;
  onScheduleVisit: () => void;
  isSaved?: boolean;
  onToggleSave?: () => void;
}

export const StickyContactBar: React.FC<StickyContactBarProps> = ({
  property,
  onContactAgent,
  onScheduleVisit,
  isSaved = false,
  onToggleSave,
}) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Show sticky bar after scrolling past 450px
      if (window.scrollY > 450) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const officialContactReady = hasOfficialInquiryContact();

  const handleCall = () => {
    openOfficialCall();
  };

  const handleWhatsApp = () => {
    openOfficialWhatsApp(property.title, property.id);
  };

  const thumbnail = property.images && property.images[0]
    ? property.images[0]
    : 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=200&q=80';

  return (
    <>
      {/* Desktop Sticky Bar (floats when user scrolls past hero) */}
      <div 
        className={`hidden md:block fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-2xl transition-transform duration-300 ${
          isVisible ? 'translate-y-0' : 'translate-y-full pointer-events-none'
        }`}
        data-purpose="desktop-sticky-contact-bar"
      >
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between gap-6">
          {/* Left: Thumbnail & Property Info */}
          <div className="flex items-center gap-3.5 min-w-0">
            <img
              src={thumbnail}
              alt={property.title}
              className="w-12 h-12 rounded-xl object-cover border border-slate-200 shadow-xs flex-shrink-0"
              referrerPolicy="no-referrer"
            />
            <div className="min-w-0">
              <h4 className="text-sm font-bold text-slate-900 truncate max-w-md">
                {property.title}
              </h4>
              <p className="text-xs text-slate-500 truncate">
                {property.locality}, {property.city} • {property.areaDisplay}
              </p>
            </div>
          </div>

          {/* Center: Pricing */}
          <div className="flex flex-col items-end flex-shrink-0">
            <span className="text-lg font-bold text-slate-950 font-sans">
              {property.priceDisplay}
            </span>
            <span className="text-[11px] text-slate-500 font-medium">
              {property.pricePerSqFt || property.pricePerSqft}
            </span>
          </div>

          {/* Right: Quick Action Buttons */}
          <div className="flex items-center gap-2.5 flex-shrink-0">
            {onToggleSave && (
              <button
                onClick={onToggleSave}
                className={`p-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                  isSaved
                    ? 'bg-rose-50 border-rose-200 text-rose-600'
                    : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
                title={isSaved ? 'Saved' : 'Save'}
              >
                <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
              </button>
            )}

            <button
              onClick={handleCall}
              disabled={!officialContactReady}
              id="sticky-btn-call"
              title={officialContactReady ? 'Call 99 Hectare Inquiry Desk' : 'Official helpline number not configured yet'}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Phone className="w-4 h-4 text-emerald-600" />
              <span>Call</span>
            </button>

            <button
              onClick={handleWhatsApp}
              disabled={!officialContactReady}
              id="sticky-btn-whatsapp"
              title={officialContactReady ? 'WhatsApp 99 Hectare Inquiry Desk' : 'Official WhatsApp number not configured yet'}
              className="px-3.5 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <MessageCircle className="w-4 h-4 text-emerald-600" />
              <span>WhatsApp</span>
            </button>

            <button
              onClick={onScheduleVisit}
              id="sticky-btn-visit"
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <Calendar className="w-4 h-4 text-amber-400" />
              <span>Schedule Visit</span>
            </button>

            <button
              onClick={onContactAgent}
              id="sticky-btn-enquire"
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Send className="w-4 h-4" />
              <span>Contact Agent</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Fixed Bottom Bar (always visible on mobile devices) */}
      <div 
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] shadow-2xl"
        data-purpose="mobile-sticky-contact-bar"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex-1 min-w-0 pr-2">
            <span className="text-base font-bold text-slate-900 block truncate leading-tight">
              {property.priceDisplay}
            </span>
            <span className="text-[10px] text-slate-500 truncate block">
              {property.areaDisplay} • {property.bhk || property.propertyType}
            </span>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={handleCall}
              disabled={!officialContactReady}
              className="p-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 active:bg-slate-100 disabled:opacity-45 disabled:cursor-not-allowed"
              title={officialContactReady ? 'Call 99 Hectare Inquiry Desk' : 'Official helpline number not configured yet'}
            >
              <Phone className="w-4 h-4 text-emerald-600" />
            </button>

            <button
              onClick={handleWhatsApp}
              disabled={!officialContactReady}
              className="p-2.5 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 active:bg-emerald-100 disabled:opacity-45 disabled:cursor-not-allowed"
              title={officialContactReady ? 'WhatsApp 99 Hectare Inquiry Desk' : 'Official WhatsApp number not configured yet'}
            >
              <MessageCircle className="w-4 h-4 text-emerald-600" />
            </button>

            <button
              onClick={onContactAgent}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm active:scale-95"
            >
              Enquire Now
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
