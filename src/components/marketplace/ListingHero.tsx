import React from 'react';
import { ShieldCheck, UserCheck, Lock, Sparkles, CheckCircle2 } from 'lucide-react';
import { MarketplaceRoute } from '../../types/marketplace';

interface ListingHeroProps {
  route: MarketplaceRoute;
}

export const ListingHero: React.FC<ListingHeroProps> = ({ route }) => {
  // Category-specific configurations
  const getCategoryData = () => {
    switch (route) {
      case 'rent':
        return {
          eyebrow: 'RENT PROPERTIES',
          headingLine1: 'Find Your Perfect',
          headingLine2: 'Rental Home',
          supporting1: 'Discover premium rental properties in top locations.',
          supporting2: 'Flexible options for every lifestyle and budget.',
          // High-end luxury penthouse living room with city skyline panorama (matching reference image)
          image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1800&auto=format&fit=crop&q=85'
        };
      case 'buy':
        return {
          eyebrow: 'BUY PROPERTIES',
          headingLine1: 'Find Your',
          headingLine2: 'Perfect Property',
          supporting1: 'Explore verified properties in the locations you love,',
          supporting2: 'with options for every budget and lifestyle.',
          image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1800&auto=format&fit=crop&q=85'
        };
      case 'projects':
        return {
          eyebrow: 'REAL ESTATE PROJECTS',
          headingLine1: 'Discover Your',
          headingLine2: 'Next Address',
          supporting1: 'Explore premium residential and commercial projects',
          supporting2: 'from trusted developers.',
          image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1800&auto=format&fit=crop&q=85'
        };
      case 'commercial':
        return {
          eyebrow: 'COMMERCIAL PROPERTIES',
          headingLine1: 'Find the Right Space',
          headingLine2: 'for Your Business',
          supporting1: 'Explore offices, shops, showrooms and commercial spaces',
          supporting2: 'in high-potential locations.',
          image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1800&auto=format&fit=crop&q=85'
        };
      case 'land':
        return {
          eyebrow: 'LAND & PLOTS',
          headingLine1: 'Find the Right Land',
          headingLine2: 'for Your Future',
          supporting1: 'Explore verified plots and land opportunities across',
          supporting2: 'prime locations.',
          image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1800&auto=format&fit=crop&q=85'
        };
      default:
        return {
          eyebrow: 'RENT PROPERTIES',
          headingLine1: 'Find Your Perfect',
          headingLine2: 'Rental Home',
          supporting1: 'Discover premium rental properties in top locations.',
          supporting2: 'Flexible options for every lifestyle and budget.',
          image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1800&auto=format&fit=crop&q=85'
        };
    }
  };

  const data = getCategoryData();

  return (
    <section className="relative w-full bg-slate-900 overflow-hidden border-b border-slate-200/80">
      {/* Background Architectural Photography */}
      <div className="absolute inset-0 z-0">
        <img
          src={data.image}
          alt={data.headingLine2}
          className="w-full h-full object-cover object-center scale-[1.01]"
        />
        {/* Soft elegant gradient overlays to match reference image typography contrast */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-transparent sm:w-3/4 lg:w-3/5" />
        <div className="absolute inset-0 bg-gradient-to-t from-white/70 via-transparent to-white/30 lg:hidden" />
      </div>

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        
        {/* Left Typography & Hero Copy */}
        <div className="max-w-xl space-y-3">
          <span className="inline-block text-[11px] sm:text-xs font-bold tracking-[0.2em] text-slate-500 uppercase">
            {data.eyebrow}
          </span>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0e1d34] tracking-tight leading-[1.12]">
            <span>{data.headingLine1}</span>
            <br />
            <span>{data.headingLine2}</span>
          </h1>

          <div className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed pt-1">
            <p>{data.supporting1}</p>
            <p>{data.supporting2}</p>
          </div>
        </div>

        {/* Right Floating Trust Badges Card */}
        <div className="self-start lg:self-center shrink-0">
          <div className="bg-white/90 backdrop-blur-md border border-white/80 rounded-2xl p-4 sm:p-5 shadow-[0_8px_30px_rgb(0,0,0,0.08)] grid grid-cols-2 gap-x-6 gap-y-3.5 max-w-sm">
            
            <div className="flex items-start gap-2.5">
              <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600 shrink-0 mt-0.5">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 leading-tight">Verified Listings</h4>
                <p className="text-[10px] text-slate-500 leading-tight mt-0.5">100% authentic</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600 shrink-0 mt-0.5">
                <UserCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 leading-tight">Trusted Agents</h4>
                <p className="text-[10px] text-slate-500 leading-tight mt-0.5">Professional & verified</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 shrink-0 mt-0.5">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 leading-tight">Safe & Secure</h4>
                <p className="text-[10px] text-slate-500 leading-tight mt-0.5">Your safety matters</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600 shrink-0 mt-0.5">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 leading-tight">Safe & Seamless</h4>
                <p className="text-[10px] text-slate-500 leading-tight mt-0.5">Easy property search</p>
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
};
