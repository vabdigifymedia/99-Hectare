import React, { useEffect } from 'react';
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
import { MARKETPLACE_PROPERTIES } from '../../data/marketplaceData';
import { agentsService, AgentResponse } from '../../api';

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
  const [apiAgent, setApiAgent] = React.useState<AgentResponse | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    const agentId = Number(slug);
    if (!isNaN(agentId) && agentId > 0) {
      agentsService
        .get(agentId)
        .then((res) => {
          if (res?.data) {
            setApiAgent(res.data);
          }
        })
        .catch(() => {});
    }
  }, [slug]);

  const agentName = apiAgent?.agency_name || 'Rohit Malhotra';
  const agency = apiAgent?.agency_name || 'Horizon Luxury Advisory Partners';
  const reraId = apiAgent?.rera_registration_number || 'HRERA-PKL-GGM-AGN-0892';
  const phone = apiAgent?.phone || '+91 98111 22334';
  const whatsapp = apiAgent?.phone || '+91 98111 22334';

  const agentProperties = MARKETPLACE_PROPERTIES.slice(0, 3);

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
                src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80"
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
              <a
                href={`tel:${phone}`}
                className="flex-1 md:flex-none px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-sm transition"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Call Agent</span>
              </a>
              <a
                href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 md:flex-none px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-sm transition"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 text-center sm:text-left">
            <div>
              <span className="text-xs text-slate-400 font-medium block">Rating &amp; Reviews</span>
              <div className="flex items-center justify-center sm:justify-start gap-1 mt-0.5">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span className="text-xl font-bold text-slate-900 font-mono">4.9</span>
                <span className="text-xs text-slate-400">(42 reviews)</span>
              </div>
            </div>
            <div>
              <span className="text-xs text-slate-400 font-medium block">Active Listings</span>
              <span className="text-xl font-bold text-slate-900 font-mono mt-0.5 block">14 Properties</span>
            </div>
            <div>
              <span className="text-xs text-slate-400 font-medium block">Advisory Experience</span>
              <span className="text-xl font-bold text-slate-900 font-mono mt-0.5 block">12+ Years</span>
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
