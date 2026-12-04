import React from 'react';
import { PhoneCall, MessageCircle, ShieldAlert } from 'lucide-react';
import { useOfficialInquiryContact } from '../../utils/officialContact';

interface OfficialHelpdeskBannerProps {
  title?: string;
  description?: string;
  contextTitle?: string;
}

export const OfficialHelpdeskBanner: React.FC<OfficialHelpdeskBannerProps> = ({
  title = 'Need Listing Updates or Admin Approval?',
  description = 'Until Admin approves a property, only selected listing details are displayed. To update details or request faster approval, contact our Official 99 Hectares Desk.',
  contextTitle = 'Property Listing Update Request',
}) => {
  const { phone, isReady, openCall, openWhatsApp } = useOfficialInquiryContact();

  return (
    <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-xl bg-amber-100 text-amber-700 shrink-0">
          <ShieldAlert className="w-4 h-4" />
        </div>
        <div className="space-y-0.5 text-xs">
          <p className="font-bold text-amber-950">{title}</p>
          <p className="text-amber-800 leading-relaxed">
            {description}
            {isReady && phone ? (
              <>
                {' '}Official Company Helpline:{' '}
                <strong className="font-mono text-amber-950">{phone}</strong>
              </>
            ) : (
              ' (Official helpline is currently being configured by Admin.)'
            )}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          disabled={!isReady}
          onClick={() => openCall()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-semibold transition cursor-pointer"
        >
          <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
          <span>{isReady && phone ? phone : 'Call Desk'}</span>
        </button>
        <button
          type="button"
          disabled={!isReady}
          onClick={() => openWhatsApp(contextTitle)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-semibold transition cursor-pointer"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>WhatsApp</span>
        </button>
      </div>
    </div>
  );
};
