import React from 'react';
import { ArrowRight } from 'lucide-react';

interface PanoramicCtaProps {
  onExploreClick: () => void;
}

export const PanoramicCta: React.FC<PanoramicCtaProps> = ({ onExploreClick }) => {
  return (
    <section className="relative bg-slate-900 text-white overflow-hidden py-14" data-purpose="cta-ribbon">
      {/* Skyline silhouette panoramic background */}
      <div className="absolute inset-0 z-0">
        <img
          alt="Indian City Skyline Twilight"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuDccbzV4zP3DjQc2VpAHOam_CiH442s672NiUWZJyCx7nBHM9b__pHHDErGtbMFlKcMKdeQwvWEZFP41TUBf2SR4hWrWrMrPeI__yKOwQ9b45VtoeV2GL-iOIYZaPKhqea2FO-d5hvVCfzjGTO_Ewpth_XuYEhmzsfNE4FgWkGbbgmixxSXQvUXNW3jtRwwKARINP4ui2quj66Bif7glaLnnp4qM-u0-57SUPFForbmcglEvmnWg-a4YA"
          className="w-full h-full object-cover object-center opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070e1e] via-[#070e1e]/90 to-[#070e1e]/80"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-400 mb-1">
            Your Next Address
          </p>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">
            Your next address starts here.
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Explore. Compare. Find. Your perfect property is just a click away.
          </p>
        </div>

        <div>
          <button
            onClick={onExploreClick}
            className="px-7 py-3 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs sm:text-sm transition-all shadow-lg shadow-amber-400/20 inline-flex items-center gap-2 transform active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <span>Explore Properties</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
