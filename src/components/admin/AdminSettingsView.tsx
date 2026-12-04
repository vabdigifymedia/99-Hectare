import React, { useEffect, useState } from 'react';
import { PhoneCall, MessageCircle, ShieldCheck, CheckCircle2, RotateCcw, Database } from 'lucide-react';
import { adminSettingsService, ApiError } from '../../api';
import {
  getOfficialInquiryPhone,
  setOfficialInquiryPhone,
  useOfficialInquiryContact,
} from '../../utils/officialContact';

interface AdminSettingsViewProps {
  onNavigateRoute: (route: string) => void;
}

export const AdminSettingsView: React.FC<AdminSettingsViewProps> = ({ onNavigateRoute }) => {
  const { phone: syncedPhone, isReady } = useOfficialInquiryContact();
  const [phoneInput, setPhoneInput] = useState<string>(() => getOfficialInquiryPhone());
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const envFallback = ((import.meta as any)?.env?.VITE_OFFICIAL_INQUIRY_PHONE as string) || '';

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    adminSettingsService
      .getAdmin()
      .then((res) => {
        if (!active) return;
        const dbPhone = (res?.data?.official_inquiry_phone || '').trim();
        setOfficialInquiryPhone(dbPhone);
        setPhoneInput(dbPhone || envFallback);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof ApiError ? err.message : 'Could not load settings from server.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [envFallback]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedNotice(null);

    const trimmed = phoneInput.trim();
    const digits = trimmed.replace(/\D/g, '');
    if (trimmed && digits.length < 7) {
      setError('Please enter a valid helpline phone number with at least 7 digits (e.g., +91 98765 43210).');
      return;
    }

    setIsSaving(true);
    try {
      const res = await adminSettingsService.update({
        official_inquiry_phone: trimmed || null,
      });
      const persisted = (res?.data?.official_inquiry_phone || '').trim();
      setOfficialInquiryPhone(persisted);
      setPhoneInput(persisted);
      setSavedNotice(
        persisted
          ? `Official 99 Hectare helpline saved globally as ${persisted}. Users & agents can now call or WhatsApp directly from every property page.`
          : 'Official helpline cleared globally. Call & WhatsApp buttons are disabled until configured.'
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save platform settings.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    setError(null);
    setSavedNotice(null);
    setIsSaving(true);
    try {
      await adminSettingsService.update({ official_inquiry_phone: null });
      setOfficialInquiryPhone('');
      const fallback = getOfficialInquiryPhone();
      setPhoneInput(fallback);
      setSavedNotice(
        fallback
          ? `Cleared custom database helpline; reverted to build default (${fallback}).`
          : 'Cleared official helpline globally from database.'
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to clear platform helpline.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
          Platform Settings &amp; Official Contact Desk
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Configure the central 99 Hectare official company phone &amp; WhatsApp inquiry desk number. When a property is pending admin approval or a user/agent needs updates, they can reach out through this official number.
        </p>
      </div>

      {/* Live Database Persistence Status */}


      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-5">
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Official 99 Hectare Inquiry Helpline</h3>
              <p className="text-[11px] text-slate-500">
                Displayed &amp; used for Call &amp; WhatsApp buttons across Property Detail, User Listings, and Agent Listings
              </p>
            </div>
          </div>

          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${isReady
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-slate-100 text-slate-600 border-slate-200'
              }`}
          >
            {isLoading ? 'Syncing...' : isReady ? 'Active' : 'Unconfigured (Disabled)'}
          </span>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            Official Company Call &amp; WhatsApp Number (with country code)
          </label>
          <div className="relative">
            <MessageCircle className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="tel"
              value={phoneInput}
              disabled={isLoading || isSaving}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="+91 98XXXXXXXX"
              className="w-full text-sm border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50"
            />
          </div>
          <p className="text-[11px] text-slate-500 mt-1.5">
            Users and agents with unapproved property listings see selected details and can call/WhatsApp this official company number to request updates or verification.
            {envFallback ? ` Build env fallback: ${envFallback}` : ''}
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
            disabled={isLoading || isSaving}
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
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
              disabled={isLoading || isSaving}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-bold shadow-xs transition cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isSaving ? 'Saving...' : 'Save Official Helpline'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
