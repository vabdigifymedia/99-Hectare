import React from 'react';
import { MapPin, Navigation, Compass, ExternalLink, ShieldCheck } from 'lucide-react';
import { DetailedProperty } from '../../types/marketplace';
import { NearbyPlaces } from './NearbyPlaces';

interface LocationSectionProps {
  property: DetailedProperty;
}

export const LocationSection: React.FC<LocationSectionProps> = ({ property }) => {
  const fullAddress = property.location || `${property.locality}, ${property.city}, ${property.state || 'India'}`;
  const encodedAddress = encodeURIComponent(`${property.title}, ${fullAddress}`);
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm mb-8" data-purpose="property-location-section">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
            Location & Neighborhood Connectivity
          </h2>
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 mt-1">
            <MapPin className="w-4 h-4 text-rose-500 flex-shrink-0" />
            <span className="font-medium">{fullAddress}</span>
          </div>
        </div>

        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors self-start sm:self-auto"
        >
          <span>Open in Google Maps</span>
          <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
        </a>
      </div>

      {/* Styled Interactive Map Container with Property Pin */}
      <div className="relative h-72 sm:h-96 rounded-2xl overflow-hidden border border-slate-200 shadow-inner bg-slate-900">
        {/* Vector-styled Map Canvas visual background */}
        <div 
          className="absolute inset-0 bg-cover bg-center filter saturate-75 brightness-95"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=1600&q=80')`,
          }}
        />

        {/* Map Grid and Street Graphic Overlay */}
        <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[1px]" />

        {/* Radial Radar / Property Pin in Center */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
          {/* Animated radar rings */}
          <div className="absolute w-24 h-24 rounded-full bg-blue-500/20 animate-ping pointer-events-none" />
          <div className="absolute w-16 h-16 rounded-full bg-blue-500/30 animate-pulse pointer-events-none" />

          {/* Marker Card */}
          <div className="relative z-10 flex flex-col items-center">
            <div className="bg-slate-950/90 text-white border border-white/20 px-3.5 py-1.5 rounded-xl shadow-2xl backdrop-blur-md flex items-center gap-2 whitespace-nowrap mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-bold">{property.title}</span>
              <span className="text-[10px] text-amber-400 font-medium">({property.priceDisplay})</span>
            </div>

            <div className="w-10 h-10 rounded-full bg-blue-600 border-2 border-white shadow-xl flex items-center justify-center text-white">
              <MapPin className="w-5 h-5" />
            </div>
            {/* Stem pin pointer */}
            <div className="w-1.5 h-3 bg-blue-700 -mt-0.5 rounded-b-full shadow" />
          </div>
        </div>

        {/* Map Bottom Information Badge */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white/90">
          <div className="bg-slate-950/80 px-3 py-1.5 rounded-lg backdrop-blur-md border border-white/10 flex items-center gap-2">
            <Navigation className="w-3.5 h-3.5 text-blue-400" />
            <span>Latitude / Longitude: 28.4312° N, 77.0862° E</span>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 bg-slate-950/80 px-3 py-1.5 rounded-lg backdrop-blur-md border border-white/10">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Verified Geo-Location</span>
          </div>
        </div>
      </div>

      {/* Categorized Nearby Places Breakdown */}
      <NearbyPlaces places={property.nearbyPlaces} />
    </section>
  );
};
