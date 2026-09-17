import React, { useState } from 'react';
import { 
  X, 
  MapPin, 
  CheckCircle2, 
  Download, 
  Calendar, 
  Building2, 
  Layers, 
  Check, 
  PhoneCall, 
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { BuilderProject } from '../types';

interface BuilderProjectModalProps {
  project: BuilderProject | null;
  onClose: () => void;
  onSelectPropertyFilter: (projectName: string) => void;
}

export const BuilderProjectModal: React.FC<BuilderProjectModalProps> = ({
  project,
  onClose,
  onSelectPropertyFilter,
}) => {
  if (!project) return null;

  const [brochureDownloaded, setBrochureDownloaded] = useState(false);
  const [enquirySent, setEnquirySent] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    config: project.configurations.split('/')[0] || '3 BHK'
  });

  const handleDownloadBrochure = () => {
    setBrochureDownloaded(true);
    setTimeout(() => {
      alert(`Official e-Brochure for ${project.name} will begin downloading.`);
    }, 400);
  };

  const handleEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    setEnquirySent(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col border border-slate-100">
        
        {/* Header */}
        <div className="relative h-60 w-full overflow-hidden bg-slate-900">
          <img
            alt={project.name}
            src={project.image}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
          
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-6 text-white">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
              {project.builder}
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white mt-0.5">
              {project.name}
            </h2>
            <p className="text-xs text-slate-300 flex items-center gap-1 mt-1">
              <MapPin className="w-3.5 h-3.5" />
              {project.location}
            </p>
          </div>
        </div>

        {/* Scroll Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs sm:text-sm text-slate-700">
          
          {/* Key Quick Facts */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-100 text-center">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Price Range</span>
              <span className="font-bold text-slate-900 text-sm">{project.priceRange}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Configurations</span>
              <span className="font-bold text-slate-900 text-sm">{project.configurations}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Possession</span>
              <span className="font-bold text-slate-900 text-sm">{project.possession}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Status</span>
              <span className="font-bold text-emerald-600 text-sm flex items-center justify-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                RERA Certified
              </span>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="font-bold text-slate-900 uppercase tracking-wider text-xs mb-2">
              Project Architecture &amp; Master Plan
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {project.description || `${project.name} is an ultra-luxury development by ${project.builder}, offering contemporary residences with 80% dedicated landscaped greens, high-speed elevators, temperature-controlled pools, and an exclusive clubhouse.`}
            </p>
          </div>

          {/* RERA and Download Brochure */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-xl bg-blue-50 border border-blue-100">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-6 h-6 text-blue-600 flex-shrink-0" />
              <div>
                <span className="font-bold text-slate-900 text-xs block">RERA Number: {project.reraNumber}</span>
                <span className="text-[11px] text-slate-500">Government approved title and development timeline guarantee</span>
              </div>
            </div>
            
            <button
              onClick={handleDownloadBrochure}
              className="w-full sm:w-auto px-4 py-2 bg-white hover:bg-slate-50 border border-blue-200 text-blue-600 font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{brochureDownloaded ? 'Brochure Downloaded' : 'Download Brochure'}</span>
            </button>
          </div>

          {/* Enquiry Form */}
          <div className="pt-2 border-t border-slate-100">
            <h3 className="font-bold text-slate-900 text-base mb-1">
              Connect with Developer Sales Desk
            </h3>
            <p className="text-xs text-slate-500 mb-3">
              Direct developer pricing with zero brokerage and priority unit selection.
            </p>

            {enquirySent ? (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-center">
                <Check className="w-6 h-6 text-emerald-600 mx-auto mb-1" />
                <h4 className="font-bold text-sm">Direct Callback Requested!</h4>
                <p className="text-xs text-emerald-700 mt-1">
                  The {project.builder} sales desk will reach out to {formData.phone} shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleEnquiry} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Your Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter your name"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Phone</label>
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
                  <label className="block text-slate-600 font-medium mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="name@company.com"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Preferred Unit Type</label>
                  <select
                    value={formData.config}
                    onChange={(e) => setFormData({ ...formData, config: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600 bg-white"
                  >
                    <option value="2 BHK">2 BHK Luxury Suite</option>
                    <option value="3 BHK">3 BHK Premium Residence</option>
                    <option value="4 BHK">4 BHK Penthouse / Presidential</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow transition cursor-pointer"
                  >
                    Request Callback &amp; Price Sheet
                  </button>
                </div>
              </form>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
