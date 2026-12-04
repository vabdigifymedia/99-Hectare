import React from 'react';
import { 
  Phone, 
  MessageCircle, 
  Send, 
  ShieldCheck, 
  Star, 
  Building, 
  Clock, 
  Award,
  CheckCircle2
} from 'lucide-react';
import { DetailedProperty, PropertyAgent } from '../../types/marketplace';
import {
  hasOfficialInquiryContact,
  openOfficialCall,
  openOfficialWhatsApp,
} from '../../utils/officialContact';

interface AgentCardProps {
  property: DetailedProperty;
  onSendEnquiry: () => void;
}

const defaultAgent: PropertyAgent = {
  name: '99 Hectare Advisor Desk',
  agency: '99 HECTARES Verified Desk',
  role: 'Certified Property Advisor',
  phone: '',
  whatsapp: '',
  rating: 4.8,
  reviewsCount: 84,
  activeListings: 128,
  propertiesListed: 128,
  responseTime: 'Within 15 mins',
  avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80',
  verified: true,
};

export const AgentCard: React.FC<AgentCardProps> = ({ property, onSendEnquiry }) => {
  const agent: PropertyAgent = property.agent || defaultAgent;
  const officialContactReady = hasOfficialInquiryContact();

  const handleCall = () => {
    openOfficialCall();
  };

  const handleWhatsApp = () => {
    openOfficialWhatsApp(property.title, property.id);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm mb-8" data-purpose="agent-profile-card">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Listed By {agent.role}
        </span>
        {agent.verified && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
            <ShieldCheck className="w-3.5 h-3.5" />
            Verified Advisor
          </span>
        )}
      </div>

      {/* Agent Avatar & Info */}
      <div className="flex items-start gap-4 my-5">
        <div className="relative">
          <img
            src={agent.avatar}
            alt={agent.name}
            className="w-16 h-16 rounded-2xl object-cover border-2 border-white shadow-md ring-2 ring-slate-100"
            referrerPolicy="no-referrer"
          />
          <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-white" title="Online now">
            <CheckCircle2 className="w-3.5 h-3.5" />
          </span>
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-bold text-slate-900 truncate">
            {agent.name}
          </h3>
          <p className="text-xs text-slate-600 font-medium truncate">
            {agent.agency}
          </p>

          <div className="flex items-center gap-3 mt-1.5 text-xs">
            <div className="flex items-center gap-1 font-bold text-slate-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 text-[11px]">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span>{agent.rating.toFixed(1)}</span>
              <span className="text-slate-500 font-normal">({agent.reviewsCount})</span>
            </div>
            <span className="text-slate-500 text-xs font-medium">
              {agent.propertiesListed} Properties Listed
            </span>
          </div>
        </div>
      </div>

      {/* Response time badge */}
      <div className="mb-5 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs text-slate-600">
        <span className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-blue-600" />
          Response Time:
        </span>
        <span className="font-semibold text-slate-800">{agent.responseTime}</span>
      </div>

      {/* Action Buttons */}
      <div className="space-y-2.5">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={handleCall}
            disabled={!officialContactReady}
            id="btn-agent-call"
            title={officialContactReady ? 'Call 99 Hectare Inquiry Desk' : 'Official helpline number not configured yet'}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold shadow-xs transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Phone className="w-4 h-4 text-emerald-600" />
            <span>Call Inquiry Desk</span>
          </button>

          <button
            onClick={handleWhatsApp}
            disabled={!officialContactReady}
            id="btn-agent-whatsapp"
            title={officialContactReady ? 'WhatsApp 99 Hectare Inquiry Desk' : 'Official WhatsApp number not configured yet'}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100/80 text-emerald-800 text-xs font-semibold shadow-xs transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <MessageCircle className="w-4 h-4 text-emerald-600" />
            <span>WhatsApp</span>
          </button>
        </div>

        <button
          onClick={onSendEnquiry}
          id="btn-agent-send-enquiry"
          className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition-all active:scale-[0.99]"
        >
          <Send className="w-4 h-4" />
          <span>Send Enquiry</span>
        </button>
      </div>
    </div>
  );
};
