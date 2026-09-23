import React, { useState, useEffect } from 'react';
import { usePlatformStore } from '../../hooks/usePlatformStore';
import { StatusBadge } from '../common/StatusBadge';
import { 
  Building2, 
  ShieldCheck, 
  Save, 
  CheckCircle2, 
  MapPin, 
  Phone, 
  Mail, 
  Globe, 
  Award,
  FileCheck,
  AlertCircle
} from 'lucide-react';
import { agentsService, tokenStorage, ApiError } from '../../api';

export const AgentProfileView: React.FC = () => {
  const { state, store } = usePlatformStore();
  const agent = state.currentAgent || state.agents[0];

  const [companyName, setCompanyName] = useState(agent?.company_name || 'Horizon Luxury Realty');
  const [reraNumber, setReraNumber] = useState(agent?.rera_number || 'HRERA-PKL-GGM-1249-2019');
  const [licenseNumber, setLicenseNumber] = useState(agent?.license_number || 'DLF-GGM-EST-991');
  const [experienceYears, setExperienceYears] = useState(agent?.experience_years || 14);
  const [officeAddress, setOfficeAddress] = useState(agent?.office_address || 'Level 12, Two Horizon Center, Golf Course Road, Gurugram');
  const [bio, setBio] = useState(agent?.bio || 'Premier real-estate advisory specializing in ultra-luxury high-rises.');
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (tokenStorage.getAccess()) {
      agentsService
        .getMe()
        .then((res) => {
          if (res?.data) {
            setCompanyName(res.data.agency_name || res.data.company_name || '');
            setLicenseNumber(res.data.license_number || '');
            setReraNumber(res.data.rera_registration_number || '');
            setBio(res.data.description || '');
            if (res.data.experience_years) setExperienceYears(res.data.experience_years);
          }
        })
        .catch((err) => {
          console.error('Failed to load agent profile from backend:', err);
        });
    }
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    if (tokenStorage.getAccess()) {
      try {
        await agentsService.updateMe({
          agency_name: companyName,
          license_number: licenseNumber,
          rera_registration_number: reraNumber,
          description: bio,
          experience_years: Number(experienceYears) || undefined,
        });
      } catch (err: any) {
        setError(err instanceof ApiError ? err.message : 'Failed to update agent profile');
        setIsLoading(false);
        return;
      }
    }

    store.updateCurrentAgent({
      company_name: companyName,
      rera_number: reraNumber,
      license_number: licenseNumber,
      experience_years: experienceYears,
      office_address: officeAddress,
      bio,
    });

    setIsLoading(false);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Building2 className="w-5 h-5 text-blue-600" />
          <span>Brokerage Profile & RERA Credentials</span>
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Government-registered real-estate agent credentials, office address, and operational footprint.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        {/* Banner */}
        <div className="p-6 bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-white p-1 shadow-md shrink-0">
              <img
                src={agent?.logo_url || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=200&q=80'}
                alt={agent?.company_name}
                className="w-full h-full object-contain rounded-lg"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold">{companyName}</h3>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30">
                  <ShieldCheck className="w-3 h-3" />
                  <span>RERA Verified Agency</span>
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">RERA Registration: {reraNumber}</p>
            </div>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 sm:p-8 space-y-6">
          {isSaved && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Agency details updated successfully!</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Company / Brokerage Name</label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">State RERA ID</label>
              <input
                type="text"
                value={reraNumber}
                onChange={(e) => setReraNumber(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Trade License / Corporate ID</label>
              <input
                type="text"
                value={licenseNumber}
                onChange={(e) => setLicenseNumber(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Years of Advisory Experience</label>
              <input
                type="number"
                value={experienceYears}
                onChange={(e) => setExperienceYears(Number(e.target.value))}
                className="w-full text-sm border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Headquarters Office Address</label>
              <input
                type="text"
                value={officeAddress}
                onChange={(e) => setOfficeAddress(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Agency Bio & Market Specialization</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs shadow-xs transition"
            >
              <Save className="w-4 h-4" />
              <span>Update Credentials</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
