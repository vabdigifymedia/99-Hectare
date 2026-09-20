import React, { useState } from 'react';
import { TrendingUp, ArrowUpRight, Info } from 'lucide-react';

interface CityTrendCard {
  city: string;
  avgPrice: string;
  growth: string;
  state: string;
  color: string;
}

const CITY_METRICS: CityTrendCard[] = [
  { city: 'Gurgaon', avgPrice: '₹8,450 / sq.ft', growth: '+6.2%', state: 'Haryana', color: '#f59e0b' },
  { city: 'Noida', avgPrice: '₹6,850 / sq.ft', growth: '+5.4%', state: 'Uttar Pradesh', color: '#38bdf8' },
  { city: 'Mumbai', avgPrice: '₹22,300 / sq.ft', growth: '+4.8%', state: 'Maharashtra', color: '#c084fc' },
  { city: 'Bangalore', avgPrice: '₹9,200 / sq.ft', growth: '+7.1%', state: 'Karnataka', color: '#34d399' },
];

const HISTORICAL_SERIES = {
  years: ['2023', '2024', '2025', '2026'],
  data: {
    Gurgaon: [6850, 7350, 7950, 8450],
    Bangalore: [7400, 8050, 8600, 9200],
    Noida: [5600, 6050, 6500, 6850],
    Mumbai: [19800, 20600, 21300, 22300],
  }
};

const CITY_COLORS: Record<string, string> = {
  Gurgaon: '#f59e0b',
  Bangalore: '#34d399',
  Noida: '#38bdf8',
  Mumbai: '#c084fc',
};

interface MarketTrendsSectionProps {
  onExploreCity?: (city: string) => void;
}

export const MarketTrendsSection: React.FC<MarketTrendsSectionProps> = ({
  onExploreCity
}) => {
  const [activeCityFilter, setActiveCityFilter] = useState<string>('All');
  const [hoveredPoint, setHoveredPoint] = useState<{ city: string; year: string; val: number; x: number; y: number } | null>(null);

  // SVG Chart Dimensions
  const width = 800;
  const height = 300;
  const paddingLeft = 60;
  const paddingRight = 40;
  const paddingTop = 30;
  const paddingBottom = 40;

  // Find min and max for active lines
  const activeCities = activeCityFilter === 'All' 
    ? ['Gurgaon', 'Bangalore', 'Noida', 'Mumbai'] 
    : [activeCityFilter];

  const allActiveValues = activeCities.flatMap(c => HISTORICAL_SERIES.data[c as keyof typeof HISTORICAL_SERIES.data] || []);
  const minVal = Math.floor((Math.min(...allActiveValues) * 0.9) / 1000) * 1000;
  const maxVal = Math.ceil((Math.max(...allActiveValues) * 1.05) / 1000) * 1000;

  const getX = (index: number) => {
    const usableWidth = width - paddingLeft - paddingRight;
    return paddingLeft + (index / (HISTORICAL_SERIES.years.length - 1)) * usableWidth;
  };

  const getY = (val: number) => {
    const usableHeight = height - paddingTop - paddingBottom;
    const norm = (val - minVal) / (maxVal - minVal);
    return height - paddingBottom - norm * usableHeight;
  };

  const yTicks = [minVal, Math.round((minVal + maxVal) / 2), maxVal];

  return (
    <section className="py-16 sm:py-24 bg-[#f8fafc] text-slate-900 border-b border-slate-200" data-purpose="market-trends-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold tracking-wider uppercase mb-3">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>MARKET DYNAMICS & APPRECIATION</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900">
              Market Trends
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-2 max-w-xl font-light">
              Understand how India's property markets are changing across premier commercial and residential hubs.
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-500 shadow-sm self-start md:self-auto">
            <Info className="w-3.5 h-3.5 text-amber-500" />
            <span>Institutional sample data</span>
          </div>
        </div>

        {/* 4 Compact Data Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
          {CITY_METRICS.map((c) => (
            <div
              key={c.city}
              onClick={() => onExploreCity && onExploreCity(c.city)}
              className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-blue-400 transition-all duration-300 shadow-sm hover:shadow-md group cursor-pointer"
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {c.city}
                  </h3>
                  <span className="text-xs text-slate-500">{c.state}</span>
                </div>
                <span className="inline-flex items-center gap-0.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded-md">
                  {c.growth}
                  <ArrowUpRight className="w-3 h-3" />
                </span>
              </div>

              <div className="pt-3 border-t border-slate-100">
                <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">
                  Avg. Price
                </span>
                <div className="text-xl font-bold text-slate-900 font-mono mt-0.5">
                  {c.avgPrice}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* SVG Data Chart Container */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm relative">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-slate-100 gap-4">
            <div>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-slate-900">
                Residential Price Trend (2023, 2024, 2025, 2026)
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Annual weighted average price per square foot across prime residential developments.
              </p>
            </div>

            {/* City Line Filter Toggle */}
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
              {['All', 'Gurgaon', 'Bangalore', 'Noida', 'Mumbai'].map((city) => (
                <button
                  key={city}
                  onClick={() => {
                    setActiveCityFilter(city);
                    setHoveredPoint(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    activeCityFilter === city
                      ? 'bg-slate-900 text-white font-bold shadow'
                      : 'text-slate-600 hover:text-slate-900 bg-slate-100 border border-slate-200'
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>

          {/* SVG Canvas */}
          <div className="relative w-full overflow-hidden">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-auto max-h-[360px] overflow-visible"
            >
              {/* Y Grid Lines & Labels */}
              {yTicks.map((tickVal) => {
                const yPos = getY(tickVal);
                return (
                  <g key={tickVal}>
                    <line
                      x1={paddingLeft}
                      y1={yPos}
                      x2={width - paddingRight}
                      y2={yPos}
                      stroke="#e2e8f0"
                      strokeDasharray="4 4"
                      strokeWidth="1"
                    />
                    <text
                      x={paddingLeft - 10}
                      y={yPos + 4}
                      fill="#64748b"
                      fontSize="11"
                      textAnchor="end"
                      fontFamily="sans-serif"
                    >
                      ₹{(tickVal / 1000).toFixed(0)}k
                    </text>
                  </g>
                );
              })}

              {/* X Axis Years */}
              {HISTORICAL_SERIES.years.map((yr, idx) => {
                const xPos = getX(idx);
                return (
                  <g key={yr}>
                    <line
                      x1={xPos}
                      y1={paddingTop}
                      x2={xPos}
                      y2={height - paddingBottom}
                      stroke="#e2e8f0"
                      strokeWidth="0.5"
                    />
                    <text
                      x={xPos}
                      y={height - paddingBottom + 20}
                      fill="#64748b"
                      fontSize="12"
                      fontWeight="600"
                      textAnchor="middle"
                      fontFamily="sans-serif"
                    >
                      {yr}
                    </text>
                  </g>
                );
              })}

              {/* Trend Lines */}
              {activeCities.map((cityName) => {
                const color = CITY_COLORS[cityName] || '#38bdf8';
                const values = HISTORICAL_SERIES.data[cityName as keyof typeof HISTORICAL_SERIES.data];
                if (!values) return null;

                const points = values.map((val, idx) => `${getX(idx)},${getY(val)}`).join(' ');

                return (
                  <g key={cityName}>
                    {/* Glow stroke */}
                    <polyline
                      fill="none"
                      stroke={color}
                      strokeWidth="6"
                      strokeOpacity="0.15"
                      points={points}
                      strokeLinecap="round"
                    />
                    {/* Main stroke */}
                    <polyline
                      fill="none"
                      stroke={color}
                      strokeWidth="3"
                      points={points}
                      strokeLinecap="round"
                    />
                    {/* Points */}
                    {values.map((val, idx) => {
                      const cx = getX(idx);
                      const cy = getY(val);
                      const isHovered = hoveredPoint?.city === cityName && hoveredPoint.year === HISTORICAL_SERIES.years[idx];
                      return (
                        <circle
                          key={idx}
                          cx={cx}
                          cy={cy}
                          r={isHovered ? 7 : 5}
                          fill={color}
                          stroke="#081225"
                          strokeWidth="2.5"
                          className="cursor-pointer transition-all duration-150"
                          onMouseEnter={() => setHoveredPoint({ city: cityName, year: HISTORICAL_SERIES.years[idx], val, x: cx, y: cy })}
                        />
                      );
                    })}
                  </g>
                );
              })}
            </svg>

            {/* Hover Tooltip Overlay */}
            {hoveredPoint && (
              <div
                className="absolute z-20 pointer-events-none p-3 rounded-xl bg-[#081225] border border-slate-700 text-white shadow-2xl text-xs -translate-x-1/2 -translate-y-full mb-3"
                style={{
                  left: `${(hoveredPoint.x / width) * 100}%`,
                  top: `${(hoveredPoint.y / height) * 100}%`,
                }}
              >
                <div className="font-bold text-slate-300">{hoveredPoint.city} • {hoveredPoint.year}</div>
                <div className="text-sm font-mono font-bold text-amber-400 mt-0.5">
                  ₹{hoveredPoint.val.toLocaleString('en-IN')} / sq.ft
                </div>
              </div>
            )}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center justify-center gap-6 mt-6 pt-4 border-t border-slate-800/80 text-xs">
            {activeCities.map((cityName) => (
              <div key={cityName} className="flex items-center gap-2">
                <span 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: CITY_COLORS[cityName] }} 
                />
                <span className="text-slate-300 font-medium">{cityName}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 text-[11px] text-slate-500 text-center">
            * Sample market data. Values reflect indicative historical transaction benchmarks across registered projects.
          </div>
        </div>

      </div>
    </section>
  );
};
