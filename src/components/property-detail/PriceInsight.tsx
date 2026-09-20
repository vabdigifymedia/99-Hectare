import React from 'react';
import { TrendingUp, ArrowUpRight, ShieldAlert, BarChart3 } from 'lucide-react';
import { DetailedProperty } from '../../types/marketplace';
import { MarketChart } from './MarketChart';

interface PriceInsightProps {
  property: DetailedProperty;
}

export const PriceInsight: React.FC<PriceInsightProps> = ({ property }) => {
  const priceInsight = property.priceInsight || {
    localityAveragePricePerSqft: '₹6,200 / sq.ft',
    oneYearGrowth: '+8.4%',
    threeYearGrowth: '+24.6%',
    priceComparisonVsLocality: '9% higher than sector average due to premium builder & higher floor elevation'
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm mb-8" data-purpose="price-market-insights">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            Price & Locality Market Insights
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Real-time analytics and investment valuation metrics for {property.locality}, {property.city}
          </p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Current Rate (This Unit)
          </span>
          <p className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
            {property.pricePerSqFt || property.pricePerSqft}
          </p>
          <span className="text-xs text-slate-500 mt-0.5 block">
            Total {property.priceDisplay} for {property.areaDisplay}
          </span>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Sector Locality Average
          </span>
          <p className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
            {priceInsight.localityAveragePricePerSqft}
          </p>
          <span className="text-xs text-blue-600 font-medium mt-0.5 flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5" />
            {property.locality} micro-market
          </span>
        </div>

        <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200/70">
          <span className="text-xs font-semibold text-emerald-800 uppercase tracking-wider">
            Price Appreciation
          </span>
          <p className="text-xl sm:text-2xl font-bold text-emerald-900 mt-1 flex items-baseline gap-2">
            <span>{priceInsight.oneYearGrowth}</span>
            <span className="text-xs font-normal text-emerald-700">(1 Year)</span>
          </p>
          <span className="text-xs text-emerald-700 font-medium mt-0.5 block">
            {priceInsight.threeYearGrowth} compounded 3-year rally
          </span>
        </div>
      </div>

      {/* Historical Market Chart Component */}
      <MarketChart data={priceInsight.historicalPrices} />

      {/* Comparative Valuation note */}
      {priceInsight.priceComparisonVsLocality && (
        <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600 flex items-start gap-2.5">
          <TrendingUp className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <strong className="text-slate-800">Valuation Context: </strong>
            {priceInsight.priceComparisonVsLocality}
          </div>
        </div>
      )}
    </section>
  );
};
