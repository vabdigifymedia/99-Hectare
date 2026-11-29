import React, { useEffect, useState } from 'react';
import { 
  MapPin, 
  TrendingUp, 
  Building2, 
  Car, 
  School, 
  ShieldCheck, 
  ArrowRight, 
  ChevronRight, 
  Home,
  CheckCircle2
} from 'lucide-react';
import { MarketplaceProperty, MarketplaceProject } from '../../types/marketplace';
import { propertiesService, projectsService, locationsService } from '../../api';
import { mapPropertyResponseToMarketplace, mapProjectResponseToMarketplace } from '../../utils/propertyAdapter';

interface LocationDetailPageProps {
  slug: string | null;
  onNavigateRoute: (path: string, params?: Record<string, string>) => void;
  onNavigateHome: () => void;
}

interface LocationProfile {
  name: string;
  state: string;
  avgPrice: string;
  yoyGrowth: string;
  tagline: string;
  overview: string;
  highlights: string[];
  image: string;
}

const LOCATIONS_DATA: Record<string, LocationProfile> = {
  'gurgaon': {
    name: 'Gurgaon (Gurugram)',
    state: 'Haryana / NCR',
    avgPrice: '₹ 8,450 / sq.ft',
    yoyGrowth: '+6.2% YoY',
    tagline: 'Millennium City & Northern India’s Corporate Epicenter',
    overview: 'Gurgaon is one of India’s premier financial and technological powerhouses. Boasting Fortune 500 headquarters along CyberCity and Golf Course Road, world-class golf courses, rapid metro networks and ultra-luxury high-rises.',
    highlights: [
      'Rapid Metro & Delhi Metro Yellow Line connectivity',
      'Direct signal-free connectivity to IGI Airport Terminal 3',
      'Home to top international schools & multi-specialty hospitals (Medanta, Fortis)',
      'Dwarka Expressway & Delhi-Mumbai Expressway connectivity hubs'
    ],
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80'
  },
  'mumbai': {
    name: 'Mumbai',
    state: 'Maharashtra',
    avgPrice: '₹ 22,300 / sq.ft',
    yoyGrowth: '+4.8% YoY',
    tagline: 'Financial Capital of India & Coastal Luxury Metropolis',
    overview: 'Mumbai commands the highest real estate valuations in India, underpinned by scarce island landmass, coastal infrastructure projects (Mumbai Trans Harbour Link, Coastal Road) and high-density financial districts.',
    highlights: [
      'Atal Setu (MTHL) linking South Mumbai to Navi Mumbai in 20 minutes',
      'Aqua Line Metro 3 subterranean connectivity',
      'Bandra-Kurla Complex (BKC) and Lower Parel corporate hubs',
      'Unmatched lifestyle & marine promenade residences'
    ],
    image: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1200&q=80'
  },
  'bangalore': {
    name: 'Bangalore (Bengaluru)',
    state: 'Karnataka',
    avgPrice: '₹ 9,200 / sq.ft',
    yoyGrowth: '+7.1% YoY',
    tagline: 'Silicon Valley of India & Garden City',
    overview: 'Driven by deep tech clusters, global captive centers (GCCs) and startup unicorns, Bangalore demonstrates the highest sustained rental yields and rapid capital appreciation along Outer Ring Road and Whitefield.',
    highlights: [
      'Namma Metro Phase 2 connecting Airport & Electronic City',
      'High rental yield corridor (3.8% – 4.5% gross yield)',
      'Major tech parks: Manyata, Ecospace, Prestige Tech Park',
      'Cosmopolitan micro-markets in Indiranagar, Koramangala & Sarjapur'
    ],
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'
  },
  'noida': {
    name: 'Noida & Greater Noida',
    state: 'Uttar Pradesh / NCR',
    avgPrice: '₹ 6,850 / sq.ft',
    yoyGrowth: '+5.4% YoY',
    tagline: 'Planned Expressway Corridors & Jewar International Airport',
    overview: 'Noida offers planned sector layouts, broad green boulevards and high-speed expressway corridors. With the upcoming Noida International Airport at Jewar, the region has attracted multi-billion-dollar investments.',
    highlights: [
      'Noida-Greater Noida Expressway corporate corridor',
      'Upcoming Jewar International Airport & Yamuna Expressway industrial zone',
      'Direct Aqua Line & Blue Line Metro connectivity to Delhi',
      'Spacious plotted layouts & integrated township developments'
    ],
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80'
  }
};

export const LocationDetailPage: React.FC<LocationDetailPageProps> = ({
  slug,
  onNavigateRoute,
  onNavigateHome
}) => {
  const [cityProperties, setCityProperties] = useState<MarketplaceProperty[]>([]);
  const [cityProjects, setCityProjects] = useState<MarketplaceProject[]>([]);
  const [totalCityProperties, setTotalCityProperties] = useState<number>(0);

  const cleanSlug = (slug || 'gurgaon').toLowerCase();
  const matchedKey = Object.keys(LOCATIONS_DATA).find(k => cleanSlug.includes(k) || k.includes(cleanSlug)) || 'gurgaon';
  const location = LOCATIONS_DATA[matchedKey];

  useEffect(() => {
    let active = true;
    window.scrollTo({ top: 0, behavior: 'instant' });

    async function loadCityData() {
      try {
        const [citiesRes, propsRes] = await Promise.all([
          locationsService.listCities().catch(() => null),
          propertiesService.list({ city: matchedKey, page: 1, page_size: 6 }).catch(() => null),
        ]);
        if (!active) return;

        if (propsRes?.data) {
          setCityProperties(propsRes.data.map(mapPropertyResponseToMarketplace));
          setTotalCityProperties(propsRes.total || propsRes.data.length);
        }

        const matchedCity = (citiesRes?.data || []).find(
          (c) =>
            c.name.toLowerCase().includes(matchedKey) ||
            (matchedKey === 'gurgaon' && c.name.toLowerCase().includes('gurugram')) ||
            (matchedKey === 'bangalore' && c.name.toLowerCase().includes('bengaluru'))
        );

        if (matchedCity) {
          const projRes = await projectsService.list({ city_id: matchedCity.id, page: 1, page_size: 6 }).catch(() => null);
          if (active && projRes?.data) {
            setCityProjects(projRes.data.map((p) => mapProjectResponseToMarketplace(p)));
          }
        }
      } catch {
        // Keep empty list on error
      }
    }

    loadCityData();
    return () => {
      active = false;
    };
  }, [slug, matchedKey]);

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
            <button onClick={() => onNavigateRoute('/buy')} className="hover:text-blue-600 transition">
              Locations
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-900 font-semibold">{location.name}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        
        {/* Hero Banner */}
        <div className="relative rounded-3xl overflow-hidden shadow-xl mb-8 min-h-[300px] flex items-end p-6 sm:p-10 text-white bg-slate-950">
          <img
            src={location.image}
            alt={location.name}
            className="absolute inset-0 w-full h-full object-cover opacity-40 filter brightness-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent"></div>

          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/40 text-blue-300 text-xs font-semibold mb-3 backdrop-blur-md">
              <MapPin className="w-3.5 h-3.5" />
              <span>{location.state}</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-white tracking-tight">
              {location.name}
            </h1>
            <p className="text-sm sm:text-base text-slate-200 mt-2 font-light">
              {location.tagline}
            </p>
          </div>
        </div>

        {/* 3 Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
            <span className="text-xs text-slate-400 font-medium block">Average Capital Benchmark</span>
            <div className="text-2xl font-bold text-slate-900 font-mono mt-1">{location.avgPrice}</div>
            <span className="text-[11px] text-emerald-600 font-semibold mt-0.5 block">{location.yoyGrowth}</span>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
            <span className="text-xs text-slate-400 font-medium block">Properties on 99 Hectares</span>
            <div className="text-2xl font-bold text-slate-900 font-mono mt-1">{totalCityProperties} Listed</div>
            <span className="text-[11px] text-blue-600 font-medium mt-0.5 block">100% RERA Verified</span>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
            <span className="text-xs text-slate-400 font-medium block">Locality Insights &amp; Guide</span>
            <div className="text-base font-bold text-slate-900 mt-1">Read Market Intelligence</div>
            <button
              onClick={() => onNavigateRoute('/insights/locality-guides')}
              className="text-xs text-blue-600 font-bold hover:underline flex items-center gap-1 mt-1 cursor-pointer"
            >
              <span>View Locality Guide</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Locality Overview & Connectivity */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm mb-12">
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 mb-4">
            Locality &amp; Infrastructure Overview
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed mb-6">
            {location.overview}
          </p>

          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            Key Connectivity &amp; Civic Amenities
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {location.highlights.map((hl, i) => (
              <div key={i} className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span className="text-xs font-medium text-slate-800">{hl}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Properties in this City */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900">
                Featured Properties in {location.name}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Ready to move apartments, penthouses, and signature villas.
              </p>
            </div>
            <button
              onClick={() => onNavigateRoute('/buy', { location: matchedKey })}
              className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>View all ({totalCityProperties})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cityProperties.slice(0, 3).map((prop) => (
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
