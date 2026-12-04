import React, { useEffect, useState } from 'react';
import { 
  Building2, 
  MapPin, 
  PhoneCall, 
  MessageSquare, 
  ShieldCheck, 
  Star, 
  Clock, 
  Award, 
  ArrowRight, 
  ChevronRight, 
  Home
} from 'lucide-react';
import { MarketplaceProperty } from '../../types/marketplace';
import { agentsService, AgentResponse } from '../../api';
import { mapPropertyResponseToMarketplace } from '../../utils/propertyAdapter';
import {
  useOfficialInquiryContact,
} from '../../utils/officialContact';

interface AgentDetailPageProps {
  slug: string | null;
  onNavigateRoute: (path: string, params?: Record<string, string>) => void;
  onNavigateHome: () => void;
}

export const AgentDetailPage: React.FC<AgentDetailPageProps> = ({
  slug,
  onNavigateRoute,
  onNavigateHome
}) => {
  const [apiAgent, setApiAgent] = useState<AgentResponse | null>(null);
  const [agentProperties, setAgentProperties] = useState<MarketplaceProperty[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    window.scrollTo({ top: 0, behavior: 'instant' });
    setLoading(true);

    async function loadAgent() {
      try {
        let matched: AgentResponse | null = null;
        const agentId = Number(slug);
        if (!isNaN(agentId) && agentId > 0) {
          const res = await agentsService.get(agentId);
          matched = res?.data || null;
        } else {
          const listRes = await agentsService.list({ page_size: 50 });
          const cleanSlug = (slug || '').toLowerCase();
          const agents = listRes?.data || [];
          matched =
            agents.find(
              (a) =>
                (a.agency_name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-') === cleanSlug ||
                (a.agency_name || '').toLowerCase().includes(cleanSlug.split('-')[0])
            ) || agents[0] || null;
        }

        if (!active) return;
        setApiAgent(matched);

        if (matched) {
          const propsRes = await agentsService.listProperties(matched.id, { page: 1, page_size: 12 }).catch(() => null);
          if (active && propsRes?.data) {
            setAgentProperties(propsRes.data.map(mapPropertyResponseToMarketplace));
          }
        }
      } catch {
        if (active) setApiAgent(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAgent();
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 bg-[#f8fafc]">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mb-3" />
        <p className="text-xs text-slate-500 font-medium">Loading advisor profile...</p>
      </div>
    );
  }

  const agentName = apiAgent?.user?.full_name || apiAgent?.agency_name || 'Verified Advisor';
  const agency = apiAgent?.agency_name || '99 HECTARES Partner Advisory';
  const reraId = apiAgent?.rera_registration_number || 'RERA Verified';
  const {
    phone: officialPhone,
    isReady: officialContactReady,
    openCall: openOfficialCall,
    openWhatsApp: openOfficialWhatsApp,
  } = useOfficialInquiryContact();
  const activeCount = apiAgent?.active_listings_count ?? agentProperties.length;
  const experience = apiAgent?.experience_years ?? 5;
  const rating = apiAgent?.rating ?? 4.8;
  const reviewsCount = apiAgent?.reviews_count ?? 0;

  return (
    <div className="bg-[#f8fafc] min-h-screen pb-16">
      
      {/* Breadcrumbs */}
      <div className="bg-white border-b border-slate-200 py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center space-x-2 text-xs text-slate-500 font-medium">
            <button onClick={onNavigateHome} className="hover:text-blue-600 transition flex items-center gap-1">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-500">Agents</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-900 font-semibold">{agentName}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        
        {/* Profile Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm mb-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-slate-100">
            <div className="flex items-center gap-5">
              <img
                src={apiAgent?.profile_image || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80'}
                alt={agentName}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover shadow-md"
              />
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
                    {agentName}
                  </h1>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    Verified Partner
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium">
                  Senior Real Estate Advisor at {agency}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  RERA License: <strong className="text-slate-700 font-mono">{reraId}</strong>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 self-stretch md:self-auto">
              <button
                type="button"
                disabled={!officialContactReady}
                onClick={() => openOfficialCall()}
                title={officialContactReady ? 'Call 99 Hectare Inquiry Desk' : 'Official helpline number not configured yet'}
                className="flex-1 md:flex-none px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-45 disabled:cursor-not-allowed text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>{officialContactReady && officialPhone ? `Call ${officialPhone}` : 'Call Inquiry Desk'}</span>
              </button>
              <button
                type="button"
                disabled={!officialContactReady}
                onClick={() => openOfficialWhatsApp(agentName, apiAgent?.id)}
                title={officialContactReady ? 'WhatsApp 99 Hectare Inquiry Desk' : 'Official WhatsApp number not configured yet'}
                className="flex-1 md:flex-none px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 disabled:cursor-not-allowed text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </button>
            </div>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 text-center sm:text-left">
            <div>
              <span className="text-xs text-slate-400 font-medium block">Rating &amp; Reviews</span>
              <div className="flex items-center justify-center sm:justify-start gap-1 mt-0.5">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span className="text-xl font-bold text-slate-900 font-mono">{rating.toFixed(1)}</span>
                <span className="text-xs text-slate-400">({reviewsCount} reviews)</span>
              </div>
            </div>
            <div>
              <span className="text-xs text-slate-400 font-medium block">Active Listings</span>
              <span className="text-xl font-bold text-slate-900 font-mono mt-0.5 block">{activeCount} Properties</span>
            </div>
            <div>
              <span className="text-xs text-slate-400 font-medium block">Advisory Experience</span>
              <span className="text-xl font-bold text-slate-900 font-mono mt-0.5 block">{experience}+ Years</span>
            </div>
            <div>
              <span className="text-xs text-slate-400 font-medium block">Average Response Time</span>
              <span className="text-xl font-bold text-emerald-600 font-mono mt-0.5 block">&lt; 15 mins</span>
            </div>
          </div>
        </div>

        {/* Listings by Agent */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900">
                Exclusive Listings by {agentName}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Direct authorized mandates across Gurgaon &amp; South Delhi.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {agentProperties.map((prop) => (
              <div
                key={prop.id}
                onClick={() => onNavigateRoute(`/property/${prop.slug}`)}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="h-48 relative overflow-hidden bg-slate-100">
                    <img
                      src={prop.images[0]}
                      alt={prop.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <span className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-sm text-white font-semibold text-[10px] px-2.5 py-1 rounded-full">
                      {prop.propertyType}
                    </span>
                  </div>

                  <div className="p-5">
                    <span className="text-base font-bold text-slate-900 font-mono block mb-1">
                      {prop.priceDisplay}
                    </span>
                    <h3 className="font-bold text-slate-900 text-sm line-clamp-1">
                      {prop.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-1 line-clamp-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{prop.location}</span>
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500">{prop.bhk} • {prop.areaDisplay}</span>
                  <span className="font-bold text-blue-600 flex items-center gap-1 group-hover:translate-x-1 transition">
                    View Details <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
