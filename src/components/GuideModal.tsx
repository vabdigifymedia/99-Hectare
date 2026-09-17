import React from 'react';
import { X, BookOpen, MapPin, CheckCircle, ArrowRight, ShieldCheck, Share2 } from 'lucide-react';
import { LOCALITY_GUIDES } from '../data/properties';

interface GuideModalProps {
  guideId: string | null;
  onClose: () => void;
  onExploreLocality: (locality: string) => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({
  guideId,
  onClose,
  onExploreLocality,
}) => {
  if (!guideId) return null;

  const guide = LOCALITY_GUIDES.find((g) => g.id === guideId) || LOCALITY_GUIDES[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col border border-slate-100">
        
        {/* Header */}
        <div className="relative h-44 w-full overflow-hidden bg-slate-900">
          <img
            alt={guide.title}
            src={guide.image}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent"></div>

          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="absolute bottom-4 left-6 text-white max-w-md">
            <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
              99 Hectares Intelligence Guide
            </span>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-white mt-0.5">
              {guide.title}
            </h2>
          </div>
        </div>

        {/* Scroll Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs sm:text-sm text-slate-700">
          
          <div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {guide.description}
            </p>
          </div>

          {/* Highlights */}
          <div>
            <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-2.5">
              Key Strategic Takeaways
            </h3>
            <div className="space-y-2">
              {guide.highlights.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                  <CheckCircle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                  <span className="text-xs text-slate-700 font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Pro-Tips Box */}
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
            <h4 className="font-bold mb-1 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-600" />
              <span>Investment Safety Checklist</span>
            </h4>
            <p className="text-amber-800 leading-relaxed text-[11px]">
              Always ensure the project is registered with the state RERA authority (e.g. HARERA for Haryana, MahaRERA for Maharashtra, UP RERA for UP). Request the sanctioned layout plan, encumbrance certificate (EC) for 30 years, and occupancy certificate (OC) before signing final handover deeds.
            </p>
          </div>

          {/* Action */}
          <div className="pt-2 flex items-center justify-between gap-3">
            <button
              onClick={() => {
                onExploreLocality(guide.title.split(' ')[0] || 'Gurgaon');
                onClose();
              }}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow transition flex items-center justify-center gap-2 text-xs cursor-pointer"
            >
              <span>Explore Properties in this Sector</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
