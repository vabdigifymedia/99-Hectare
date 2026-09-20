import React from 'react';
import { ArrowRight, TrendingUp, Building2, Briefcase, Trees, Percent, LineChart } from 'lucide-react';

export interface InvestmentCardItem {
  id: string;
  title: string;
  category: string;
  explanation: string;
  metrics: string;
  icon: React.ElementType;
  slug?: string;
}

const INVESTMENT_CARDS: InvestmentCardItem[] = [
  {
    id: 'inv-1',
    title: 'Residential Investment',
    category: 'High Liquidity & End-User Demand',
    explanation: 'Focus on 3 BHK high-rises in Tier-1 employment corridors with established schools and Metro connectivity for reliable capital gains.',
    metrics: 'Expected ROI: 8% – 12% p.a.',
    icon: Building2,
    slug: 'gurgaon-real-estate-market-what-buyers-should-know-in-2026'
  },
  {
    id: 'inv-2',
    title: 'Commercial Investment',
    category: 'Institutional Cash Flow',
    explanation: 'Grade-A office suites and retail SCO plots leased to MNCs with 9-year institutional lock-ins and periodic rental escalations.',
    metrics: 'Gross Yields: 7.5% – 9.2%',
    icon: Briefcase,
    slug: 'commercial-vs-residential-real-estate-investment-guide'
  },
  {
    id: 'inv-3',
    title: 'Land Investment',
    category: 'Maximum Capital Appreciation',
    explanation: 'Freehold plots along upcoming expressway junctions. High capital multiplier with zero depreciation and low holding costs.',
    metrics: 'Historical CAGR: 14% – 18%',
    icon: Trees,
    slug: 'land-investment-fundamentals-title-search-zoning-appreciation'
  },
  {
    id: 'inv-4',
    title: 'Rental Yield Strategies',
    category: 'Active Monthly Income',
    explanation: 'Turnkey executive furnishing, co-living conversions, and dual-key layouts that turn 2.8% base yields into 5.2% net dividends.',
    metrics: 'Cash-on-Cash Return: 5.5%+',
    icon: Percent,
    slug: 'rental-yield-maximization-how-to-earn-5-percent-plus-in-metro-cities'
  },
  {
    id: 'inv-5',
    title: 'Capital Appreciation Science',
    category: 'Infrastructure-Led Growth',
    explanation: 'Analyzing municipal master plans, metro extensions, and aerotropolis investments to enter corridors 2 years ahead of retail crowds.',
    metrics: 'Benchmark Horizon: 5-7 Years',
    icon: LineChart,
    slug: '5-emerging-residential-hotspots-in-ncr'
  }
];

interface InvestmentSectionProps {
  onSelectInvestmentCard: (card: InvestmentCardItem) => void;
}

export const InvestmentSection: React.FC<InvestmentSectionProps> = ({
  onSelectInvestmentCard
}) => {
  return (
    <section className="py-16 sm:py-24 bg-white text-slate-900 border-b border-slate-200" data-purpose="investment-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold tracking-wider uppercase mb-3">
            <TrendingUp className="w-3.5 h-3.5 text-amber-600" />
            <span>PORTFOLIO ALLOCATION & CAPITAL GROWTH</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900">
            Investing in Real Estate
          </h2>
          <p className="text-slate-600 text-sm sm:text-base mt-2 font-light max-w-2xl">
            Explore the fundamentals behind property investment decisions across residential, commercial, and land asset classes.
          </p>
        </div>

        {/* 5 Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {INVESTMENT_CARDS.map((item, idx) => {
            const Icon = item.icon;
            const isWide = idx === 0;
            return (
              <div
                key={item.id}
                onClick={() => onSelectInvestmentCard(item)}
                className={`p-7 rounded-2xl bg-[#f8fafc] border border-slate-200 hover:border-blue-400 hover:shadow-lg transition-all duration-300 flex flex-col justify-between group cursor-pointer ${
                  isWide ? 'md:col-span-2 lg:col-span-1' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {item.metrics}
                    </span>
                  </div>

                  <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold block mb-1">
                    {item.category}
                  </span>

                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors mb-3">
                    {item.title}
                  </h3>

                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-6 font-light">
                    {item.explanation}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-200/80 flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-600 group-hover:text-blue-700 inline-flex items-center gap-1.5">
                    <span>Read Guide</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
