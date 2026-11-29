import React, { useEffect, useState } from 'react';
import { 
  Building2, 
  MapPin, 
  Award, 
  Calendar, 
  CheckCircle2, 
  ArrowLeft, 
  ArrowRight, 
  PhoneCall, 
  ChevronRight, 
  Home,
  ShieldCheck
} from 'lucide-react';
import { MarketplaceProject } from '../../types/marketplace';
import {
  buildersService,
  projectsService,
  locationsService,
  BuilderResponse,
} from '../../api';
import { mapProjectResponseToMarketplace } from '../../utils/propertyAdapter';

interface BuilderDetailPageProps {
  slug: string | null;
  onNavigateRoute: (path: string, params?: Record<string, string>) => void;
  onNavigateHome: () => void;
}

interface BuilderInfo {
  name: string;
  slug: string;
  founded: string;
  hq: string;
  totalProjects: number;
  ongoingProjects: number;
  deliveredSqFt: string;
  tagline: string;
  about: string;
  logo: string;
}

const BUILDER_PROFILES: Record<string, BuilderInfo> = {
  'dlf': {
    name: 'DLF',
    slug: 'dlf',
    founded: '1946',
    hq: 'New Delhi / Gurgaon',
    totalProjects: 140,
    ongoingProjects: 18,
    deliveredSqFt: '330+ Million sq.ft',
    tagline: 'Building India for over 75 years',
    about: 'DLF has a track record of sustained growth, customer satisfaction, and innovation. DLF has built some of the most iconic luxury residential and commercial developments including DLF CyberCity, Golf Course Road, and DLF Phase communities.',
    logo: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=400&q=80'
  },
  'godrej-properties': {
    name: 'Godrej Properties',
    slug: 'godrej-properties',
    founded: '1990',
    hq: 'Mumbai, Maharashtra',
    totalProjects: 95,
    ongoingProjects: 24,
    deliveredSqFt: '190+ Million sq.ft',
    tagline: 'Brighter Living with 127-year trust legacy',
    about: 'Godrej Properties combines the Godrej Group philosophy of innovation, sustainability, and excellence to the real estate industry. Each development combines a legacy of excellence with contemporary design and technology.',
    logo: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=400&q=80'
  },
  'm3m-group': {
    name: 'M3M Group',
    slug: 'm3m-group',
    founded: '2010',
    hq: 'Gurgaon, Haryana',
    totalProjects: 55,
    ongoingProjects: 14,
    deliveredSqFt: '85+ Million sq.ft',
    tagline: 'Magnificence in the Trinity of Men, Materials & Money',
    about: 'M3M is one of the fastest growing luxury developers in India, known for introducing international architecture, luxury golf-themed residences and experiential retail formats across Millennium City Gurgaon.',
    logo: 'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=400&q=80'
  },
  'tata-housing': {
    name: 'Tata Housing',
    slug: 'tata-housing',
    founded: '1984',
    hq: 'Mumbai, Maharashtra',
    totalProjects: 70,
    ongoingProjects: 12,
    deliveredSqFt: '120+ Million sq.ft',
    tagline: 'Leadership with Trust',
    about: 'Tata Housing is closely associated with the trusted Tata ethos, delivering premium and luxury residential projects adhering to highest structural durability, sustainability standards, and transparent governance.',
    logo: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=400&q=80'
  }
};

export const BuilderDetailPage: React.FC<BuilderDetailPageProps> = ({
  slug,
  onNavigateRoute,
  onNavigateHome
}) => {
  const [apiBuilder, setApiBuilder] = useState<BuilderResponse | null>(null);
  const [associatedProjects, setAssociatedProjects] = useState<MarketplaceProject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    window.scrollTo({ top: 0, behavior: 'instant' });
    setLoading(true);

    async function loadBuilder() {
      try {
        let matched: BuilderResponse | null = null;
        const builderId = Number(slug);
        if (!isNaN(builderId) && builderId > 0) {
          const res = await buildersService.get(builderId);
          matched = res?.data || null;
        } else {
          const listRes = await buildersService.list({ page_size: 50 });
          const cleanSlug = (slug || '').toLowerCase();
          const builders = listRes?.data || [];
          matched =
            builders.find(
              (b) =>
                b.company_name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === cleanSlug ||
                cleanSlug.includes(b.company_name.toLowerCase().split(' ')[0]) ||
                b.company_name.toLowerCase().includes(cleanSlug.split('-')[0])
            ) || builders[0] || null;
        }

        if (!active) return;
        setApiBuilder(matched);

        if (matched) {
          const [projRes, citiesRes, locRes] = await Promise.all([
            projectsService.list({ builder_id: matched.id, page_size: 20 }),
            locationsService.listCities().catch(() => null),
            locationsService.listLocalities().catch(() => null),
          ]);
          if (!active) return;
          const citiesMap = citiesRes?.data ? new Map(citiesRes.data.map((c) => [c.id, c])) : new Map();
          const localitiesMap = locRes?.data ? new Map(locRes.data.map((l) => [l.id, l])) : new Map();
          const buildersMap = new Map([[matched.id, matched]]);
          setAssociatedProjects(
            (projRes?.data || []).map((p) =>
              mapProjectResponseToMarketplace(p, { cities: citiesMap, localities: localitiesMap, builders: buildersMap })
            )
          );
        }
      } catch {
        if (active) setApiBuilder(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadBuilder();
    return () => {
      active = false;
    };
  }, [slug]);

  const cleanSlug = (slug || 'dlf').toLowerCase();
  const matchedKey = Object.keys(BUILDER_PROFILES).find(k => cleanSlug.includes(k) || k.includes(cleanSlug)) || 'dlf';
  const fallbackBuilder = BUILDER_PROFILES[matchedKey];

  const builder: BuilderInfo = apiBuilder ? {
    name: apiBuilder.company_name,
    slug: String(apiBuilder.id),
    founded: apiBuilder.established_year ? String(apiBuilder.established_year) : '1995',
    hq: 'India',
    totalProjects: associatedProjects.length || apiBuilder.projects_count || 1,
    ongoingProjects: associatedProjects.filter((p) => p.status === 'Under Construction').length,
    deliveredSqFt: '50+ Million sq.ft',
    tagline: apiBuilder.rera_registration_number ? `RERA: ${apiBuilder.rera_registration_number}` : 'Verified Institutional Developer',
    about: apiBuilder.description || `${apiBuilder.company_name} is a verified real estate developer on 99 Hectares.`,
    logo: apiBuilder.logo || fallbackBuilder.logo,
  } : fallbackBuilder;

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 bg-[#f8fafc]">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mb-3" />
        <p className="text-xs text-slate-500 font-medium">Loading developer profile...</p>
      </div>
    );
  }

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
            <button onClick={() => onNavigateRoute('/projects')} className="hover:text-blue-600 transition">
              Builders
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-900 font-semibold">{builder.name}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        
        {/* Builder Header Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm mb-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-slate-100">
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 rounded-2xl bg-blue-50 border border-blue-100 overflow-hidden shrink-0 flex items-center justify-center p-2 shadow-sm">
                <Building2 className="w-10 h-10 text-blue-600" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
                    {builder.name}
                  </h1>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    Verified Developer
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1 italic">
                  "{builder.tagline}"
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  HQ: {builder.hq} • Established {builder.founded}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => onNavigateRoute('/projects', { builder: builder.name })}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition cursor-pointer"
              >
                Explore Projects
              </button>
            </div>
          </div>

          {/* Builder Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 text-center sm:text-left">
            <div>
              <span className="text-xs text-slate-400 font-medium block">Total Projects</span>
              <span className="text-xl sm:text-2xl font-bold text-slate-900 font-mono mt-0.5 block">
                {builder.totalProjects}+
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-400 font-medium block">Ongoing / Under Construction</span>
              <span className="text-xl sm:text-2xl font-bold text-slate-900 font-mono mt-0.5 block">
                {builder.ongoingProjects}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-400 font-medium block">Delivered Area</span>
              <span className="text-xl sm:text-2xl font-bold text-slate-900 font-mono mt-0.5 block">
                {builder.deliveredSqFt}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-400 font-medium block">Years of Legacy</span>
              <span className="text-xl sm:text-2xl font-bold text-slate-900 font-mono mt-0.5 block">
                {2026 - parseInt(builder.founded)} Years
              </span>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              About the Developer
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed max-w-4xl">
              {builder.about}
            </p>
          </div>
        </div>

        {/* Associated Projects Section */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900">
                Projects by {builder.name}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                RERA registered residential towers and commercial hubs.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {associatedProjects.map((proj) => (
              <div
                key={proj.id}
                onClick={() => onNavigateRoute(`/projects/${proj.slug}`)}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="h-48 relative overflow-hidden bg-slate-100">
                    <img
                      src={proj.image}
                      alt={proj.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <span className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-sm text-white font-semibold text-[10px] px-2.5 py-1 rounded-full">
                      {proj.status}
                    </span>
                  </div>

                  <div className="p-5">
                    <span className="text-base font-bold text-slate-900 font-mono block mb-1">
                      {proj.priceRange}
                    </span>
                    <h3 className="font-bold text-slate-900 text-sm line-clamp-1">
                      {proj.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-1 line-clamp-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{proj.location}</span>
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500">Possession: {proj.possession}</span>
                  <span className="font-bold text-blue-600 flex items-center gap-1 group-hover:translate-x-1 transition">
                    View Project <ArrowRight className="w-3.5 h-3.5" />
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
