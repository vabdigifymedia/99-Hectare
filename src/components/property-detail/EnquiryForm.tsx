import React, { useState } from 'react';
import { Send, CheckCircle2, ShieldCheck, User, Phone, Mail, MessageSquare, Calendar } from 'lucide-react';
import { DetailedProperty } from '../../types/marketplace';
import { inquiriesService, visitsService, tokenStorage, ApiError } from '../../api';

interface EnquiryFormProps {
  property: DetailedProperty;
  onScheduleVisitClick?: () => void;
}

export const EnquiryForm: React.FC<EnquiryFormProps> = ({ property, onScheduleVisitClick }) => {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState(
    `Hi, I am interested in "${property.title}" (${property.priceDisplay}) at ${property.locality}, ${property.city}. Please share complete floor plans, pricing sheet, and arrange a visit.`
  );
  const [wantsVisit, setWantsVisit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [leadCode, setLeadCode] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !mobile.trim()) {
      setError('Please enter your name and phone number to submit enquiry.');
      return;
    }
    if (!tokenStorage.getAccess()) {
      setError('Please sign in first to submit an enquiry to the advisor.');
      return;
    }

    setIsSubmitting(true);
    const propIdNum = Number(property.id);
    try {
      const res = await inquiriesService.create({
        property_id: !isNaN(propIdNum) ? propIdNum : undefined,
        name: name.trim(),
        phone: mobile.trim(),
        email: email.trim() || undefined,
        message: message.trim(),
        source: 'web',
      });
      const code = res?.data?.id ? `99H-ENQ-${res.data.id}` : '99H-ENQ';

      if (wantsVisit && !isNaN(propIdNum)) {
        const nextDate = new Date();
        nextDate.setDate(nextDate.getDate() + 2);
        await visitsService.create({
          property_id: propIdNum,
          requested_date: nextDate.toISOString(),
          user_notes: `Requested visit along with inquiry from ${name.trim()} (${mobile.trim()})`,
        });
      }
      setLeadCode(code);
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to submit enquiry. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm mb-8" data-purpose="lead-enquiry-form">
      <div className="mb-4">
        <h3 className="text-lg font-serif font-bold text-slate-900">
          Enquire About This Property
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Connect directly with the verified listing owner / certified advisor
        </p>
      </div>

      {submitted ? (
        <div className="p-6 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-3 animate-fadeIn">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-base font-bold text-emerald-950">Enquiry Submitted Successfully!</h4>
            <p className="text-xs text-emerald-800 mt-1">
              Your inquiry reference number is <strong className="font-mono">{leadCode}</strong>.
            </p>
            <p className="text-xs text-emerald-700 mt-0.5">
              The assigned advisor will call you on <strong>{mobile}</strong> within 15 minutes.
            </p>
          </div>

          <button
            onClick={() => {
              setSubmitted(false);
              setName('');
              setMobile('');
              setEmail('');
            }}
            className="mt-2 px-4 py-2 rounded-lg bg-white border border-emerald-300 text-emerald-900 text-xs font-semibold hover:bg-emerald-100/50"
          >
            Send Another Enquiry
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Name Field */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Your Full Name <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Vikram Malhotra"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-slate-900"
              />
            </div>
          </div>

          {/* Mobile Field */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Mobile Number <span className="text-rose-500">*</span>
            </label>
            <div className="flex rounded-xl border border-slate-200 overflow-hidden focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
              <span className="bg-slate-50 px-3 py-2.5 text-xs text-slate-600 font-semibold border-r border-slate-200 flex items-center gap-1">
                +91
              </span>
              <input
                type="tel"
                required
                pattern="[0-9]{10}"
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="9876543210"
                className="w-full px-3 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none"
              />
            </div>
          </div>

          {/* Email Field */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Email Address (Optional)
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-slate-900"
              />
            </div>
          </div>

          {/* Message Textarea */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Message / Notes
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-slate-900 resize-none"
            />
          </div>

          {/* Checkbox: Schedule Visit */}
          <div className="pt-1">
            <label className="flex items-center gap-2.5 cursor-pointer text-xs text-slate-700 select-none">
              <input
                type="checkbox"
                checked={wantsVisit}
                onChange={(e) => {
                  setWantsVisit(e.target.checked);
                  if (e.target.checked && onScheduleVisitClick) {
                    onScheduleVisitClick();
                  }
                }}
                className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500"
              />
              <span className="font-medium">I would like to schedule an in-person property visit</span>
            </label>
          </div>

          {error && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {error}
            </div>
          )}

          {/* Submit CTA */}
          <button
            type="submit"
            disabled={isSubmitting}
            id="btn-submit-enquiry"
            className="w-full py-3.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white text-xs sm:text-sm font-semibold shadow-sm transition-all flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <span>Sending Details...</span>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Send Enquiry</span>
              </>
            )}
          </button>

          <p className="text-[11px] text-slate-400 text-center flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            Your contact details are protected & never spammed.
          </p>
        </form>
      )}
    </div>
  );
};
