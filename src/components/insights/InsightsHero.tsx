import React from 'react';
import { Search, TrendingUp, BookOpen, Compass, ShieldCheck } from 'lucide-react';

interface InsightsHeroProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeCategory: string;
  totalArticlesCount: number;
}

export const InsightsHero: React.FC<InsightsHeroProps> = ({
  searchQuery,
  onSearchChange,
  activeCategory,
  totalArticlesCount
}) => {
  return (
    <section className="relative bg-[#081225] text-white overflow-hidden border-b border-slate-800" data-purpose="insights-hero">
      {/* Background Architectural Imagery with Cinematic Navy Gradient */}
      <div className="absolute inset-0 z-0 opacity-25">
        <img
          src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=2000&q=80"
          alt="Modern Architecture"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#081225] via-[#081225]/90 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#081225] via-transparent to-black/40" />
      </div>

      {/* Decorative Grid Lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Left Column: Editorial Eyebrow, Heading, and Search */}
          <div className="lg:col-span-8">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-400 text-xs font-semibold tracking-wider uppercase mb-5 backdrop-blur-sm">
              <Compass className="w-3.5 h-3.5" />
              <span>REAL ESTATE INTELLIGENCE</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.15] mb-5">
              Insights for Smarter <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-100">
                Property Decisions
              </span>
            </h1>

            <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed mb-8 font-light">
              Market trends, locality guides, investment insights, and practical advice to help you navigate real estate with confidence across India’s premier growth corridors.
            </p>

            {/* Quick Search Bar */}
            <div className="max-w-xl">
              <div className="relative flex items-center shadow-2xl rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 focus-within:border-amber-400/80 focus-within:bg-white/15 transition-all">
                <Search className="w-5 h-5 text-slate-400 ml-4 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search articles, cities, markets, RERA..."
                  className="w-full py-4 pl-3 pr-4 text-white placeholder-slate-400 bg-transparent text-sm sm:text-base focus:outline-none"
                />
                {searchQuery && (
                  <button
                    onClick={() => onSearchChange('')}
                    className="mr-3 px-2 py-1 text-xs text-slate-300 hover:text-white bg-white/10 rounded-md"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Live search feedback badge */}
              <div className="flex items-center gap-4 mt-3 text-xs text-slate-400">
                <span>
                  {searchQuery ? (
                    <span>Filtered results: <strong className="text-amber-400">{totalArticlesCount}</strong> articles</span>
                  ) : (
                    <span>Active category: <strong className="text-slate-200">{activeCategory}</strong></span>
                  )}
                </span>
                <span className="hidden sm:inline text-slate-600">•</span>
                <span className="hidden sm:flex items-center gap-1 text-slate-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Independent research & data verified
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Key Editorial Metrics Card */}
          <div className="lg:col-span-4 hidden lg:block">
            <div className="p-6 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 border border-white/15 backdrop-blur-xl shadow-2xl space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <span className="text-xs uppercase tracking-wider text-slate-400 font-medium">Platform Coverage</span>
                  <div className="text-2xl font-serif font-bold text-white mt-0.5">8 Major Metros</div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400 border border-blue-500/30">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                  <div className="text-slate-400 font-medium">Research Papers</div>
                  <div className="text-lg font-bold text-white mt-1">120+ Published</div>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                  <div className="text-slate-400 font-medium">Market Benchmark</div>
                  <div className="text-lg font-bold text-amber-400 mt-1">Quarterly Q3 '26</div>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-amber-400/10 border border-amber-400/20 text-amber-300 text-xs leading-relaxed">
                <BookOpen className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                <span>
                  Updated daily with statutory regulatory filings, municipal infrastructure disclosures, and price index analysis.
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
