import React, { useState, useEffect, useCallback } from 'react';
import { 
  Heart, 
  Share2, 
  ShieldCheck, 
  Sparkles, 
  Grid, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Maximize2,
  Check
} from 'lucide-react';
import { DetailedProperty } from '../../types/marketplace';

interface PropertyHeroGalleryProps {
  property: DetailedProperty;
  isSaved: boolean;
  onToggleSave: () => void;
  onOpenFullscreen?: (initialIndex?: number) => void;
}

export const PropertyHeroGallery: React.FC<PropertyHeroGalleryProps> = ({
  property,
  isSaved,
  onToggleSave,
}) => {
  const images = property.images && property.images.length > 0 
    ? property.images 
    : ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80'];

  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [copiedShare, setCopiedShare] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);

  const openFullscreen = (index: number) => {
    setActiveImageIndex(index);
    setIsFullscreenOpen(true);
  };

  const closeFullscreen = () => {
    setIsFullscreenOpen(false);
  };

  const nextImage = useCallback(() => {
    setActiveImageIndex((prev) => (prev + 1) % images.length);
  }, [images.length]);

  const prevImage = useCallback(() => {
    setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  // Keyboard navigation for fullscreen viewer
  useEffect(() => {
    if (!isFullscreenOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeFullscreen();
      if (e.key === 'ArrowRight') nextImage();
      if (e.key === 'ArrowLeft') prevImage();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreenOpen, nextImage, prevImage]);

  // Touch swipe handling
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null) return;
    const touchEnd = e.changedTouches[0].clientX;
    const distance = touchStart - touchEnd;
    if (distance > 50) {
      nextImage();
    } else if (distance < -50) {
      prevImage();
    }
    setTouchStart(null);
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (navigator.share) {
      navigator.share({
        title: property.title,
        text: `View this exclusive property on 99 HECTARES: ${property.title} in ${property.locality}, ${property.city}`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    }
  };

  const mainImage = images[0];
  const sideImages = images.slice(1, 5);

  return (
    <section className="relative w-full mb-8" data-purpose="property-hero-gallery">
      {/* Desktop Gallery Grid: Left large, Right 2-4 stacked */}
      <div className="hidden md:grid md:grid-cols-4 gap-3 h-[480px] lg:h-[520px] rounded-2xl overflow-hidden shadow-sm bg-slate-900">
        {/* Left Large Main Image */}
        <div 
          onClick={() => openFullscreen(0)}
          className="relative md:col-span-2 lg:col-span-2 group cursor-pointer overflow-hidden bg-slate-800"
        >
          <img
            src={mainImage}
            alt={property.title}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20 group-hover:opacity-75 transition-opacity" />

          {/* Top Left Badges */}
          <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2 z-10">
            {property.featured && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-amber-500 text-slate-950 shadow-md backdrop-blur-sm">
                <Sparkles className="w-3.5 h-3.5 fill-current" />
                Featured
              </span>
            )}
            {property.verified && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-blue-600 text-white shadow-md backdrop-blur-sm">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified
              </span>
            )}
            {property.status && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-slate-900/80 text-white backdrop-blur-md border border-white/10">
                {property.status}
              </span>
            )}
          </div>

          <div className="absolute bottom-4 left-4 text-white/90 text-xs font-medium flex items-center gap-1.5 bg-black/40 px-2.5 py-1 rounded-md backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity">
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Click to expand main view</span>
          </div>
        </div>

        {/* Right Stacked/Grid Images */}
        <div className="md:col-span-2 lg:col-span-2 grid grid-cols-2 gap-3 h-full">
          {sideImages.map((img, idx) => {
            const actualIndex = idx + 1;
            const isLastVisible = idx === 3 || actualIndex === images.length - 1;
            const remainingCount = images.length - 5;

            return (
              <div
                key={actualIndex}
                onClick={() => openFullscreen(actualIndex)}
                className="relative group cursor-pointer overflow-hidden rounded-lg bg-slate-800 h-[234px] lg:h-[254px]"
              >
                <img
                  src={img}
                  alt={`${property.title} preview ${actualIndex}`}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/15 group-hover:bg-black/35 transition-colors" />

                {/* Remaining photos overlay on last box if more than 5 */}
                {idx === 3 && remainingCount > 0 && (
                  <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-[2px] flex flex-col items-center justify-center text-white transition-colors group-hover:bg-slate-950/80">
                    <Grid className="w-6 h-6 mb-1 text-amber-400" />
                    <span className="text-lg font-bold">+{remainingCount} Photos</span>
                    <span className="text-xs text-slate-300 font-medium">View all</span>
                  </div>
                )}
              </div>
            );
          })}
          {/* Fill if less than 4 side images */}
          {sideImages.length < 4 && (
            <div 
              onClick={() => openFullscreen(0)}
              className="bg-slate-800/80 border border-slate-700 rounded-lg flex flex-col items-center justify-center text-slate-400 cursor-pointer hover:bg-slate-800 transition-colors"
            >
              <Grid className="w-8 h-8 text-blue-500 mb-2" />
              <span className="text-sm font-medium text-slate-300">View Full Showcase</span>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Swipe / Carousel Hero */}
      <div className="md:hidden relative h-[320px] rounded-2xl overflow-hidden shadow-sm bg-slate-900">
        <img
          src={images[activeImageIndex]}
          alt={property.title}
          className="w-full h-full object-cover"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />

        {/* Mobile Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          {property.featured && (
            <span className="px-2.5 py-0.5 rounded text-[11px] font-semibold bg-amber-500 text-slate-950">
              Featured
            </span>
          )}
          {property.verified && (
            <span className="px-2.5 py-0.5 rounded text-[11px] font-semibold bg-blue-600 text-white">
              Verified
            </span>
          )}
        </div>

        {/* Mobile Next / Prev Buttons */}
        <button
          onClick={prevImage}
          className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center backdrop-blur-sm active:scale-95"
          aria-label="Previous photo"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={nextImage}
          className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center backdrop-blur-sm active:scale-95"
          aria-label="Next photo"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Mobile Photo Counter */}
        <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-black/60 text-white text-xs font-medium backdrop-blur-md">
          {activeImageIndex + 1} / {images.length}
        </div>
      </div>

      {/* Top Right Floating Action Controls (Share, Save) */}
      <div className="absolute top-4 right-4 flex items-center gap-2 z-20">
        <button
          onClick={handleShare}
          id="btn-hero-share"
          className="relative inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/90 hover:bg-white text-slate-800 text-xs font-semibold shadow-lg backdrop-blur-md transition-all active:scale-95 border border-slate-200/50"
          title="Share Property"
        >
          {copiedShare ? (
            <>
              <Check className="w-4 h-4 text-emerald-600" />
              <span className="text-emerald-700">Copied!</span>
            </>
          ) : (
            <>
              <Share2 className="w-4 h-4 text-slate-600" />
              <span>Share</span>
            </>
          )}
        </button>

        <button
          onClick={onToggleSave}
          id="btn-hero-favourite"
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold shadow-lg backdrop-blur-md transition-all active:scale-95 border ${
            isSaved
              ? 'bg-rose-50 text-rose-600 border-rose-200'
              : 'bg-white/90 hover:bg-white text-slate-800 border-slate-200/50'
          }`}
          title={isSaved ? 'Saved in Wishlist' : 'Add to Wishlist'}
        >
          <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-500 text-rose-500' : 'text-slate-600'}`} />
          <span>{isSaved ? 'Saved' : 'Favourite'}</span>
        </button>
      </div>

      {/* Bottom Floating "View All Photos" Trigger */}
      <div className="absolute bottom-4 right-4 z-20">
        <button
          onClick={() => openFullscreen(0)}
          id="btn-view-all-photos"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/95 hover:bg-white text-slate-900 text-xs font-semibold shadow-lg backdrop-blur-md border border-slate-200/80 transition-all hover:shadow-xl active:scale-95"
        >
          <Grid className="w-4 h-4 text-blue-600" />
          <span>View all {images.length} photos</span>
        </button>
      </div>

      {/* Fullscreen Modal Image Viewer */}
      {isFullscreenOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/95 text-white flex flex-col select-none animate-fadeIn backdrop-blur-lg"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-black/40">
            <div className="flex items-center space-x-3">
              <span className="text-sm font-semibold tracking-wide text-amber-400 uppercase">
                {property.title}
              </span>
              <span className="text-xs text-white/50">•</span>
              <span className="text-xs text-white/70">
                Photo {activeImageIndex + 1} of {images.length}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleShare}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                title="Share"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <button
                onClick={closeFullscreen}
                id="btn-close-gallery-modal"
                className="p-2 rounded-lg bg-white/10 hover:bg-rose-600/80 text-white transition-colors"
                title="Close (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Main Viewer Area */}
          <div className="flex-1 relative flex items-center justify-center p-4 md:p-8 overflow-hidden">
            <img
              src={images[activeImageIndex]}
              alt={`Fullscreen ${activeImageIndex + 1}`}
              className="max-w-full max-h-full object-contain rounded-lg shadow-2xl transition-all duration-300"
              referrerPolicy="no-referrer"
            />

            {/* Prev Button */}
            <button
              onClick={prevImage}
              id="btn-gallery-prev"
              className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center border border-white/20 transition-all hover:scale-105 active:scale-95 shadow-xl"
              title="Previous Photo (Left Arrow)"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            {/* Next Button */}
            <button
              onClick={nextImage}
              id="btn-gallery-next"
              className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center border border-white/20 transition-all hover:scale-105 active:scale-95 shadow-xl"
              title="Next Photo (Right Arrow)"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* Thumbnail Filmstrip at Bottom */}
          <div className="px-6 py-4 border-t border-white/10 bg-black/60 overflow-x-auto scrollbar-thin">
            <div className="flex items-center gap-2 max-w-5xl mx-auto">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImageIndex(i)}
                  className={`relative flex-shrink-0 w-20 h-14 rounded-md overflow-hidden border-2 transition-all ${
                    activeImageIndex === i
                      ? 'border-blue-500 scale-105 shadow-md'
                      : 'border-transparent opacity-50 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img}
                    alt={`Thumb ${i + 1}`}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
