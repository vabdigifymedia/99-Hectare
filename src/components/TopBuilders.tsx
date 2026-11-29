import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { TOP_BUILDERS } from '../data/properties';
import { buildersService, BuilderResponse } from '../api';

interface TopBuildersProps {
  onSelectBuilder: (builderName: string) => void;
}

export const TopBuilders: React.FC<TopBuildersProps> = ({ onSelectBuilder }) => {
  const [startIndex, setStartIndex] = useState(0);
  const [builders, setBuilders] = useState<BuilderResponse[]>([]);

  useEffect(() => {
    buildersService
      .list({ page: 1, page_size: 16 })
      .then((res) => {
        if (res?.data && res.data.length > 0) {
          setBuilders(res.data);
        }
      })
      .catch(() => { });
  }, []);

  const totalCount = builders.length > 0 ? builders.length : TOP_BUILDERS.length;

  const handleNext = () => {
    setStartIndex((prev) => (prev + 1) % totalCount);
  };

  const handlePrev = () => {
    setStartIndex((prev) => (prev - 1 + totalCount) % totalCount);
  };

  const getBuilderTarget = (keyword: string): string => {
    const found = builders.find((b) =>
      b.company_name.toLowerCase().includes(keyword.toLowerCase())
    );
    return found ? String(found.id) : keyword;
  };

  return (
    <section className="py-8 bg-white border-y border-slate-200" data-purpose="builder-logos">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="flex items-center justify-between mb-4">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Top Builders &amp; Developers
          </p>
          <div className="flex items-center space-x-1 text-slate-400">
            <button
              onClick={handlePrev}
              className="w-6 h-6 rounded border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition cursor-pointer"
              title="Previous builders"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleNext}
              className="w-6 h-6 rounded border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition cursor-pointer"
              title="Next builders"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Minimal Logo Grid matching mock */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4 items-center justify-center text-center opacity-80 hover:opacity-100 transition-opacity">

          {/* DLF */}
          <button
            onClick={() => onSelectBuilder(getBuilderTarget('DLF'))}
            className="py-2.5 px-2 flex items-center justify-center font-bold tracking-tighter text-lg text-slate-800 hover:text-blue-600 hover:bg-slate-50 rounded-lg transition cursor-pointer group"
          >
            <span>DLF</span>
            <span className="text-blue-600 text-xs ml-0.5 group-hover:translate-y-[-2px] transition-transform">▲</span>
          </button>

          {/* Godrej */}
          <button
            onClick={() => onSelectBuilder(getBuilderTarget('Godrej'))}
            className="py-2.5 px-2 flex items-center justify-center font-serif italic font-bold text-base text-slate-700 hover:text-emerald-700 hover:bg-slate-50 rounded-lg transition cursor-pointer"
          >
            Godrej
          </button>

          {/* LODHA */}
          <button
            onClick={() => onSelectBuilder(getBuilderTarget('Lodha'))}
            className="py-2.5 px-2 flex items-center justify-center font-semibold tracking-widest text-xs uppercase text-slate-800 hover:text-amber-600 hover:bg-slate-50 rounded-lg transition cursor-pointer"
          >
            ≡ LODHA
          </button>

          {/* TATA HOUSING */}
          <button
            onClick={() => onSelectBuilder(getBuilderTarget('Tata'))}
            className="py-2.5 px-2 flex flex-col items-center justify-center font-bold text-[11px] leading-none text-slate-800 uppercase hover:text-blue-700 hover:bg-slate-50 rounded-lg transition cursor-pointer"
          >
            <span>TATA</span>
            <span className="text-[9px] font-medium tracking-wide">HOUSING</span>
          </button>

          {/* SOBHA */}
          <button
            onClick={() => onSelectBuilder(getBuilderTarget('Sobha'))}
            className="py-2.5 px-2 flex items-center justify-center font-serif font-bold text-sm tracking-widest text-slate-800 uppercase hover:text-slate-950 hover:bg-slate-50 rounded-lg transition cursor-pointer"
          >
            SOBHA
          </button>

          {/* Prestige Group */}
          <button
            onClick={() => onSelectBuilder(getBuilderTarget('Prestige'))}
            className="py-2.5 px-2 flex items-center justify-center font-serif text-xs text-slate-700 hover:text-amber-700 hover:bg-slate-50 rounded-lg transition cursor-pointer"
          >
            <span className="border-b border-amber-600 pb-0.5">Prestige Group</span>
          </button>

          {/* BRIGADE */}
          <button
            onClick={() => onSelectBuilder(getBuilderTarget('Brigade'))}
            className="py-2.5 px-2 flex items-center justify-center font-black tracking-wider text-xs uppercase text-slate-800 hover:text-blue-600 hover:bg-slate-50 rounded-lg transition cursor-pointer"
          >
            BRIGADE
          </button>

          {/* Mahindra Lifespaces */}
          <button
            onClick={() => onSelectBuilder(getBuilderTarget('Mahindra'))}
            className="py-2.5 px-2 flex flex-col items-center justify-center text-[10px] font-bold text-slate-700 hover:bg-slate-50 rounded-lg transition cursor-pointer"
          >
            <span className="text-red-600">Mahindra</span>
            <span className="text-[8px] font-normal uppercase tracking-tight text-slate-600">Lifespaces</span>
          </button>

        </div>

      </div>
    </section>
  );
};
