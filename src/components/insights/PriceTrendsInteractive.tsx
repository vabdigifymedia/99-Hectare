import React, { useState, useMemo } from 'react';
import { LineChart as ChartIcon, Info, ArrowUpRight } from 'lucide-react';

const CITIES = ['Gurgaon', 'Mumbai', 'Bangalore', 'Delhi', 'Pune', 'Hyderabad'];
const PROPERTY_TYPES = ['Apartment', 'Villa', 'Commercial', 'Plot'];
const PERIODS = ['1 Year', '3 Years', '5 Years'];

// Base price benchmarks for different combinations
const BASE_PRICES: Record<string, Record<string, number>> = {
  Gurgaon: { Apartment: 8450, Villa: 12200, Commercial: 14500, Plot: 9800 },
  Mumbai: { Apartment: 22300, Villa: 34000, Commercial: 28500, Plot: 26000 },
  Bangalore: { Apartment: 9200, Villa: 13500, Commercial: 11800, Plot: 7800 },
  Delhi: { Apartment: 14200, Villa: 21000, Commercial: 24000, Plot: 18500 },
  Pune: { Apartment: 7100, Villa: 10400, Commercial: 9800, Plot: 5400 },
  Hyderabad: { Apartment: 7900, Villa: 11600, Commercial: 10500, Plot: 6800 },
};

export const PriceTrendsInteractive: React.FC = () => {
  const [selectedCity, setSelectedCity] = useState('Gurgaon');
  const [selectedType, setSelectedType] = useState('Apartment');
  const [selectedPeriod, setSelectedPeriod] = useState('5 Years');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const currentRate = BASE_PRICES[selectedCity]?.[selectedType] || 8450;
  
  // Approximate average total price
  const estimatedArea = selectedType === 'Villa' ? 3200 : selectedType === 'Commercial' ? 1800 : selectedType === 'Plot' ? 2400 : 1650;
  const avgTotalPriceCr = ((currentRate * estimatedArea) / 10000000).toFixed(2);
  const yoyGrowthRate = '+6.4%';

  // Generate dynamic chart data points based on selection
  const dataPoints = useMemo(() => {
    if (selectedPeriod === '1 Year') {
      return [
        { label: 'Q1 \'25', rate: Math.round(currentRate * 0.94) },
        { label: 'Q2 \'25', rate: Math.round(currentRate * 0.96) },
        { label: 'Q3 \'25', rate: Math.round(currentRate * 0.97) },
        { label: 'Q4 \'25', rate: Math.round(currentRate * 0.985) },
        { label: 'Q1 \'26', rate: currentRate },
      ];
    } else if (selectedPeriod === '3 Years') {
      return [
        { label: '2023', rate: Math.round(currentRate * 0.81) },
        { label: '2024', rate: Math.round(currentRate * 0.88) },
        { label: '2025', rate: Math.round(currentRate * 0.94) },
        { label: '2026', rate: currentRate },
      ];
    } else {
      // 5 Years
      return [
        { label: '2021', rate: Math.round(currentRate * 0.68) },
        { label: '2022', rate: Math.round(currentRate * 0.74) },
        { label: '2023', rate: Math.round(currentRate * 0.81) },
        { label: '2024', rate: Math.round(currentRate * 0.88) },
        { label: '2025', rate: Math.round(currentRate * 0.94) },
        { label: '2026', rate: currentRate },
      ];
    }
  }, [currentRate, selectedPeriod]);

  // SVG dimensions
  const svgWidth = 760;
  const svgHeight = 260;
  const padL = 60;
  const padR = 40;
  const padT = 30;
  const padB = 40;

  const rates = dataPoints.map(d => d.rate);
  const minRate = Math.floor((Math.min(...rates) * 0.92) / 1000) * 1000;
  const maxRate = Math.ceil((Math.max(...rates) * 1.05) / 1000) * 1000;

  const getX = (i: number) => {
    return padL + (i / (dataPoints.length - 1)) * (svgWidth - padL - padR);
  };

  const getY = (val: number) => {
    const usableH = svgHeight - padT - padB;
    const norm = (val - minRate) / (maxRate - minRate);
    return svgHeight - padB - norm * usableH;
  };

  // Build points for line and area polygon
  const linePoints = dataPoints.map((d, i) => `${getX(i)},${getY(d.rate)}`).join(' ');
  const areaPoints = `${getX(0)},${svgHeight - padB} ${linePoints} ${getX(dataPoints.length - 1)},${svgHeight - padB}`;

  const yTicks = [minRate, Math.round((minRate + maxRate) / 2), maxRate];

  return (
    <section className="py-16 sm:py-24 bg-white border-b border-slate-200" data-purpose="price-trends-interactive">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-4 border-b border-slate-200 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">
              <ChartIcon className="w-3.5 h-3.5" />
              <span>MARKET VALUATION BENCHMARK</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              Property Price Trends
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-1.5 max-w-2xl">
              Track multi-year capital value indices, price-per-square-foot curves, and category dynamics across key Indian micro-markets.
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium self-start md:self-auto">
            <Info className="w-3.5 h-3.5 text-amber-600" />
            <span>Sample market insight</span>
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 mb-8 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* City Filter */}
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                Select City
              </label>
              <div className="flex flex-wrap gap-1.5">
                {CITIES.map((c) => (
                  <button
                    key={c}
                    onClick={() => {
                      setSelectedCity(c);
                      setHoveredIdx(null);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      selectedCity === c
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-white text-slate-700 hover:bg-slate-200/80 border border-slate-200'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Property Type */}
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                Property Type
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PROPERTY_TYPES.map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      setSelectedType(t);
                      setHoveredIdx(null);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      selectedType === t
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-white text-slate-700 hover:bg-slate-200/80 border border-slate-200'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Time Period */}
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                Time Period
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PERIODS.map((p) => (
                  <button
                    key={p}
                    onClick={() => {
                      setSelectedPeriod(p);
                      setHoveredIdx(null);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      selectedPeriod === p
                        ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                        : 'bg-white text-slate-700 hover:bg-slate-200/80 border border-slate-200'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Dynamic Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Average Price</span>
            <div className="text-2xl sm:text-3xl font-bold font-serif text-slate-900 mt-1">
              ₹{avgTotalPriceCr} Cr
            </div>
            <span className="text-xs text-slate-500 mt-1 block">
              Estimated typical {selectedType.toLowerCase()} unit
            </span>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Price / sq.ft</span>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-blue-600 mt-1">
              ₹{currentRate.toLocaleString('en-IN')}
            </div>
            <span className="text-xs text-slate-500 mt-1 block">
              In {selectedCity} prime micro-market
            </span>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">YoY Change</span>
            <div className="text-2xl sm:text-3xl font-bold text-emerald-600 mt-1 flex items-center gap-1">
              <span>{yoyGrowthRate}</span>
              <ArrowUpRight className="w-6 h-6" />
            </div>
            <span className="text-xs text-slate-500 mt-1 block">
              12-month capital appreciation
            </span>
          </div>
        </div>

        {/* SVG Area Chart Container */}
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-950 text-white shadow-xl relative">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-slate-800 gap-2">
            <div>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-white">
                {selectedCity} • {selectedType} Price Trajectory
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Displaying {selectedPeriod} historical capital appreciation curve (INR per sq.ft)
              </p>
            </div>
            <div className="text-xs text-amber-400 font-medium bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/20 self-start sm:self-auto">
              Sample market insight
            </div>
          </div>

          <div className="relative w-full">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full h-auto max-h-[320px] overflow-visible"
            >
              <defs>
                <linearGradient id="blueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Y Grid lines */}
              {yTicks.map(val => {
                const yPos = getY(val);
                return (
                  <g key={val}>
                    <line
                      x1={padL}
                      y1={yPos}
                      x2={svgWidth - padR}
                      y2={yPos}
                      stroke="#1e293b"
                      strokeDasharray="4 4"
                      strokeWidth="1"
                    />
                    <text
                      x={padL - 10}
                      y={yPos + 4}
                      fill="#64748b"
                      fontSize="11"
                      textAnchor="end"
                      fontFamily="sans-serif"
                    >
                      ₹{(val / 1000).toFixed(0)}k
                    </text>
                  </g>
                );
              })}

              {/* X Labels */}
              {dataPoints.map((d, i) => {
                const xPos = getX(i);
                return (
                  <g key={d.label}>
                    <line
                      x1={xPos}
                      y1={padT}
                      x2={xPos}
                      y2={svgHeight - padB}
                      stroke="#1e293b"
                      strokeWidth="0.5"
                    />
                    <text
                      x={xPos}
                      y={svgHeight - padB + 20}
                      fill="#94a3b8"
                      fontSize="12"
                      fontWeight="600"
                      textAnchor="middle"
                      fontFamily="sans-serif"
                    >
                      {d.label}
                    </text>
                  </g>
                );
              })}

              {/* Area Fill */}
              <polygon
                points={areaPoints}
                fill="url(#blueGradient)"
              />

              {/* Line */}
              <polyline
                fill="none"
                stroke="#38bdf8"
                strokeWidth="3.5"
                points={linePoints}
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Data Points */}
              {dataPoints.map((d, i) => {
                const cx = getX(i);
                const cy = getY(d.rate);
                const isHovered = hoveredIdx === i;
                return (
                  <g key={i}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isHovered ? 8 : 5}
                      fill="#38bdf8"
                      stroke="#0f172a"
                      strokeWidth="2.5"
                      className="cursor-pointer transition-all duration-150"
                      onMouseEnter={() => setHoveredIdx(i)}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Hover Tooltip Popup */}
            {hoveredIdx !== null && (
              <div
                className="absolute z-20 pointer-events-none p-3 rounded-xl bg-slate-900 border border-slate-700 text-white shadow-2xl text-xs -translate-x-1/2 -translate-y-full mb-3"
                style={{
                  left: `${(getX(hoveredIdx) / svgWidth) * 100}%`,
                  top: `${(getY(dataPoints[hoveredIdx].rate) / svgHeight) * 100}%`,
                }}
              >
                <div className="font-bold text-slate-300">{dataPoints[hoveredIdx].label}</div>
                <div className="text-sm font-mono font-bold text-amber-400 mt-0.5">
                  ₹{dataPoints[hoveredIdx].rate.toLocaleString('en-IN')} / sq.ft
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 text-[11px] text-slate-500 text-center">
            * Sample market insight. Values reflect indicative capital appreciation benchmarks from municipal land registries.
          </div>
        </div>

      </div>
    </section>
  );
};
