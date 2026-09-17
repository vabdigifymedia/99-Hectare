import React from 'react';
import { X, Building2, ShieldCheck, Phone, Mail, MapPin } from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden border border-slate-100 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-baseline space-x-1.5">
            <span className="font-serif text-2xl font-bold text-amber-400">99</span>
            <span className="font-bold text-base tracking-widest uppercase">HECTARES</span>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-300 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs sm:text-sm text-slate-700">
          <div>
            <h3 className="font-serif font-bold text-lg text-slate-900 mb-1">
              Better Spaces. Greater Futures.
            </h3>
            <p className="text-slate-600 leading-relaxed text-xs">
              99 Hectares is India's premier property technology platform dedicated to transparent, verified real estate discovery. We bridge premium homebuyers and corporate enterprises with accredited builders, grade-A commercial developments, and high-growth land corridors.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-100 text-xs">
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-900 block">100% RERA Verified</span>
                <span className="text-[11px] text-slate-500">Every project audited for title authenticity</span>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Building2 className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-900 block">Direct Builder Rates</span>
                <span className="text-[11px] text-slate-500">Zero brokerage on builder new launches</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-2">
              Corporate Headquarters &amp; Support
            </h4>
            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>Level 8, Tower B, Cyber City, DLF Phase 2, Gurgaon, Haryana 122002</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span>Toll Free: 1800-99-HECTARES (9 AM – 8 PM IST)</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span>contact@99hectares.com</span>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <button
              onClick={onClose}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition text-xs"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
