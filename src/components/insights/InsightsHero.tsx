import React from 'react';

export const InsightsHero: React.FC = () => {
  return (
    <section className="relative w-full bg-slate-900 overflow-hidden border-b border-slate-200/80">
      {/* Panoramic Skyline Photography Background with Warm Sunset/Golden Hour Light */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=2000&auto=format&fit=crop&q=85"
          alt="Real Estate Skyline"
          className="w-full h-full object-cover object-[center_35%] scale-[1.01]"
        />
        {/* Soft elegant gradient overlays to match reference image typography contrast */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-transparent sm:w-4/5 lg:w-3/5" />
        <div className="absolute inset-0 bg-gradient-to-t from-white/70 via-transparent to-white/30 lg:hidden" />
      </div>

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        
        {/* Left Typography & Hero Copy */}
        <div className="max-w-2xl space-y-3.5">
          <span className="inline-block text-[11px] sm:text-xs font-bold tracking-[0.2em] text-slate-500 uppercase">
            REAL ESTATE INSIGHTS
          </span>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0e1d34] tracking-tight leading-[1.12]">
            <span>Knowledge Builds</span>
            <br />
            <span>Better Decisions</span>
          </h1>

          <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed max-w-xl pt-1">
            Market trends, expert advice, buying guides and the latest updates from the real estate world — all in one place.
          </p>
        </div>

        {/* Right Handwritten Script Accent */}
        <div className="hidden lg:flex flex-col items-center justify-center pr-12 select-none pointer-events-none">
          <div className="text-center transform -rotate-3">
            <span className="font-serif italic text-2xl sm:text-3xl text-amber-600/90 font-medium tracking-wide drop-shadow-2xs">
              Smarter Insights
            </span>
            <br />
            <span className="font-serif italic text-xl sm:text-2xl text-amber-600/80 font-medium">
              for a Brighter Tomorrow
            </span>
            {/* Subtle curve underline SVG */}
            <svg className="w-32 h-3 mx-auto mt-1 text-amber-500/60" viewBox="0 0 120 12" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M 2 8 C 35 2, 85 2, 118 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        </div>

      </div>
    </section>
  );
};
