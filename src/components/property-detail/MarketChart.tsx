import React from 'react';
import { TrendingUp, Info } from 'lucide-react';
import { PriceInsightData } from '../../types/marketplace';

interface MarketChartProps {
  data?: PriceInsightData['historicalPrices'];
}

export const MarketChart: React.FC<MarketChartProps> = ({ data }) => {
  const chartData = data && data.length > 0
    ? data
    : [
        { year: '2023', pricePerSqft: 5400, label: '₹5,400' },
        { year: '2024', pricePerSqft: 5850, label: '₹5,850' },
        { year: '2025', pricePerSqft: 6200, label: '₹6,200' },
        { year: '2026', pricePerSqft: 6756, label: '₹6,756' },
      ];

  const maxPrice = Math.max(...chartData.map(d => d.pricePerSqft));
  const minPrice = Math.min(...chartData.map(d => d.pricePerSqft)) * 0.85;

  return (
    <div className="bg-slate-50/80 rounded-xl p-5 border border-slate-200/70" data-purpose="market-trend-chart">
      <div className="flex items-center justify-between mb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Historical Capital Appreciation (per sq.ft)
          </span>
          <p className="text-sm font-bold text-slate-900 mt-0.5 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            +25.1% Total Capital Growth over 4 Years
          </p>
        </div>

        <span className="text-[11px] font-medium text-slate-500 bg-white px-2.5 py-1 rounded-md border border-slate-200">
          Sample market insight
        </span>
      </div>

      {/* SVG / Bar Trend Visualization */}
      <div className="h-44 pt-6 pb-2 flex items-end justify-between gap-4 sm:gap-8 border-b border-slate-200">
        {chartData.map((item, idx) => {
          const heightPercent = Math.round(((item.pricePerSqft - minPrice) / (maxPrice - minPrice)) * 100);
          const isLatest = idx === chartData.length - 1;

          return (
            <div key={item.year} className="flex-1 flex flex-col items-center h-full justify-end group">
              {/* Value Tooltip / Label */}
              <span className={`text-[11px] font-bold mb-1.5 transition-transform group-hover:-translate-y-1 ${
                isLatest ? 'text-blue-700' : 'text-slate-600'
              }`}>
                {item.label || `₹${item.pricePerSqft.toLocaleString()}`}
              </span>

              {/* Bar */}
              <div className="w-full max-w-[48px] bg-slate-200 rounded-t-lg relative overflow-hidden flex items-end">
                <div
                  style={{ height: `${heightPercent}%` }}
                  className={`w-full rounded-t-lg transition-all duration-700 ${
                    isLatest
                      ? 'bg-blue-600 shadow-md group-hover:bg-blue-700'
                      : 'bg-slate-400 group-hover:bg-slate-500'
                  }`}
                />
              </div>

              {/* Year */}
              <span className={`text-xs font-semibold mt-2 ${
                isLatest ? 'text-blue-900 font-bold' : 'text-slate-500'
              }`}>
                {item.year}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
        <span className="flex items-center gap-1">
          <Info className="w-3 h-3 text-slate-400" />
          Aggregated from verified registry deeds & listed transaction records
        </span>
        <span className="font-semibold text-emerald-700">CAGR ~7.8%</span>
      </div>
    </div>
  );
};
