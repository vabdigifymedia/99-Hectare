import React, { useState, useRef } from 'react';
import { Compass, RotateCw, Maximize2, X, Sparkles } from 'lucide-react';
import { DetailedProperty } from '../../types/marketplace';

interface Property360ViewerProps {
  property: DetailedProperty;
}

export const Property360Viewer: React.FC<Property360ViewerProps> = ({ property }) => {
  const [is360Active, setIs360Active] = useState(false);
  const [rotationOffset, setRotationOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<number>(0);
  const initialOffsetRef = useRef<number>(0);

  const panoramaUrl = property.images && property.images[0] 
    ? property.images[0] 
    : 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=85';

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStartRef.current = e.clientX;
    initialOffsetRef.current = rotationOffset;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const delta = e.clientX - dragStartRef.current;
    setRotationOffset(initialOffsetRef.current + delta * 0.4);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm mb-8" data-purpose="virtual-360-tour">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 mb-2">
            <Compass className="w-3.5 h-3.5 text-amber-600 animate-spin-slow" />
            360° Virtual Experience
          </div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
            Immersive 360° Walkthrough
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Walk through rooms, examine layouts, and view finishes as if you were physically on site
          </p>
        </div>

        <button
          onClick={() => setIs360Active(true)}
          id="btn-enter-360-tour"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold shadow-sm transition-all hover:shadow self-start sm:self-auto active:scale-95"
        >
          <RotateCw className="w-4 h-4 text-amber-400" />
          <span>Launch Fullscreen 360°</span>
        </button>
      </div>

      {/* Embedded 360 interactive canvas card */}
      <div 
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="relative h-72 sm:h-96 rounded-2xl overflow-hidden bg-slate-950 cursor-grab active:cursor-grabbing select-none border border-slate-800 group"
      >
        {/* Repeating panoramic background image */}
        <div 
          className="absolute inset-0 w-[200%] h-full bg-cover bg-center transition-transform"
          style={{
            backgroundImage: `url(${panoramaUrl})`,
            transform: `translateX(${rotationOffset % 100}px) scale(1.05)`,
            filter: 'brightness(0.92)'
          }}
        />

        {/* Ambient Overlay & Vignette */}
        <div className="absolute inset-0 bg-radial-gradient from-transparent via-black/20 to-black/60 pointer-events-none" />

        {/* Center Prompt & Rotation Compass */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <div className="w-16 h-16 rounded-full bg-black/60 border border-white/20 backdrop-blur-md flex items-center justify-center text-white shadow-2xl group-hover:scale-110 transition-transform">
            <RotateCw className="w-8 h-8 text-amber-400 animate-pulse" />
          </div>
          <span className="mt-3 text-xs font-semibold uppercase tracking-widest text-white/90 bg-black/60 px-3.5 py-1.5 rounded-full backdrop-blur-sm border border-white/10">
            Click & Drag to Rotate 360°
          </span>
        </div>

        {/* Bottom Bar Info */}
        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white/80 text-xs pointer-events-none">
          <div className="flex items-center gap-2 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Living Lounge & Balcony Deck</span>
          </div>
          <span className="bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 hidden sm:inline">
            Virtual Reality Ready (WebXR)
          </span>
        </div>
      </div>

      {/* Fullscreen 360 View Modal */}
      {is360Active && (
        <div 
          className="fixed inset-0 z-50 bg-black text-white flex flex-col animate-fadeIn select-none"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/15 bg-black/80 backdrop-blur-md z-10">
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-1 rounded bg-amber-500 text-slate-950 font-bold text-xs">
                360° TOUR
              </span>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-white">{property.title}</h3>
                <p className="text-xs text-slate-400">Panoramic Virtual Walkthrough</p>
              </div>
            </div>

            <button
              onClick={() => setIs360Active(false)}
              className="p-2 rounded-lg bg-white/15 hover:bg-rose-600/90 text-white transition-colors"
              title="Exit 360 View"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Fullscreen Panorama */}
          <div className="flex-1 relative overflow-hidden cursor-grab active:cursor-grabbing">
            <div 
              className="absolute inset-0 w-[300%] h-full bg-cover bg-center"
              style={{
                backgroundImage: `url(${panoramaUrl})`,
                transform: `translateX(${rotationOffset}px) scale(1.1)`,
              }}
            />
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/50 via-transparent to-black/30" />

            {/* In-view instructions */}
            <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-md px-4 py-2 rounded-full border border-white/15 text-xs text-slate-200 pointer-events-none flex items-center gap-2">
              <RotateCw className="w-3.5 h-3.5 text-amber-400" />
              <span>Drag left or right to inspect the entire perimeter</span>
            </div>

            {/* Reset button */}
            <button
              onClick={() => setRotationOffset(0)}
              className="absolute bottom-6 right-6 px-4 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-semibold backdrop-blur-md border border-white/20 transition-all"
            >
              Reset View Center
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
