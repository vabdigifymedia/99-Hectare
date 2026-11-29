import React, { useState, useEffect } from 'react';
import { Heart, ChevronLeft, ChevronRight, ArrowRight, MapPin, Sparkles } from 'lucide-react';
import { CITY_SPOTLIGHTS } from '../data/properties';
import { CitySpotlight } from '../types';
import { propertiesService, projectsService } from '../api';

interface ExploreIndiaProps {
  onSelectCityFilter: (cityName: string) => void;
  onOpenCityDetail: (city: CitySpotlight) => void;
}

export const ExploreIndia: React.FC<ExploreIndiaProps> = ({
  onSelectCityFilter,
  onOpenCityDetail,
}) => {
  const cityKeys = Object.keys(CITY_SPOTLIGHTS);
  const [selectedCityKey, setSelectedCityKey] = useState<string>('gurgaon');
  const [isCityLiked, setIsCityLiked] = useState(false);
  const [cityPropCount, setCityPropCount] = useState<number | null>(null);
  const [cityProjCount, setCityProjCount] = useState<number | null>(null);

  const currentCity = CITY_SPOTLIGHTS[selectedCityKey] || CITY_SPOTLIGHTS['gurgaon'];

  useEffect(() => {
    let active = true;
    propertiesService
      .list({ city: selectedCityKey, page: 1, page_size: 1 })
      .then((res) => {
        if (active && typeof res?.total === 'number') setCityPropCount(res.total);
      })
      .catch(() => {
        if (active) setCityPropCount(null);
      });
    projectsService
      .list({ page: 1, page_size: 1 })
      .then((res) => {
        if (active && typeof res?.total === 'number') setCityProjCount(res.total);
      })
      .catch(() => {
        if (active) setCityProjCount(null);
      });
    return () => {
      active = false;
    };
  }, [selectedCityKey]);

  const handleNextCity = () => {
    const currentIndex = cityKeys.indexOf(selectedCityKey);
    const nextIndex = (currentIndex + 1) % cityKeys.length;
    setSelectedCityKey(cityKeys[nextIndex]);
  };

  const handlePrevCity = () => {
    const currentIndex = cityKeys.indexOf(selectedCityKey);
    const prevIndex = (currentIndex - 1 + cityKeys.length) % cityKeys.length;
    setSelectedCityKey(cityKeys[prevIndex]);
  };

  // Pins matching the visual mockup layout
  const mapPins: { id: string; name: string; top: string; left: string; isGold?: boolean }[] = [
    { id: 'delhi', name: 'Delhi', top: '10%', left: '52%', isGold: true },
    { id: 'gurgaon', name: 'Gurgaon', top: '22%', left: '56%' },
    { id: 'jaipur', name: 'Jaipur', top: '28%', left: '40%' },
    { id: 'mumbai', name: 'Mumbai', top: '48%', left: '41%' },
    { id: 'pune', name: 'Pune', top: '58%', left: '45%' },
    { id: 'kolkata', name: 'Kolkata', top: '48%', left: '78%' },
    { id: 'hyderabad', name: 'Hyderabad', top: '62%', left: '57%' },
    { id: 'bangalore', name: 'Bangalore', top: '78%', left: '54%', isGold: true },
    { id: 'chennai', name: 'Chennai', top: '82%', left: '67%' },
  ];

  return (
    <section className="py-14 bg-white" data-purpose="city-discovery">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Split Panel Layout: Dark India Map Left & Featured City Spotlight Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Left Side: Interactive India Map Box (Navy) */}
          <div className="lg:col-span-7 bg-[#071328] rounded-2xl p-6 sm:p-8 text-white relative overflow-hidden flex flex-col justify-between shadow-xl min-h-[380px]">
            
            {/* Background Constellation / Glowing Map Simulation */}
            <div className="absolute inset-0 opacity-30 pointer-events-none">
              <svg className="w-full h-full" viewBox="0 0 600 400" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M 280,40 L 320,60 L 330,110 L 300,160 L 260,190 L 230,220 L 270,300 L 290,360 L 240,300 L 210,230 L 230,150 L 260,100 Z"
                  fill="#1e3a8a"
                  fillOpacity="0.12"
                  stroke="#3b82f6"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                {/* Network Node Lines */}
                <line x1="280" y1="90" x2="310" y2="110" stroke="#60a5fa" strokeWidth="1" strokeOpacity="0.6" />
                <line x1="250" y1="130" x2="280" y2="90" stroke="#60a5fa" strokeWidth="1" strokeOpacity="0.6" />
                <line x1="230" y1="210" x2="250" y2="230" stroke="#60a5fa" strokeWidth="1" strokeOpacity="0.6" />
                <line x1="250" y1="230" x2="290" y2="250" stroke="#60a5fa" strokeWidth="1" strokeOpacity="0.6" />
                <line x1="290" y1="250" x2="270" y2="300" stroke="#60a5fa" strokeWidth="1" strokeOpacity="0.6" />
                <line x1="270" y1="300" x2="320" y2="310" stroke="#60a5fa" strokeWidth="1" strokeOpacity="0.6" />
                <line x1="310" y1="110" x2="380" y2="190" stroke="#60a5fa" strokeWidth="1" strokeOpacity="0.6" />
              </svg>
            </div>

            {/* Content Header */}
            <div className="relative z-10 max-w-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-400 mb-1">
                Explore India
              </p>
              <h3 className="text-2xl sm:text-3xl font-serif font-bold text-white mb-2">
                Find Properties in Your Preferred City
              </h3>
              <p className="text-xs sm:text-sm text-slate-300">
                From metro cities to emerging hotspots, explore real estate opportunities across India.
              </p>
            </div>

            {/* Glowing Interactive Map Pins */}
            <div className="relative z-10 my-8 h-48 sm:h-56 w-full">
              {mapPins.map((pin) => {
                const isCurrent = selectedCityKey === pin.id;
                return (
                  <button
                    key={pin.id}
                    onClick={() => setSelectedCityKey(pin.id)}
                    style={{ top: pin.top, left: pin.left }}
                    className={`absolute flex items-center gap-1.5 group cursor-pointer transition-all transform -translate-x-1/2 -translate-y-1/2 p-1 rounded-md focus:outline-none ${
                      isCurrent ? 'scale-125 z-20' : 'hover:scale-110 z-10'
                    }`}
                  >
                    <span
                      className={`rounded-full transition-all ${
                        isCurrent
                          ? 'w-3.5 h-3.5 bg-amber-400 ring-4 ring-amber-400/50 shadow-lg shadow-amber-400/50'
                          : pin.isGold
                          ? 'w-2.5 h-2.5 bg-amber-400 ring-4 ring-amber-400/30 animate-pulse'
                          : 'w-2.5 h-2.5 bg-blue-400 ring-4 ring-blue-400/30'
                      }`}
                    />
                    <span
                      className={`text-[11px] font-semibold transition-colors ${
                        isCurrent
                          ? 'text-amber-300 bg-slate-900/80 px-1.5 py-0.5 rounded shadow'
                          : 'text-slate-200 group-hover:text-amber-300'
                      }`}
                    >
                      {pin.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Bottom CTA Button */}
            <div className="relative z-10 flex items-center justify-between">
              <button
                onClick={() => {
                  onSelectCityFilter(currentCity.name);
                }}
                className="inline-flex items-center px-5 py-2.5 rounded-full text-xs font-semibold text-white border border-white/20 bg-white/5 hover:bg-white/10 transition cursor-pointer"
              >
                <span>Explore All Locations</span>
                <ArrowRight className="w-3.5 h-3.5 ml-2" />
              </button>

              <span className="text-[11px] text-slate-400 hidden sm:inline">
                Click any city node to preview
              </span>
            </div>

          </div>

          {/* Right Side: Spotlight City Card (Showcasing Current City) */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between transition-all">
            <div>
              {/* Banner Skyline Photo */}
              <div className="relative h-44 w-full overflow-hidden bg-slate-900">
                <img
                  alt={`${currentCity.name} Skyline`}
                  src={currentCity.image}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                
                <button
                  onClick={() => setIsCityLiked(!isCityLiked)}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center text-xs backdrop-blur-sm transition cursor-pointer"
                  title="Bookmark City"
                >
                  <Heart className={`w-4 h-4 ${isCityLiked ? 'fill-red-500 text-red-500' : 'text-white'}`} />
                </button>

                <div className="absolute bottom-3 left-4 text-white">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-amber-300">
                    {currentCity.state}
                  </span>
                  <span className="text-xs ml-2 bg-emerald-500/80 text-white font-bold px-2 py-0.5 rounded-full">
                    {currentCity.growthRate}
                  </span>
                </div>
              </div>

              {/* City Metrics & Stats */}
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-xl font-serif font-bold text-slate-900">
                    {currentCity.name}
                  </h4>
                  <div className="flex items-center space-x-1 text-slate-400">
                    <button
                      onClick={handlePrevCity}
                      className="w-7 h-7 rounded border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition cursor-pointer"
                      title="Previous City"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={handleNextCity}
                      className="w-7 h-7 rounded border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition cursor-pointer"
                      title="Next City"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* 3-Column Metrics Strip */}
                <div className="grid grid-cols-3 gap-3 py-3 border-y border-slate-100 mb-5 text-center sm:text-left">
                  <div>
                    <span className="block text-lg sm:text-xl font-bold text-slate-900">
                      {cityPropCount !== null ? cityPropCount : currentCity.propertiesCount}
                    </span>
                    <span className="block text-[11px] text-slate-500">Properties</span>
                  </div>
                  <div>
                    <span className="block text-lg sm:text-xl font-bold text-slate-900">
                      {currentCity.avgPrice}
                    </span>
                    <span className="block text-[11px] text-slate-500">Avg. Price</span>
                  </div>
                  <div>
                    <span className="block text-lg sm:text-xl font-bold text-slate-900">
                      {cityProjCount !== null ? cityProjCount : currentCity.newProjectsCount}
                    </span>
                    <span className="block text-[11px] text-slate-500">New Projects</span>
                  </div>
                </div>

                {/* Popular Property Types Tags */}
                <div>
                  <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Popular Property Types
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {currentCity.popularTypes.map((type, idx) => (
                      <span
                        key={type}
                        className={`px-3 py-1 rounded-full text-xs font-medium border ${
                          idx === 0
                            ? 'bg-blue-50 text-blue-700 border-blue-100'
                            : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}
                      >
                        {type}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Action Buttons */}
            <div className="px-6 pb-6 pt-2 flex items-center justify-between border-t border-slate-50">
              <button
                onClick={() => onSelectCityFilter(currentCity.name)}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-medium text-xs flex items-center gap-1.5 shadow-sm transition cursor-pointer active:scale-95"
              >
                <span>Explore {currentCity.name}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => onOpenCityDetail(currentCity)}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 transition cursor-pointer"
              >
                <span>View Details</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
