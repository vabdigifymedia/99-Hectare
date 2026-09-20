import React from 'react';
import { Home, IndianRupee, LayoutGrid, MapPin } from 'lucide-react';
import { MarketplaceRoute } from '../../types/marketplace';

interface ResultsSummaryProps {
  route: MarketplaceRoute;
  totalCount: number;
  priceRangeText?: string;
  configText?: string;
  cityName?: string;
}

export const ResultsSummary: React.FC<ResultsSummaryProps> = ({
  route,
  totalCount,
  priceRangeText,
  configText,
  cityName,
}) => {
  // Defaults based on category
  const defaultPrice = 
    route === 'rent' ? '₹20K – ₹2L' :
    route === 'projects' ? '₹1.2 Cr – ₹8.5 Cr' :
    route === 'commercial' ? '₹50K – ₹10L' :
    route === 'land' ? '₹40L – ₹12 Cr' :
    '₹50L – ₹14.5 Cr';

  const defaultConfig = 
    route === 'commercial' ? '500 – 12,000 sq.ft' :
    route === 'land' ? '150 – 2,000 sq.yd' :
    '1 – 4+ BHK';

  const defaultCity = cityName ? cityName.charAt(0).toUpperCase() + cityName.slice(1) : 'Gurgaon';

  return (
    <div className="w-full bg-white rounded-2xl border border-slate-200/90 shadow-xs px-6 py-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 divide-y md:divide-y-0 md:divide-x divide-slate-100">
        
        {/* Metric 1: Total Properties */}
        <div className="flex items-center gap-3.5 pt-2 md:pt-0">
          <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-center text-slate-700 shrink-0">
            <Home className="w-4 h-4" />
          </div>
          <div>
            <div className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
              {totalCount.toLocaleString()}
            </div>
            <div className="text-[11px] font-medium text-slate-500 leading-tight mt-0.5">
              {route === 'projects' ? 'Total Projects' : 'Total Properties'}
            </div>
          </div>
        </div>

        {/* Metric 2: Price Range */}
        <div className="flex items-center gap-3.5 pt-2 md:pt-0 md:pl-6">
          <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-center text-slate-700 shrink-0">
            <IndianRupee className="w-4 h-4" />
          </div>
          <div>
            <div className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
              {priceRangeText || defaultPrice}
            </div>
            <div className="text-[11px] font-medium text-slate-500 leading-tight mt-0.5">
              Price Range
            </div>
          </div>
        </div>

        {/* Metric 3: Configuration */}
        <div className="flex items-center gap-3.5 pt-2 md:pt-0 md:pl-6">
          <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-center text-slate-700 shrink-0">
            <LayoutGrid className="w-4 h-4" />
          </div>
          <div>
            <div className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
              {configText || defaultConfig}
            </div>
            <div className="text-[11px] font-medium text-slate-500 leading-tight mt-0.5">
              Configuration
            </div>
          </div>
        </div>

        {/* Metric 4: City */}
        <div className="flex items-center gap-3.5 pt-2 md:pt-0 md:pl-6">
          <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-center text-slate-700 shrink-0">
            <MapPin className="w-4 h-4" />
          </div>
          <div>
            <div className="text-base sm:text-lg font-bold text-slate-900 leading-tight truncate max-w-[140px]">
              {defaultCity}
            </div>
            <div className="text-[11px] font-medium text-slate-500 leading-tight mt-0.5">
              City
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
