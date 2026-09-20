import React from 'react';
import { X, ArrowRight, Layers, Trash2 } from 'lucide-react';
import { MarketplaceProperty } from '../../types/marketplace';

interface CompareDrawerProps {
  comparedProperties: MarketplaceProperty[];
  onRemove: (propertyId: string) => void;
  onClearAll: () => void;
  onOpenCompareModal: () => void;
}

export const CompareDrawer: React.FC<CompareDrawerProps> = ({
  comparedProperties,
  onRemove,
  onClearAll,
  onOpenCompareModal,
}) => {
  if (comparedProperties.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[95%] max-w-3xl bg-slate-900/95 backdrop-blur-md border border-slate-700/80 text-white rounded-2xl shadow-2xl p-3 sm:p-4 animate-in slide-in-from-bottom-5">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        
        {/* Left: Preview Thumbnails */}
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          <div className="flex items-center gap-1 text-xs font-bold text-amber-400 uppercase tracking-wider mr-1 shrink-0">
            <Layers className="w-4 h-4" />
            <span>Compare ({comparedProperties.length}/4)</span>
          </div>

          <div className="flex items-center gap-2">
            {comparedProperties.map((p) => (
              <div
                key={p.id}
                className="relative group w-12 h-12 rounded-xl overflow-hidden border border-slate-600 shrink-0 bg-slate-800"
              >
                <img src={p.images[0]} alt={p.title} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => onRemove(p.id)}
                  title="Remove"
                  className="absolute inset-0 bg-slate-950/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-4 h-4 text-rose-400" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs text-slate-400 hover:text-white px-2.5 py-1.5 transition-colors cursor-pointer"
          >
            Clear
          </button>

          <button
            type="button"
            onClick={onOpenCompareModal}
            className="py-2 px-5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
          >
            <span>Compare Now</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </div>
  );
};
