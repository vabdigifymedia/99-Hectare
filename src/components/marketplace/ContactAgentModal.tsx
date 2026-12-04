import React, { useState, useEffect } from 'react';
import { 
  X, 
  Send, 
  CheckCircle2, 
  Calendar, 
  Clock, 
  Phone, 
  Mail, 
  User, 
  ShieldCheck,
  Building
} from 'lucide-react';
import { MarketplaceProperty, MarketplaceProject, DetailedProperty } from '../../types/marketplace';
import { inquiriesService, visitsService, tokenStorage, ApiError } from '../../api';

interface ContactAgentModalProps {
  item: MarketplaceProperty | MarketplaceProject | DetailedProperty | null;
  onClose: () => void;
}

export const ContactAgentModal: React.FC<ContactAgentModalProps> = ({
  item,
  onClose,
}) => {
  const isProject = Boolean(item && 'configurations' in item);
  const title = item ? (isProject ? (item as MarketplaceProject).name : (item as MarketplaceProperty).title) : '';
  const image = item ? (isProject ? (item as MarketplaceProject).image : (item as MarketplaceProperty).images[0]) : '';
  const locationStr = item ? `${item.location || ''}, ${item.city || ''}`.replace(/^,\s*|,\s*$/g, '') : '';

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [message, setMessage] = useState('');
  const [needLoanHelp, setNeedLoanHelp] = useState(true);
  const [isInstantCallback, setIsInstantCallback] = useState(true);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [inquiryId, setInquiryId] = useState('');

  useEffect(() => {
    if (!item) return;
    setIsSubmitted(false);
    setError('');
    setMessage(`Hello, I am interested in ${title}. Please share more details and arrange a site visit.`);
    try {
      const saved = localStorage.getItem('99h_user');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.name && !fullName) setFullName(parsed.name);
        if (parsed?.phone && !phone) setPhone(parsed.phone);
        if (parsed?.email && !email) setEmail(parsed.email);
      }
    } catch {
      // ignore storage errors
    }
  }, [item?.id, title]);

  if (!item) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!tokenStorage.getAccess()) {
      setError('Please sign in first to send a contact request.');
      return;
    }

    setIsSubmitting(true);
    const idNum = Number(item.id);
    try {
      const res = await inquiriesService.create({
        property_id: !isProject && !isNaN(idNum) ? idNum : undefined,
        project_id: isProject && !isNaN(idNum) ? idNum : undefined,
        name: fullName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        message: `${message.trim()}${needLoanHelp ? ' [Needs Home Loan Assistance]' : ''}${isInstantCallback ? ' [Requested Instant Callback]' : ''}`,
        source: 'web',
      });
      const id = res?.data?.id ? `99H-INQ-${res.data.id}` : '99H-INQ';

      if (visitDate && !isNaN(idNum) && !isProject) {
        await visitsService.create({
          property_id: idNum,
          requested_date: new Date(visitDate).toISOString(),
          user_notes: 'Visit requested via 99 Hectare Inquiry Desk',
        });
      }

      setInquiryId(id);
      setIsSubmitted(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to send contact request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div 
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-slate-900 p-5 text-white relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-800 shrink-0 border border-slate-700">
              <img src={image} alt={title} className="w-full h-full object-cover" />
            </div>
            <div className="min-w-0 flex-1 pr-6">
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">
                {isProject ? 'PROJECT ENQUIRY' : 'PROPERTY ENQUIRY'}
              </span>
              <h3 className="font-semibold text-white text-sm truncate">
                {title}
              </h3>
              <p className="text-xs text-slate-400 truncate">
                {locationStr}
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6">
          {isSubmitted ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div>
                <h3 className="font-serif text-xl font-bold text-slate-900">
                  Enquiry Successfully Sent!
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                  Our certified 99 Hectare relationship desk has logged your inquiry and will coordinate with the listing representative.
                </p>
              </div>

              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl max-w-xs mx-auto text-xs">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Inquiry Reference</span>
                <span className="font-mono text-sm font-bold text-blue-600">{inquiryId}</span>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Close Window
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Full Name */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Phone & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Phone Number *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Preferred Date for Visit */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Preferred Visit Date (Optional)
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="date"
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Message */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Message / Special Request
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              {/* Checkbox Options */}
              <div className="space-y-2 pt-1">
                <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isInstantCallback}
                    onChange={(e) => setIsInstantCallback(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600"
                  />
                  <span>I agree to receive verified callbacks and WhatsApp updates</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={needLoanHelp}
                    onChange={(e) => setNeedLoanHelp(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600"
                  />
                  <span>I need assistance with home loans at lowest interest rates</span>
                </label>
              </div>

              {error && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                  {error}
                </div>
              )}

              {/* Submit CTA */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? 'Sending...' : 'Send Contact Request'}</span>
                </button>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 text-center pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Your contact information is 100% confidential & zero spam</span>
              </div>

            </form>
          )}
        </div>

      </div>
    </div>
  );
};
