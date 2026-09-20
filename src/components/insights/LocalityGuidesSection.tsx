import React from 'react';
import { ArrowRight, MapPin, Building, TrendingUp } from 'lucide-react';

export interface LocalityCardData {
  name: string;
  state: string;
  image: string;
  description: string;
  propertyCount: string;
  averagePrice: string;
  growth: string;
  queryParam: string;
}

const LOCALITIES: LocalityCardData[] = [
  {
    name: 'Gurgaon',
    state: 'Haryana',
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80',
    description: 'Corporate powerhouse along Golf Course Ext & Dwarka Expressway with luxury high-rises.',
    propertyCount: '2,840+ Properties',
    averagePrice: '₹8,450 / sq.ft',
    growth: '+6.2% YoY',
    queryParam: 'gurgaon'
  },
  {
    name: 'Noida',
    state: 'Uttar Pradesh',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
    description: 'Low-density green sectors, modern expressway infrastructure, and Jewar Airport connectivity.',
    propertyCount: '1,920+ Properties',
    averagePrice: '₹6,850 / sq.ft',
    growth: '+5.4% YoY',
    queryParam: 'noida'
  },
  {
    name: 'Delhi',
    state: 'National Capital Territory',
    image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=800&q=80',
    description: 'Prestigious heritage addresses, South Delhi builder floors, and prime central enclaves.',
    propertyCount: '1,450+ Properties',
    averagePrice: '₹14,200 / sq.ft',
    growth: '+4.2% YoY',
    queryParam: 'delhi'
  },
  {
    name: 'Mumbai',
    state: 'Maharashtra',
    image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=800&q=80',
    description: 'Iconic sea-facing high-rises, commercial financial headquarters, and high capital liquidity.',
    propertyCount: '3,100+ Properties',
    averagePrice: '₹22,300 / sq.ft',
    growth: '+4.8% YoY',
    queryParam: 'mumbai'
  },
  {
    name: 'Bangalore',
    state: 'Karnataka',
    image: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=800&q=80',
    description: 'India’s Silicon Valley tech corridors with robust rental yields and premium villa communities.',
    propertyCount: '3,450+ Properties',
    averagePrice: '₹9,200 / sq.ft',
    growth: '+7.1% YoY',
    queryParam: 'bangalore'
  },
  {
    name: 'Pune',
    state: 'Maharashtra',
    image: 'https://images.unsplash.com/photo-1582407947304-fd86f028f716?auto=format&fit=crop&w=800&q=80',
    description: 'Dual automotive and software corridors with pleasant weather and thriving educational campuses.',
    propertyCount: '1,680+ Properties',
    averagePrice: '₹7,100 / sq.ft',
    growth: '+5.9% YoY',
    queryParam: 'pune'
  },
  {
    name: 'Hyderabad',
    state: 'Telangana',
    image: 'https://images.unsplash.com/photo-1605146769289-440113cc3d00?auto=format&fit=crop&w=800&q=80',
    description: 'Expansive wide-road master plans, Kokapet Neopolis high-rises, and booming IT investments.',
    propertyCount: '2,210+ Properties',
    averagePrice: '₹7,900 / sq.ft',
    growth: '+6.8% YoY',
    queryParam: 'hyderabad'
  },
  {
    name: 'Jaipur',
    state: 'Rajasthan',
    image: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=800&q=80',
    description: 'Expressway access to Delhi-NCR, expanding tech parks, and serene gated villa communities.',
    propertyCount: '890+ Properties',
    averagePrice: '₹4,600 / sq.ft',
    growth: '+6.0% YoY',
    queryParam: 'jaipur'
  },
];

interface LocalityGuidesSectionProps {
  onSelectLocality: (locality: LocalityCardData) => void;
}

export const LocalityGuidesSection: React.FC<LocalityGuidesSectionProps> = ({
  onSelectLocality
}) => {
  return (
    <section className="py-16 sm:py-24 bg-slate-50 border-b border-slate-200" data-purpose="locality-guides-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4 pb-4 border-b border-slate-200">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">
              <MapPin className="w-3.5 h-3.5" />
              <span>REGIONAL REAL ESTATE BRIEFINGS</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              Explore Localities
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-1.5 max-w-xl">
              Micro-market fundamentals, connectivity advantages, and price benchmarks across India’s primary metro cities.
            </p>
          </div>
        </div>

        {/* 8 Location Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {LOCALITIES.map((loc) => (
            <div
              key={loc.name}
              onClick={() => onSelectLocality(loc)}
              className="group flex flex-col bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:border-slate-300 transition-all duration-300 cursor-pointer"
            >
              {/* Card Image */}
              <div className="relative h-44 overflow-hidden bg-slate-900">
                <img
                  src={loc.image}
                  alt={loc.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                <div className="absolute top-3 right-3">
                  <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-500 text-white shadow">
                    {loc.growth}
                  </span>
                </div>

                <div className="absolute bottom-3 left-4 text-white">
                  <h3 className="font-serif text-xl font-bold">{loc.name}</h3>
                  <span className="text-xs text-slate-200 font-light">{loc.state}</span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-4 line-clamp-2">
                  {loc.description}
                </p>

                <div className="space-y-2 pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Live Inventory:</span>
                    <span className="font-semibold text-slate-800">{loc.propertyCount}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Average Price:</span>
                    <span className="font-bold text-slate-900 font-mono">{loc.averagePrice}</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-600 group-hover:text-blue-800 group-hover:translate-x-0.5 transition-all inline-flex items-center gap-1">
                    <span>Explore Guide</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>

              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
