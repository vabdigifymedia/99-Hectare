import React, { useState } from 'react';
import { PhoneCall, MessageCircle, ShieldCheck, CheckCircle2, AlertTriangle, RotateCcw } from 'lucide-react';
import {
  getOfficialInquiryPhone,
  setOfficialInquiryPhone,
  hasOfficialInquiryContact,
} from '../../utils/officialContact';

interface AdminSettingsViewProps {
  onNavigateRoute: (route: string) => void;
}

export const AdminSettingsView: React.FC<AdminSettingsViewProps> = ({ onNavigateRoute }) => {
  const [phoneInput, setPhoneInput] = useState<string>(() => getOfficialInquiryPhone());
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const envFallback = ((import.meta as any)?.env?.VITE_OFFICIAL_INQUIRY_PHONE as string) || '';

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedNotice(null);

    const trimmed = phoneInput.trim();
    const digits = trimmed.replace(/\D/g, '');
    if (trimmed && digits.length < 7) {
      setError('Please enter a valid helpline phone number with at least 7 digits (e.g., +91 1800 123 4567).');
      return;
    }

    setOfficialInquiryPhone(trimmed);
    setSavedNotice(
      trimmed
        ? `Official 99 Hectare helpline set to ${trimmed}. All Call & WhatsApp buttons will route here.`
        : 'Official helpline cleared. Call & WhatsApp buttons are disabled until configured.'
    );
  };

  const handleReset = () => {
    setOfficialInquiryPhone('');
    const fallback = getOfficialInquiryPhone();
    setPhoneInput(fallback);
    setError(null);
    setSavedNotice(
      fallback
        ? `Reverted to environment default (${fallback}).`
        : 'Cleared custom helpline. No fallback personal phone will ever be used.'
    );
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
          Platform Settings &amp; Official Contact Desk
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Configure the central 99 Hectare phone &amp; WhatsApp inquiry desk number. Customer Call/WhatsApp actions never expose agent or owner personal numbers.
        </p>
      </div>

      {/* Backend Persistence Status Notice */}
      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-xs text-amber-900">
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold">Browser Storage Active · Backend Settings API Pending</p>
          <p className="text-amber-800 leading-relaxed">
            Currently saving in this admin browser session (<code className="font-mono">localStorage</code>) and optional <code className="font-mono">VITE_OFFICIAL_INQUIRY_PHONE</code> build env. To persist globally across all users/devices, add <code className="font-mono">GET/PUT /api/v1/admin/settings</code> on the backend server.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-5">
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Official 99 Hectare Inquiry Helpline</h3>
              <p className="text-[11px] text-slate-500">
                Used for Call &amp; WhatsApp buttons on all Property Detail &amp; Agent pages
              </p>
            </div>
          </div>

          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
              hasOfficialInquiryContact()
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-slate-100 text-slate-600 border-slate-200'
            }`}
          >
            {hasOfficialInquiryContact() ? 'Active' : 'Unconfigured (Disabled)'}
          </span>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            Official Call &amp; WhatsApp Number (with country code)
          </label>
          <div className="relative">
            <MessageCircle className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="tel"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="+91 98XXXXXXXX"
              className="w-full text-sm border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <p className="text-[11px] text-slate-500 mt-1.5">
            Leave empty to disable direct Call &amp; WhatsApp buttons so inquiries go strictly through the in-app Send Inquiry form.
            {envFallback ? ` Build env default: ${envFallback}` : ''}
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
            {error}
          </div>
        )}

        {savedNotice && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{savedNotice}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear Custom Number</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigateRoute('/admin/dashboard')}
              className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition cursor-pointer"
            >
              Back to Console
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Save Official Helpline</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
