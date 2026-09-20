import React, { useState } from 'react';
import { 
  Waves, 
  Dumbbell, 
  Building, 
  Smile, 
  ShieldCheck, 
  Zap, 
  Trees, 
  ArrowUpDown, 
  Footprints, 
  Trophy, 
  Gamepad2, 
  Droplet, 
  Camera, 
  PhoneCall, 
  Car, 
  Wifi, 
  Sparkles, 
  X,
  CheckCircle2
} from 'lucide-react';
import { DetailedProperty } from '../../types/marketplace';

interface AmenityGridProps {
  property: DetailedProperty;
}

const getAmenityIcon = (name: string) => {
  const lower = name.toLowerCase();
  if (lower.includes('pool') || lower.includes('swim')) return Waves;
  if (lower.includes('gym') || lower.includes('fitness')) return Dumbbell;
  if (lower.includes('club')) return Building;
  if (lower.includes('play') || lower.includes('child') || lower.includes('kid')) return Smile;
  if (lower.includes('secur') || lower.includes('guard')) return ShieldCheck;
  if (lower.includes('power') || lower.includes('backup') || lower.includes('electricity')) return Zap;
  if (lower.includes('garden') || lower.includes('park') || lower.includes('landscape')) return Trees;
  if (lower.includes('lift') || lower.includes('elevator')) return ArrowUpDown;
  if (lower.includes('jog') || lower.includes('track') || lower.includes('walk')) return Footprints;
  if (lower.includes('court') || lower.includes('tennis') || lower.includes('badminton')) return Trophy;
  if (lower.includes('game') || lower.includes('indoor') || lower.includes('billiards')) return Gamepad2;
  if (lower.includes('water') || lower.includes('rain') || lower.includes('harvest')) return Droplet;
  if (lower.includes('cctv') || lower.includes('surveillance')) return Camera;
  if (lower.includes('intercom')) return PhoneCall;
  if (lower.includes('ev') || lower.includes('charg') || lower.includes('parking')) return Car;
  if (lower.includes('wifi') || lower.includes('internet')) return Wifi;
  return Sparkles;
};

export const AmenityGrid: React.FC<AmenityGridProps> = ({ property }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fallback realistic amenities list if not provided
  const amenities = property.amenities && property.amenities.length > 0
    ? property.amenities
    : [
        'Swimming Pool',
        'Gymnasium',
        'Clubhouse',
        'Children Play Area',
        '24x7 Security',
        '100% Power Backup',
        'Landscaped Gardens',
        'High Speed Lifts',
        'Jogging Track',
        'Tennis Court',
        'Indoor Games Room',
        'Rainwater Harvesting',
        'CCTV Surveillance',
        'Intercom Facility',
        'EV Charging Station',
        'Waste Disposal',
        'Yoga & Aerobics Deck',
        'Multipurpose Community Hall'
      ];

  const visibleAmenities = amenities.slice(0, 12);
  const remainingCount = amenities.length - 12;

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm mb-8" data-purpose="amenities-section">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
            Amenities & Facilities
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Everything designed for high quality of life and convenience
          </p>
        </div>

        {remainingCount > 0 && (
          <button
            onClick={() => setIsModalOpen(true)}
            id="btn-view-all-amenities"
            className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors"
          >
            View all {amenities.length} amenities →
          </button>
        )}
      </div>

      {/* Grid of amenities with clean line icons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {visibleAmenities.map((amenity, idx) => {
          const Icon = getAmenityIcon(amenity);
          return (
            <div
              key={idx}
              className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50/70 border border-slate-100 hover:bg-white hover:border-blue-200 hover:shadow-sm transition-all"
            >
              <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-xs sm:text-sm font-medium text-slate-800 line-clamp-1">
                {amenity}
              </span>
            </div>
          );
        })}
      </div>

      {remainingCount > 0 && (
        <div className="mt-6 pt-4 border-t border-slate-100 flex justify-center">
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-5 py-2.5 rounded-xl border border-slate-300 hover:border-slate-400 bg-white text-slate-800 text-xs sm:text-sm font-semibold shadow-sm hover:shadow transition-all"
          >
            View all {amenities.length} amenities
          </button>
        </div>
      )}

      {/* All Amenities Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-serif font-bold text-slate-900">
                  All Amenities ({amenities.length})
                </h3>
                <p className="text-xs text-slate-500">{property.title}</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {amenities.map((item, idx) => {
                  const Icon = getAmenityIcon(item);
                  return (
                    <div
                      key={idx}
                      className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-150"
                    >
                      <div className="w-8 h-8 rounded-lg bg-blue-100/60 text-blue-700 flex items-center justify-center flex-shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-sm font-medium text-slate-800">
                        {item}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
