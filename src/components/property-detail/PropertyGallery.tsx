import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { 
  Grid, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Share2, 
  Maximize2 
} from 'lucide-react';
import { DetailedProperty } from '../../types/marketplace';

interface PropertyGalleryProps {
  property: DetailedProperty;
}

interface CategorizedPhoto {
  url: string;
  category: string;
  caption: string;
}

export const PropertyGallery: React.FC<PropertyGalleryProps> = ({ property }) => {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [fullscreenIndex, setFullscreenIndex] = useState<number | null>(null);
  const [touchStart, setTouchStart] = useState<number | null>(null);

  // Group images into categories
  const photos: CategorizedPhoto[] = useMemo(() => {
    const rawImages = property.images || [];
    const categories = ['Exterior', 'Living Room', 'Bedroom', 'Kitchen', 'Bathroom', 'Amenities', 'View'];
    
    return rawImages.map((url, i) => {
      const cat = categories[i % categories.length];
      return {
        url,
        category: cat,
        caption: `${cat} View • ${property.title}`
      };
    });
  }, [property.images, property.title]);

  const categories = useMemo(() => {
    const list = ['All'];
    photos.forEach(p => {
      if (!list.includes(p.category)) list.push(p.category);
    });
    return list;
  }, [photos]);

  const filteredPhotos = useMemo(() => {
    if (activeCategory === 'All') return photos;
    return photos.filter(p => p.category === activeCategory);
  }, [photos, activeCategory]);

  const nextPhoto = useCallback(() => {
    if (fullscreenIndex === null) return;
    setFullscreenIndex((fullscreenIndex + 1) % filteredPhotos.length);
  }, [fullscreenIndex, filteredPhotos.length]);

  const prevPhoto = useCallback(() => {
    if (fullscreenIndex === null) return;
    setFullscreenIndex((fullscreenIndex - 1 + filteredPhotos.length) % filteredPhotos.length);
  }, [fullscreenIndex, filteredPhotos.length]);

  useEffect(() => {
    if (fullscreenIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreenIndex(null);
      if (e.key === 'ArrowRight') nextPhoto();
      if (e.key === 'ArrowLeft') prevPhoto();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [fullscreenIndex, nextPhoto, prevPhoto]);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null) return;
    const touchEnd = e.changedTouches[0].clientX;
    const distance = touchStart - touchEnd;
    if (distance > 50) nextPhoto();
    else if (distance < -50) prevPhoto();
    setTouchStart(null);
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm mb-8" data-purpose="property-gallery">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
            Property Photo Showcase
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            High-definition real captures of interiors, elevations, and landscaped grounds
          </p>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => {
              setActiveCategory(cat);
              setFullscreenIndex(null);
            }}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
              activeCategory === cat
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {cat} {cat === 'All' ? `(${photos.length})` : ''}
          </button>
        ))}
      </div>

      {/* Gallery Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
        {filteredPhotos.map((photo, index) => (
          <div
            key={index}
            onClick={() => setFullscreenIndex(index)}
            className="group relative h-44 sm:h-52 rounded-xl overflow-hidden cursor-pointer bg-slate-100 border border-slate-200/60 shadow-xs hover:shadow-md transition-all"
          >
            <img
              src={photo.url}
              alt={photo.caption}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-3 text-white">
              <span className="self-end p-1.5 rounded-lg bg-black/40 backdrop-blur-sm">
                <Maximize2 className="w-3.5 h-3.5" />
              </span>
              <div>
                <span className="text-[11px] font-semibold tracking-wider text-amber-400 uppercase">
                  {photo.category}
                </span>
                <p className="text-xs font-medium text-slate-100 line-clamp-1">
                  {photo.caption}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Fullscreen Photo Modal */}
      {fullscreenIndex !== null && filteredPhotos[fullscreenIndex] && (
        <div 
          className="fixed inset-0 z-50 bg-black/95 text-white flex flex-col animate-fadeIn backdrop-blur-md"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-black/40">
            <div>
              <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">
                {filteredPhotos[fullscreenIndex].category}
              </span>
              <p className="text-sm text-slate-300">
                Photo {fullscreenIndex + 1} of {filteredPhotos.length}
              </p>
            </div>
            <button
              onClick={() => setFullscreenIndex(null)}
              className="p-2 rounded-lg bg-white/10 hover:bg-rose-600/80 text-white transition-colors"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Main Photo View */}
          <div className="flex-1 relative flex items-center justify-center p-4 md:p-8">
            <img
              src={filteredPhotos[fullscreenIndex].url}
              alt={filteredPhotos[fullscreenIndex].caption}
              className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
              referrerPolicy="no-referrer"
            />

            <button
              onClick={prevPhoto}
              className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center border border-white/20 transition-transform active:scale-95"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <button
              onClick={nextPhoto}
              className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center border border-white/20 transition-transform active:scale-95"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* Thumbnails Filmstrip */}
          <div className="px-6 py-3 border-t border-white/10 bg-black/60 overflow-x-auto">
            <div className="flex items-center gap-2 max-w-4xl mx-auto">
              {filteredPhotos.map((p, i) => (
                <button
                  key={i}
                  onClick={() => setFullscreenIndex(i)}
                  className={`w-16 h-12 rounded-md overflow-hidden border-2 flex-shrink-0 transition-all ${
                    fullscreenIndex === i ? 'border-blue-500 scale-105' : 'border-transparent opacity-50 hover:opacity-100'
                  }`}
                >
                  <img
                    src={p.url}
                    alt="thumb"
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
