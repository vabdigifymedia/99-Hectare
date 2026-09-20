import React, { useState } from 'react';
import { 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  Download, 
  Layers, 
  Check, 
  X,
  FileSpreadsheet
} from 'lucide-react';
import { DetailedProperty, FloorPlanItem } from '../../types/marketplace';

interface FloorPlanViewerProps {
  property: DetailedProperty;
}

const defaultPlans: FloorPlanItem[] = [
  {
    id: 'fp-1',
    bhk: '3 BHK (Type A)',
    area: '1,850 sq.ft',
    price: '₹1.25 Cr',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    dimensions: [
      { room: 'Living & Dining Room', size: '22 ft × 14 ft', area: '308 sq.ft' },
      { room: 'Master Bedroom', size: '15 ft × 13 ft', area: '195 sq.ft' },
      { room: 'Bedroom 2', size: '13 ft × 12 ft', area: '156 sq.ft' },
      { room: 'Bedroom 3 / Study', size: '12 ft × 11 ft', area: '132 sq.ft' },
      { room: 'Modular Kitchen', size: '11 ft × 8 ft', area: '88 sq.ft' },
      { room: 'Master Balcony Deck', size: '14 ft × 5 ft', area: '70 sq.ft' },
      { room: 'Utility & Dry Balcony', size: '8 ft × 4 ft', area: '32 sq.ft' }
    ]
  },
  {
    id: 'fp-2',
    bhk: '3 BHK + Servant',
    area: '2,150 sq.ft',
    price: '₹1.48 Cr',
    image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
    dimensions: [
      { room: 'Grand Living Lounge', size: '24 ft × 16 ft', area: '384 sq.ft' },
      { room: 'Master Suite', size: '16 ft × 14 ft', area: '224 sq.ft' },
      { room: 'Bedroom 2', size: '14 ft × 13 ft', area: '182 sq.ft' },
      { room: 'Bedroom 3', size: '13 ft × 12 ft', area: '156 sq.ft' },
      { room: 'Servant Quarters', size: '8 ft × 7 ft', area: '56 sq.ft' },
      { room: 'Chef\'s Kitchen', size: '13 ft × 9 ft', area: '117 sq.ft' },
      { room: 'Panoramic Balcony', size: '18 ft × 6 ft', area: '108 sq.ft' }
    ]
  }
];

export const FloorPlanViewer: React.FC<FloorPlanViewerProps> = ({ property }) => {
  const plans: FloorPlanItem[] = property.floorPlans && property.floorPlans.length > 0 
    ? property.floorPlans 
    : defaultPlans;

  const [activePlanIndex, setActivePlanIndex] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const activePlan = plans[activePlanIndex] || plans[0];

  const handleZoomIn = () => {
    setZoomLevel((prev) => Math.min(prev + 0.25, 2.5));
  };

  const handleZoomOut = () => {
    setZoomLevel((prev) => Math.max(prev - 0.25, 0.75));
  };

  const handleResetZoom = () => {
    setZoomLevel(1);
  };

  const handleDownload = () => {
    // Simulated clean instant download
    const link = document.createElement('a');
    link.href = activePlan.image;
    link.download = `${property.slug || 'property'}-floor-plan-${activePlan.bhk.replace(/\s+/g, '-').toLowerCase()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm mb-8" data-purpose="floor-plan-viewer">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
            Floor Plans & Layouts
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Architectural schematic with verified carpet area and room measurements
          </p>
        </div>

        {/* Action button: Download Plan */}
        <button
          onClick={handleDownload}
          id="btn-download-floor-plan"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors self-start sm:self-auto"
        >
          {downloadSuccess ? (
            <>
              <Check className="w-4 h-4 text-emerald-600" />
              <span className="text-emerald-700">Downloaded</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4 text-slate-600" />
              <span>Download Plan PDF</span>
            </>
          )}
        </button>
      </div>

      {/* Plan Selection Tabs */}
      {plans.length > 1 && (
        <div className="flex items-center gap-2 pb-4 overflow-x-auto border-b border-slate-100 mb-6">
          {plans.map((p, idx) => (
            <button
              key={p.id || idx}
              onClick={() => {
                setActivePlanIndex(idx);
                setZoomLevel(1);
              }}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                activePlanIndex === idx
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {p.bhk} • {p.area}
            </button>
          ))}
        </div>
      )}

      {/* Main Floor Plan Interactive Canvas / Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Interactive Graphic Viewer */}
        <div className="lg:col-span-7 bg-slate-950 rounded-2xl p-4 relative overflow-hidden flex flex-col items-center justify-center min-h-[360px] sm:min-h-[420px] shadow-inner">
          {/* Controls Bar */}
          <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-black/60 backdrop-blur-md p-1 rounded-xl z-10 border border-white/10">
            <button
              onClick={handleZoomIn}
              className="p-1.5 rounded-lg text-white hover:bg-white/20 transition-colors"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={handleZoomOut}
              className="p-1.5 rounded-lg text-white hover:bg-white/20 transition-colors"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={handleResetZoom}
              className="px-2 py-1 text-[11px] font-mono text-white/80 hover:bg-white/20 rounded-md transition-colors"
              title="Reset Zoom"
            >
              {Math.round(zoomLevel * 100)}%
            </button>
            <button
              onClick={() => setIsFullscreen(true)}
              className="p-1.5 rounded-lg text-white hover:bg-white/20 transition-colors"
              title="Fullscreen"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>

          {/* Plan Meta Stamp */}
          <div className="absolute bottom-4 left-4 z-10 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 text-white text-xs">
            <span className="font-semibold text-amber-400">{activePlan.bhk}</span> • {activePlan.area}
          </div>

          {/* Scalable Image Canvas */}
          <div className="w-full h-full flex items-center justify-center overflow-auto p-4">
            <img
              src={activePlan.image}
              alt={`${activePlan.bhk} layout schematic`}
              style={{ transform: `scale(${zoomLevel})`, transition: 'transform 0.2s ease-out' }}
              className="max-w-full max-h-[360px] object-contain select-none rounded filter contrast-125"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>

        {/* Right Side: Room Dimensions Breakdown */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <FileSpreadsheet className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
              Room Dimensions & Area Breakdown
            </h3>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50">
            <div className="divide-y divide-slate-200 text-xs sm:text-sm">
              <div className="grid grid-cols-12 px-4 py-2.5 bg-slate-100/80 font-bold text-slate-700">
                <span className="col-span-6">Space / Room</span>
                <span className="col-span-3">Dimensions</span>
                <span className="col-span-3 text-right">Carpet Area</span>
              </div>

              {Array.isArray(activePlan.dimensions) && activePlan.dimensions.map((item, idx) => (
                <div 
                  key={idx} 
                  className="grid grid-cols-12 px-4 py-3 hover:bg-white transition-colors"
                >
                  <span className="col-span-6 font-medium text-slate-800">{item.room}</span>
                  <span className="col-span-3 text-slate-500 font-mono text-xs">{item.size}</span>
                  <span className="col-span-3 text-right font-semibold text-slate-900">{item.area}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 p-3 bg-blue-50/60 rounded-xl border border-blue-100 flex items-start gap-2 text-xs text-blue-900">
            <Layers className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
            <span>
              All dimensions are approximate and based on standard architectural blueprints. Variations of ±2% may occur during on-site execution.
            </span>
          </div>
        </div>
      </div>

      {/* Fullscreen Floor Plan Modal */}
      {isFullscreen && (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col p-6 animate-fadeIn backdrop-blur-md">
          <div className="flex items-center justify-between text-white pb-4 border-b border-white/10">
            <div>
              <h3 className="text-lg font-bold">{property.title} — {activePlan.bhk}</h3>
              <p className="text-xs text-white/60">Architectural Floor Plan View</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleDownload}
                className="px-3 py-1.5 bg-white/20 hover:bg-white/30 rounded-lg text-xs font-semibold text-white flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </button>
              <button
                onClick={() => setIsFullscreen(false)}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex-1 flex items-center justify-center p-4 overflow-auto">
            <img
              src={activePlan.image}
              alt="Floor Plan Fullscreen"
              className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      )}
    </section>
  );
};
