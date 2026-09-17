import React from 'react';
import { X, Trash2, Heart, ArrowRight, ExternalLink } from 'lucide-react';
import { Property } from '../types';

interface SavedPropertiesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  savedProperties: Property[];
  onRemoveSaved: (id: string) => void;
  onSelectProperty: (property: Property) => void;
  onClearAll: () => void;
}

export const SavedPropertiesDrawer: React.FC<SavedPropertiesDrawerProps> = ({
  isOpen,
  onClose,
  savedProperties,
  onRemoveSaved,
  onSelectProperty,
  onClearAll,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        
        {/* Drawer Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center space-x-2">
            <Heart className="w-5 h-5 fill-red-500 text-red-500" />
            <h3 className="font-bold text-slate-900 text-base">
              Saved Properties ({savedProperties.length})
            </h3>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List of Saved Properties */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {savedProperties.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                <Heart className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-800 text-sm">No Saved Properties Yet</h4>
              <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                Tap the heart icon on any property card or project to save it for quick review and comparison.
              </p>
            </div>
          ) : (
            savedProperties.map((prop) => (
              <div
                key={prop.id}
                className="flex items-center space-x-3 p-2.5 rounded-xl border border-slate-100 hover:border-slate-200 bg-white shadow-xs transition group"
              >
                <div 
                  onClick={() => {
                    onSelectProperty(prop);
                    onClose();
                  }}
                  className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 cursor-pointer bg-slate-100"
                >
                  <img
                    alt={prop.title}
                    src={prop.image}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wide">
                    {prop.status}
                  </span>
                  <h4 
                    onClick={() => {
                      onSelectProperty(prop);
                      onClose();
                    }}
                    className="text-xs font-bold text-slate-900 truncate group-hover:text-blue-600 transition cursor-pointer"
                  >
                    {prop.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 truncate">{prop.location}</p>
                  <div className="text-xs font-bold text-slate-900 mt-1">
                    {prop.priceDisplay}
                  </div>
                </div>

                <div className="flex flex-col items-center space-y-2">
                  <button
                    onClick={() => onRemoveSaved(prop.id)}
                    className="p-1.5 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 transition"
                    title="Remove from saved"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      onSelectProperty(prop);
                      onClose();
                    }}
                    className="p-1.5 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition"
                    title="View details"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {savedProperties.length > 0 && (
          <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
            <button
              onClick={onClearAll}
              className="text-xs text-slate-500 hover:text-red-600 transition"
            >
              Clear All Wishlist
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg transition"
            >
              Continue Browsing
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
