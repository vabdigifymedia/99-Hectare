import React, { useState, useEffect } from 'react';
import { 
  Home, 
  Key, 
  Building2, 
  Briefcase, 
  MountainSnow, 
  MapPin, 
  Search, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight, 
  Compass,
  Check
} from 'lucide-react';
import { PropertyMode, FilterState } from '../types';
import { locationsService } from '../api';

interface HeroSectionProps {
  filterState: FilterState;
  onFilterChange: (filters: Partial<FilterState>) => void;
  onExecuteSearch: () => void;
}

const HERO_SLIDES = [
  {
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBcL9RP8JyhmchlX6-qsQqUfp9pou8tLKCOcmAaKtC-ip0qc_gnYjfbNNGK2H_4rYtFbDQtgGHxK87SCIyeLivkFlaCNgpguhrkS-DTCOjuOGqbtUC7zbnhGG3AImm58C-CKuZC1i-rrYyNZxK8HPivk3HcdvrVnrM_zly-flZ7zFVD12T62ENtsN-AppL0FJZsAPGs0Kfi5KnMgBj5XF9M7Ny0-gQ9-g396WCCxEZ3JZBr-lbNvBmJlw',
    title: 'Indian Luxury High-rise Evening Twilight',
    caption: 'Curated Indian Luxury Residences & High-Yield Assets'
  },
  {
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB1faHdwbn5cfkD4mFCgihlzoQ0qL92z_yjkHe5Od44gvJUwDbVfv8x_CaRCVbaOMpapatX3PvOsgM1LxhAmSu0pJ5ekC7cHnly8GBHU48k9ziTwv0Vxe0wkrJbYlY5SL5_nJSh-nlyV8nI54EQPxEiQYrTOfwEkqxgg60Dmqtu4-YeTH99LH7ldvBhMglD_zDTVulDyNVPGOwjnFZr4duEKLWPOJLGvQA_AFYjLNzfDf1trX3f_Hutjg',
    title: 'Modern Architecture Luxury Villas',
    caption: 'Private Sanctuaries in India’s Top Metros'
  },
  {
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBpsFmh056ks3hl71vGgW46wRnHgC5gnoitmllcgqives_2xyppNG2hHerpbCrSkVLmXaHtgcZYPHc7KnBoKD16FFvBq4GwETAidVsSzv4wde-xtCH7P0HKbgRflPk0mtdZvjRe_1t6U_iaLTqYxghYtXpLxODYmdtBARWefuZ7d5mdqYGVoPAgacFL0-jLh5uZ03Ayr23DgduJ_Kq9yIO6sYPdINmNflSD--423Ta6IiGNIBgDprfUKA',
    title: 'Golf Course Extension Road High-End Living',
    caption: 'World-Class Township Infra & RERA Protection'
  },
  {
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCqS8qeThCmDc0Adnij_sR0Z3w2HNqq2AxdYA7SXHO2i0X3j0QLwQrowxB8znU569YANeGGRMQdwZ2QHkmV6cPnm_6uXBAHBhXzJInB75ZuarJQrsN6MyODebuOOxWhpetEyZGSsrRj--H0W6U5TKbNhT6pu6uSr2XDlQVAZjKMxoCituZCJsvmNcFAeFQ7iqMzyqUsomzuhFgeOHz4znlK619AXsVEOJ9nnxmxBnRv4KkZgRaPdBDIzA',
    title: 'Lakeside Penthouses & Bangalore Sky Suites',
    caption: 'High Rental Yield Grade-A Developments'
  }
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  filterState,
  onFilterChange,
  onExecuteSearch,
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [openDropdown, setOpenDropdown] = useState<'type' | 'budget' | 'bhk' | null>(null);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [citySuggestions, setCitySuggestions] = useState<string[]>([]);

  useEffect(() => {
    Promise.all([
      locationsService.listCities().catch(() => null),
      locationsService.listLocalities().catch(() => null),
    ]).then(([citiesRes, locRes]) => {
      const cityNames = (citiesRes?.data || []).map((c) => c.name);
      const cityMap = new Map((citiesRes?.data || []).map((c) => [c.id, c.name]));
      const localityLabels = (locRes?.data || []).map((l) => {
        const cName = cityMap.get(l.city_id);
        return cName ? `${l.name}, ${cName}` : l.name;
      });
      setCitySuggestions(Array.from(new Set([...cityNames, ...localityLabels])));
    });
  }, []);

  // Auto rotate slides every 8 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const handlePrevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const propertyModes: { mode: PropertyMode; label: string; icon: React.ReactNode }[] = [
    { mode: 'Buy', label: 'Buy', icon: <Home className="w-3.5 h-3.5" /> },
    { mode: 'Rent', label: 'Rent', icon: <Key className="w-3.5 h-3.5" /> },
    { mode: 'Projects', label: 'Projects', icon: <Building2 className="w-3.5 h-3.5" /> },
    { mode: 'Commercial', label: 'Commercial', icon: <Briefcase className="w-3.5 h-3.5" /> },
    { mode: 'Land', label: 'Land', icon: <MountainSnow className="w-3.5 h-3.5" /> },
  ];

  const propertyTypes = ['All Types', 'Apartment', 'Villa', 'Plot', 'Commercial', 'Penthouse'];
  const budgetRanges = ['Any Budget', 'Under ₹50 Lakh', '₹50 Lakh - ₹1 Cr', '₹1 Cr - ₹3 Cr', '₹3 Cr+'];
  const bhkOptions = ['Any BHK', '1 BHK', '2 BHK', '3 BHK', '4 BHK', '5+ BHK'];

  const popularSearches = [
    { label: 'Gurgaon', action: () => onFilterChange({ query: 'Gurgaon' }) },
    { label: 'Noida', action: () => onFilterChange({ query: 'Noida' }) },
    { label: '2 BHK', action: () => onFilterChange({ bhk: '2 BHK' }) },
    { label: '3 BHK', action: () => onFilterChange({ bhk: '3 BHK' }) },
    { label: 'Under ₹50 Lakh', action: () => onFilterChange({ budget: 'Under ₹50 Lakh' }) },
    { label: 'Ready to Move', action: () => onFilterChange({ query: 'Ready to Move' }) },
    { label: 'New Projects', action: () => onFilterChange({ mode: 'Projects' }) },
  ];

  return (
    <section className="relative min-h-[600px] lg:h-[660px] bg-slate-900 overflow-hidden flex flex-col justify-between" data-purpose="hero-section">
      
      {/* Background Cinematic Slide Image & Dark/Gold Gradients */}
      <div className="absolute inset-0 z-0">
        {HERO_SLIDES.map((slide, index) => (
          <img
            key={slide.image}
            alt={slide.title}
            src={slide.image}
            className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ease-in-out scale-105 transform ${
              index === currentSlide ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          />
        ))}
        {/* Deep Vignette & Dark Left/Bottom Gradient Overlay matching mock */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#050b17] via-[#050b17]/85 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#050b17] via-transparent to-[#050b17]/60"></div>
      </div>

      {/* Hero Content Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 w-full my-auto">
        <div className="max-w-3xl">
          {/* Eyebrow */}
          <p className="text-xs sm:text-sm tracking-[0.25em] text-slate-300 font-semibold uppercase mb-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 inline-block animate-pulse"></span>
            PREMIUM REAL ESTATE PLATFORM
          </p>

          {/* Editorial Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-normal text-white leading-tight mb-4">
            Find a Place Worth Calling <span className="italic font-serif text-amber-400 font-medium">Yours.</span>
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg text-slate-300 font-light max-w-2xl mb-8 leading-relaxed">
            Discover homes, spaces and investment opportunities across India.
          </p>
        </div>

        {/* Segmented Property Mode Tabs */}
        <div className="flex flex-wrap items-center gap-1 sm:gap-2 mb-3">
          {propertyModes.map(({ mode, label, icon }) => {
            const isActive = filterState.mode === mode;
            return (
              <button
                key={mode}
                onClick={() => onFilterChange({ mode })}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-t-xl text-xs sm:text-sm transition backdrop-blur-md cursor-pointer ${
                  isActive
                    ? 'bg-white text-blue-600 font-semibold shadow-md'
                    : 'bg-black/40 hover:bg-black/60 text-slate-200 font-medium'
                }`}
              >
                {icon}
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Main Search Container */}
        <div className="bg-white rounded-2xl md:rounded-full p-2.5 sm:p-3 shadow-2xl flex flex-col md:flex-row items-center gap-3 divide-y md:divide-y-0 md:divide-x divide-slate-100 border border-slate-100 relative z-20">
          
          {/* Search Input with Autocomplete */}
          <div className="relative flex items-center w-full md:w-5/12 px-3 py-1.5">
            <MapPin className="text-slate-400 mr-3 w-5 h-5 flex-shrink-0" />
            <input
              type="text"
              value={filterState.query}
              onChange={(e) => {
                onFilterChange({ query: e.target.value });
                setSuggestionsOpen(true);
              }}
              onFocus={() => setSuggestionsOpen(true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setSuggestionsOpen(false);
                  onExecuteSearch();
                }
              }}
              placeholder="Search city, locality, project or property"
              className="w-full border-none p-0 focus:outline-none focus:ring-0 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 bg-transparent font-medium"
            />
            {filterState.query && (
              <button 
                onClick={() => onFilterChange({ query: '' })}
                className="text-xs text-slate-400 hover:text-slate-600 ml-1 px-1"
              >
                ✕
              </button>
            )}

            {/* Suggestions Popup */}
            {suggestionsOpen && (
              <div 
                className="absolute top-full left-0 mt-3 w-72 bg-white rounded-xl shadow-2xl border border-slate-100 p-2 z-50 animate-in fade-in duration-100"
                onMouseLeave={() => setSuggestionsOpen(false)}
              >
                <div className="text-[10px] uppercase font-bold text-slate-400 px-3 py-1">Suggested Locations</div>
                {citySuggestions
                  .filter(c => !filterState.query || c.toLowerCase().includes(filterState.query.toLowerCase()))
                  .slice(0, 6)
                  .map((item) => (
                    <button
                      key={item}
                      onClick={() => {
                        onFilterChange({ query: item });
                        setSuggestionsOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 hover:text-blue-600 rounded-lg flex items-center justify-between"
                    >
                      <span className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {item}
                      </span>
                      <span className="text-[10px] text-slate-400">Select</span>
                    </button>
                  ))}
              </div>
            )}
          </div>

          {/* Property Type Select */}
          <div className="relative flex flex-col justify-center w-full md:w-2/12 px-4 py-1.5">
            <label className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">Property Type</label>
            <button
              onClick={() => setOpenDropdown(openDropdown === 'type' ? null : 'type')}
              className="flex items-center justify-between text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer text-left"
            >
              <span className="truncate">{filterState.propertyType}</span>
              <ChevronDown className={`w-3 h-3 text-slate-400 ml-1 transition-transform ${openDropdown === 'type' ? 'rotate-180' : ''}`} />
            </button>

            {openDropdown === 'type' && (
              <div className="absolute top-full left-0 mt-3 w-48 bg-white rounded-xl shadow-2xl border border-slate-100 p-1.5 z-50">
                {propertyTypes.map((type) => (
                  <button
                    key={type}
                    onClick={() => {
                      onFilterChange({ propertyType: type });
                      setOpenDropdown(null);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs rounded-lg flex items-center justify-between ${
                      filterState.propertyType === type ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{type}</span>
                    {filterState.propertyType === type && <Check className="w-3 h-3 text-blue-600" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Budget Select */}
          <div className="relative flex flex-col justify-center w-full md:w-2/12 px-4 py-1.5">
            <label className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">Budget</label>
            <button
              onClick={() => setOpenDropdown(openDropdown === 'budget' ? null : 'budget')}
              className="flex items-center justify-between text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer text-left"
            >
              <span className="truncate">{filterState.budget}</span>
              <ChevronDown className={`w-3 h-3 text-slate-400 ml-1 transition-transform ${openDropdown === 'budget' ? 'rotate-180' : ''}`} />
            </button>

            {openDropdown === 'budget' && (
              <div className="absolute top-full left-0 mt-3 w-48 bg-white rounded-xl shadow-2xl border border-slate-100 p-1.5 z-50">
                {budgetRanges.map((b) => (
                  <button
                    key={b}
                    onClick={() => {
                      onFilterChange({ budget: b });
                      setOpenDropdown(null);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs rounded-lg flex items-center justify-between ${
                      filterState.budget === b ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{b}</span>
                    {filterState.budget === b && <Check className="w-3 h-3 text-blue-600" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* BHK Select */}
          <div className="relative flex flex-col justify-center w-full md:w-2/12 px-4 py-1.5">
            <label className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">BHK</label>
            <button
              onClick={() => setOpenDropdown(openDropdown === 'bhk' ? null : 'bhk')}
              className="flex items-center justify-between text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer text-left"
            >
              <span className="truncate">{filterState.bhk}</span>
              <ChevronDown className={`w-3 h-3 text-slate-400 ml-1 transition-transform ${openDropdown === 'bhk' ? 'rotate-180' : ''}`} />
            </button>

            {openDropdown === 'bhk' && (
              <div className="absolute top-full left-0 mt-3 w-44 bg-white rounded-xl shadow-2xl border border-slate-100 p-1.5 z-50">
                {bhkOptions.map((bhk) => (
                  <button
                    key={bhk}
                    onClick={() => {
                      onFilterChange({ bhk });
                      setOpenDropdown(null);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs rounded-lg flex items-center justify-between ${
                      filterState.bhk === bhk ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{bhk}</span>
                    {filterState.bhk === bhk && <Check className="w-3 h-3 text-blue-600" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Submit Search Button */}
          <div className="w-full md:w-auto pt-2 md:pt-0">
            <button
              onClick={onExecuteSearch}
              className="w-full md:w-auto px-7 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 transition cursor-pointer active:scale-95"
            >
              <Search className="w-4 h-4" />
              <span>Search</span>
            </button>
          </div>

        </div>

        {/* Popular Searches Under Search Bar */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-300 font-medium">Popular Searches:</span>
          {popularSearches.map((item) => (
            <button
              key={item.label}
              onClick={() => {
                item.action();
                onExecuteSearch();
              }}
              className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 backdrop-blur-sm transition border border-white/5 cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </div>

      </div>

      {/* Bottom Carousel / Indicator Bar on Hero */}
      <div className="relative z-10 border-t border-white/10 py-3 hidden md:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center text-xs text-slate-300">
          
          <div className="flex items-center space-x-2 opacity-80">
            <Compass className="w-4 h-4 text-amber-400" />
            <span>{HERO_SLIDES[currentSlide].caption}</span>
          </div>

          <div className="flex items-center space-x-6">
            <button 
              onClick={() => {
                const el = document.getElementById('explore-categories-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="flex items-center gap-2 cursor-pointer hover:text-white transition"
            >
              <span className="w-4 h-6 rounded-full border border-slate-400 flex items-start justify-center p-1">
                <span className="w-1 h-1.5 bg-white rounded-full animate-bounce"></span>
              </span>
              <span className="text-[11px] font-medium tracking-wide">Scroll to explore</span>
            </button>

            <div className="flex items-center space-x-3 text-white font-medium pl-4 border-l border-white/20">
              <span>0{currentSlide + 1} / 0{HERO_SLIDES.length}</span>
              <div className="flex space-x-1">
                <button
                  onClick={handlePrevSlide}
                  className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/30 flex items-center justify-center transition cursor-pointer"
                  title="Previous slide"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={handleNextSlide}
                  className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/30 flex items-center justify-center transition cursor-pointer"
                  title="Next slide"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>

    </section>
  );
};
