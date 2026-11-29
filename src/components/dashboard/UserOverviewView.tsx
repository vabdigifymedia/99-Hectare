import React, { useEffect, useState } from 'react';
import {
  Heart, 
  Search, 
  FileText, 
  CalendarDays, 
  MapPin, 
  Bed, 
  Bath, 
  Car, 
  Maximize2, 
  ShieldCheck, 
  ArrowRight, 
  Eye, 
  Clock, 
  Check, 
  Plus,
  SlidersHorizontal,
  ChevronDown,
  AlertCircle
} from 'lucide-react';
import {
  authService,
  favoritesService,
  inquiriesService,
  visitsService,
  propertiesService,
  ApiError,
  UserResponse,
  PropertyResponse,
  InquiryResponse,
  VisitResponse,
} from '../../api';

interface UserOverviewViewProps {
  onNavigateRoute: (route: string, params?: Record<string, string>) => void;
  onOpenNewPropertyWizard: () => void;
}

const formatOverviewPrice = (price: number | string | null | undefined) => {
  const num = Number(price || 0);
  if (!num) return 'Price on Request';
  if (num >= 10000000) return `₹ ${(num / 10000000).toFixed(2)} Cr`;
  if (num >= 100000) return `₹ ${(num / 100000).toFixed(1)} Lakh`;
  return `₹ ${num.toLocaleString('en-IN')}`;
};

export const UserOverviewView: React.FC<UserOverviewViewProps> = ({
  onNavigateRoute,
  onOpenNewPropertyWizard,
}) => {
  const [searchLocation, setSearchLocation] = useState('');
  const [propertyType, setPropertyType] = useState('Any');
  const [modeType, setModeType] = useState('Any');
  const [budget, setBudget] = useState('Any');

  const [currentUser, setCurrentUser] = useState<UserResponse | null>(null);
  const [favCount, setFavCount] = useState(0);
  const [inquiries, setInquiries] = useState<InquiryResponse[]>([]);
  const [visits, setVisits] = useState<VisitResponse[]>([]);
  const [recentProps, setRecentProps] = useState<PropertyResponse[]>([]);
  const [recommendedProps, setRecommendedProps] = useState<PropertyResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadOverview = async () => {
      setLoading(true);
      setError(null);
      try {
        const [meRes, favCountRes, inqRes, propsRes] = await Promise.allSettled([
          authService.me(),
          favoritesService.getCount(),
          inquiriesService.listMine(),
          propertiesService.list({ page: 1, page_size: 4 }),
        ]);

        if (!active) return;

        let loadedUser: UserResponse | null = null;
        if (meRes.status === 'fulfilled' && meRes.value.data) {
          loadedUser = meRes.value.data;
          setCurrentUser(loadedUser);
        }

        if (favCountRes.status === 'fulfilled') {
          const val = favCountRes.value.data;
          setFavCount(typeof val === 'number' ? val : 0);
        }

        if (inqRes.status === 'fulfilled') {
          setInquiries(Array.isArray(inqRes.value.data) ? inqRes.value.data : []);
        }

        if (propsRes.status === 'fulfilled') {
          setRecommendedProps(Array.isArray(propsRes.value.data) ? propsRes.value.data : []);
        }

        if (loadedUser?.id) {
          try {
            const vRes = await visitsService.listByUser(loadedUser.id);
            if (active) setVisits(Array.isArray(vRes.data) ? vRes.data : []);
          } catch {
            if (active) setVisits([]);
          }
        }

        try {
          const rawIds = JSON.parse(localStorage.getItem('recentlyViewed') || '[]');
          const ids = Array.isArray(rawIds) ? rawIds.slice(0, 3) : [];
          if (ids.length > 0) {
            const detailResults = await Promise.allSettled(
              ids.map((id: number | string) => propertiesService.get(id))
            );
            const loaded = detailResults
              .filter((r): r is PromiseFulfilledResult<any> => r.status === 'fulfilled' && Boolean(r.value?.data))
              .map((r) => r.value.data as PropertyResponse);
            if (active) setRecentProps(loaded);
          }
        } catch {
          if (active) setRecentProps([]);
        }
      } catch (err) {
        if (active) setError(err instanceof ApiError ? err.message : 'Failed to load dashboard overview.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadOverview();
    return () => { active = false; };
  }, []);

  const userDisplayName = currentUser?.full_name?.split(' ')[0] || 'User';

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetRoute = modeType === 'Rent' ? '/rent' : '/buy';
    onNavigateRoute(targetRoute, {
      location: searchLocation.trim() ? searchLocation.trim().toLowerCase() : '',
      propertyType: propertyType !== 'Any' ? propertyType.toLowerCase() : '',
    });
  };

  const mapPropertyCard = (p: PropertyResponse) => {
    const primaryMedia = p.media?.find((m) => m.is_primary) || p.media?.[0];
    return {
      id: String(p.id),
      slug: p.slug || String(p.id),
      title: p.title,
      location: [p.locality?.name, p.city?.name].filter(Boolean).join(', ') || p.address || 'India',
      price: formatOverviewPrice(p.price),
      area: p.carpet_area ? `${Number(p.carpet_area).toLocaleString('en-IN')} ${p.area_unit || 'sq.ft'}` : 'Area N/A',
      bhk: p.bedrooms ? `${p.bedrooms} BHK` : (p.property_type || 'Property').toUpperCase(),
      baths: p.bathrooms ? `${p.bathrooms} Bath` : '—',
      parking: p.parking_spaces ? `${p.parking_spaces} Parking` : 'Parking N/A',
      status: p.construction_status?.replace(/_/g, ' ') || p.status,
      type: p.property_type || 'Property',
      image:
        primaryMedia?.url ||
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&auto=format&fit=crop&q=80',
      verified: p.is_verified || p.status === 'APPROVED' || p.status === 'ACTIVE',
    };
  };

  const recentlyViewed = recentProps.map(mapPropertyCard);
  const recommended = recommendedProps.map(mapPropertyCard);

  const upcomingVisitsCount = visits.filter((v) =>
    ['PENDING', 'SCHEDULED', 'CONFIRMED'].includes((v.status || '').toUpperCase())
  ).length;
  const nextVisit = visits.find((v) =>
    ['PENDING', 'SCHEDULED', 'CONFIRMED'].includes((v.status || '').toUpperCase())
  ) || visits[0];

  return (
    <div className="space-y-6">
      
      {/* 1. Panoramic Hero Greeting Banner with Search Box */}
      <div className="relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 shadow-xs">
        
        {/* Background Image of Sunlit Apartment / Balcony */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1600&auto=format&fit=crop&q=80"
            alt="Hero background"
            className="w-full h-full object-cover object-[center_35%]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/80 to-transparent sm:w-4/5" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent sm:hidden" />
        </div>

        <div className="relative z-10 p-6 sm:p-8 text-white space-y-6">
          <div className="max-w-xl space-y-2">
            <span className="text-xs font-semibold text-slate-300">
              Good morning, {userDisplayName} 👋
            </span>

            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
              Find your next <br className="hidden sm:inline" />
              place to call home
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
              Explore premium properties, save your favourites and manage your enquiries all in one place.
            </p>
          </div>

          {/* Integrated Search Box Row matching reference */}
          <form onSubmit={handleSearchSubmit} className="bg-white rounded-xl p-2 sm:p-2.5 shadow-xl text-slate-800 flex flex-col md:flex-row items-center gap-2 max-w-4xl">
            {/* Location input */}
            <div className="flex-1 w-full flex items-center gap-2 px-3 py-1.5 border-b md:border-b-0 md:border-r border-slate-200">
              <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
              <input
                type="text"
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                placeholder="City, Locality (e.g. Gurgaon, Sector 57)"
                className="w-full text-xs font-semibold bg-transparent focus:outline-none text-slate-900"
              />
            </div>

            {/* Property Type select */}
            <div className="w-full md:w-36 flex flex-col px-3 py-1 border-b md:border-b-0 md:border-r border-slate-200">
              <span className="text-[10px] text-slate-400 font-semibold leading-none">Property Type</span>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="text-xs font-bold text-slate-800 bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="Any">Any</option>
                <option value="Apartment">Apartment</option>
                <option value="Villa">Villa</option>
                <option value="House">House</option>
                <option value="Commercial">Commercial</option>
              </select>
            </div>

            {/* Buy / Rent */}
            <div className="w-full md:w-32 flex flex-col px-3 py-1 border-b md:border-b-0 md:border-r border-slate-200">
              <span className="text-[10px] text-slate-400 font-semibold leading-none">Buy / Rent</span>
              <select
                value={modeType}
                onChange={(e) => setModeType(e.target.value)}
                className="text-xs font-bold text-slate-800 bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="Any">Any</option>
                <option value="Buy">Buy</option>
                <option value="Rent">Rent</option>
              </select>
            </div>

            {/* Budget */}
            <div className="w-full md:w-32 flex flex-col px-3 py-1 border-b md:border-b-0 md:border-r border-slate-200">
              <span className="text-[10px] text-slate-400 font-semibold leading-none">Budget</span>
              <select
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="text-xs font-bold text-slate-800 bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="Any">Any</option>
                <option value="50L">Under ₹50 L</option>
                <option value="1Cr">₹50 L - ₹1 Cr</option>
                <option value="3Cr">₹1 Cr - ₹3 Cr</option>
                <option value="5Cr">₹3 Cr+</option>
              </select>
            </div>

            {/* Search CTA */}
            <button
              type="submit"
              className="w-full md:w-auto px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shrink-0 cursor-pointer shadow-xs"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search Properties</span>
            </button>
          </form>
        </div>

      </div>

      {/* 2. Top 4 Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Saved Properties */}
        <div 
          onClick={() => onNavigateRoute('/dashboard/favourites')}
          className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex flex-col justify-between cursor-pointer hover:border-slate-300 transition"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <Heart className="w-4 h-4 fill-rose-600" />
            </div>
            <div>
              <div className="text-xl font-bold text-slate-900 leading-tight">{loading ? '—' : favCount}</div>
              <div className="text-xs font-medium text-slate-500">Saved Properties</div>
            </div>
          </div>
          <div className="pt-3 flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:underline">
            <span>View all</span>
            <ArrowRight className="w-3 h-3" />
          </div>
        </div>

        {/* Card 2: Active Searches */}
        <div 
          onClick={() => onNavigateRoute('/dashboard/saved-searches')}
          className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex flex-col justify-between cursor-pointer hover:border-slate-300 transition"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <Search className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xl font-bold text-slate-900 leading-tight">0</div>
              <div className="text-xs font-medium text-slate-500">Active Searches</div>
            </div>
          </div>
          <div className="pt-3 flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:underline">
            <span>View all</span>
            <ArrowRight className="w-3 h-3" />
          </div>
        </div>

        {/* Card 3: Open Inquiries */}
        <div 
          onClick={() => onNavigateRoute('/dashboard/inquiries')}
          className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex flex-col justify-between cursor-pointer hover:border-slate-300 transition"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xl font-bold text-slate-900 leading-tight">{loading ? '—' : inquiries.length}</div>
              <div className="text-xs font-medium text-slate-500">Open Inquiries</div>
            </div>
          </div>
          <div className="pt-3 flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:underline">
            <span>View all</span>
            <ArrowRight className="w-3 h-3" />
          </div>
        </div>

        {/* Card 4: Upcoming Visits */}
        <div 
          onClick={() => onNavigateRoute('/dashboard/visits')}
          className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex flex-col justify-between cursor-pointer hover:border-slate-300 transition"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
              <CalendarDays className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xl font-bold text-slate-900 leading-tight">{loading ? '—' : upcomingVisitsCount}</div>
              <div className="text-xs font-medium text-slate-500">Upcoming Visits</div>
            </div>
          </div>
          <div className="pt-3 flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:underline">
            <span>View all</span>
            <ArrowRight className="w-3 h-3" />
          </div>
        </div>

      </div>

      {/* 3. Middle Section: Left Cards Canvas (~70%) + Right Sidebar (~30%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column (~70% = 8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Recently Viewed Properties */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">Recently Viewed Properties</h3>
              <button 
                onClick={() => onNavigateRoute('/buy')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-0.5"
              >
                <span>View all</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {recentlyViewed.length === 0 ? (
                <div className="col-span-full bg-white rounded-2xl border border-slate-200/90 p-6 text-center text-xs text-slate-500">
                  No recently viewed properties yet. Explore listings to build your viewing history.
                </div>
              ) : recentlyViewed.map((prop) => (
                <div
                  key={prop.id}
                  onClick={() => onNavigateRoute(`/property/${prop.slug}`)}
                  className="group bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 shadow-xs hover:shadow-md transition overflow-hidden cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                      <img
                        src={prop.image}
                        alt={prop.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                      {prop.verified && (
                        <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-blue-600 text-white text-[10px] font-bold">
                          Verified
                        </div>
                      )}
                    </div>

                    <div className="p-3.5 space-y-1.5">
                      <h4 className="font-bold text-slate-900 text-xs truncate group-hover:text-blue-600 transition">
                        {prop.title}
                      </h4>
                      <div className="flex items-center gap-1 text-[11px] text-slate-400">
                        <MapPin className="w-3 h-3" />
                        <span className="truncate">{prop.location}</span>
                      </div>
                      <div className="font-extrabold text-sm text-slate-900 pt-0.5">
                        {prop.price}
                      </div>

                      <div className="flex items-center gap-2 text-[10px] text-slate-500 pt-1">
                        <span>{prop.area}</span>
                        <span>•</span>
                        <span>{prop.bhk}</span>
                        <span>•</span>
                        <span>{prop.baths}</span>
                      </div>

                      <div className="flex items-center gap-1 pt-1">
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[9px] font-semibold">
                          {prop.status}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[9px] font-semibold">
                          {prop.type}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 pt-0">
                    <button className="w-full py-1.5 bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 text-xs font-bold rounded-lg transition">
                      View Details →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Properties For You */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">Recommended Properties For You</h3>
              <button 
                onClick={() => onNavigateRoute('/buy')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-0.5"
              >
                <span>View all</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
              {recommended.map((prop) => (
                <div
                  key={prop.id}
                  onClick={() => onNavigateRoute(`/property/${prop.slug}`)}
                  className="group bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 shadow-xs hover:shadow-md transition overflow-hidden cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                      <img
                        src={prop.image}
                        alt={prop.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    </div>

                    <div className="p-3 space-y-1">
                      <h4 className="font-bold text-slate-900 text-xs truncate group-hover:text-blue-600">
                        {prop.title}
                      </h4>
                      <p className="text-[10px] text-slate-400 truncate">{prop.location}</p>
                      <p className="font-bold text-xs text-slate-900 pt-0.5">{prop.price}</p>
                      <p className="text-[9px] text-slate-500">{prop.area} • {prop.bhk}</p>
                    </div>
                  </div>

                  <div className="p-3 pt-0">
                    <button className="w-full py-1 text-[11px] font-semibold text-blue-600 hover:underline text-center">
                      View Details →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Looking for the right property? Recommendation strip */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <SlidersHorizontal className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Looking for the right property?</h4>
                <p className="text-[11px] text-slate-500">Get personalised recommendations based on your preferences.</p>
              </div>
            </div>

            <button
              onClick={() => onNavigateRoute('/buy')}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition shrink-0"
            >
              Set Your Preferences →
            </button>
          </div>

        </div>

        {/* Right Column (~30% = 4 cols) */}
        <div className="lg:col-span-4 space-y-5">
          
          {/* Upcoming Visit Card */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Upcoming Visit</h3>
              <button
                onClick={() => onNavigateRoute('/dashboard/visits')}
                className="text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer"
              >
                View all →
              </button>
            </div>

            {nextVisit ? (
              <>
                <div className="flex gap-3 items-start pt-1">
                  <div className="w-12 py-1.5 bg-slate-100 rounded-lg text-center shrink-0">
                    <span className="text-[9px] font-bold uppercase text-slate-400 block">
                      {new Date(nextVisit.requested_date).toLocaleDateString('en-US', { weekday: 'short' })}
                    </span>
                    <span className="text-sm font-extrabold text-slate-900 block">
                      {new Date(nextVisit.requested_date).getDate()}
                    </span>
                    <span className="text-[9px] font-semibold text-slate-400 block uppercase">
                      {new Date(nextVisit.requested_date).toLocaleDateString('en-US', { month: 'short' })}
                    </span>
                  </div>

                  <div className="min-w-0 space-y-0.5">
                    <h4 className="text-xs font-bold text-slate-900 truncate">
                      {nextVisit.property?.title || `Property #${nextVisit.property_id}`}
                    </h4>
                    <p className="text-[10px] text-slate-500">Status: {nextVisit.status}</p>
                    <p className="text-[10px] text-slate-500">
                      {new Date(nextVisit.confirmed_date || nextVisit.requested_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    <p className="text-[10px] text-slate-700 font-medium truncate">
                      {nextVisit.user_notes || nextVisit.agent_notes || 'Scheduled site inspection'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => onNavigateRoute(`/property/${nextVisit.property_id}`)}
                    className="py-1.5 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => onNavigateRoute('/dashboard/visits')}
                    className="py-1.5 bg-slate-100 text-slate-800 rounded-lg text-xs font-semibold hover:bg-slate-200"
                  >
                    Manage Visit
                  </button>
                </div>
              </>
            ) : (
              <div className="py-4 text-center space-y-2">
                <p className="text-xs text-slate-500">No upcoming site visits scheduled.</p>
                <button
                  onClick={() => onNavigateRoute('/buy')}
                  className="px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800"
                >
                  Explore Properties
                </button>
              </div>
            )}
          </div>

          {/* Post Your Property Promo Card */}
          <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#0c182b] to-[#162744] p-5 text-white shadow-xs space-y-2">
            <h4 className="font-serif text-sm font-bold">Post Your Property</h4>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              List your property and reach thousands of verified buyers and tenants.
            </p>
            <button
              onClick={onOpenNewPropertyWizard}
              className="mt-2 px-4 py-1.5 bg-white text-slate-950 font-bold text-xs rounded-lg hover:bg-slate-100 transition shadow-2xs"
            >
              Post Property →
            </button>
          </div>

          {/* Recent Activity List */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Recent Activity</h3>
              <button
                onClick={() => onNavigateRoute('/dashboard/inquiries')}
                className="text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer"
              >
                View all →
              </button>
            </div>

            <div className="space-y-3 pt-1 text-xs">
              {inquiries.length === 0 && visits.length === 0 ? (
                <p className="text-xs text-slate-400 py-2">No recent inquiries or visits yet.</p>
              ) : (
                <>
                  {inquiries.slice(0, 2).map((inq) => (
                    <div key={`inq-${inq.id}`} className="flex items-start gap-2.5">
                      <div className="w-6 h-6 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 mt-0.5">
                        <FileText className="w-3 h-3" />
                      </div>
                      <div>
                        <p className="text-slate-800 font-semibold leading-tight">
                          Inquiry submitted {inq.property?.title ? `for ${inq.property.title}` : ''}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          Status: {inq.status} • {new Date(inq.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                  {visits.slice(0, 2).map((vis) => (
                    <div key={`vis-${vis.id}`} className="flex items-start gap-2.5">
                      <div className="w-6 h-6 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 mt-0.5">
                        <CalendarDays className="w-3 h-3" />
                      </div>
                      <div>
                        <p className="text-slate-800 font-semibold leading-tight">
                          Visit {vis.status.toLowerCase()} {vis.property?.title ? `• ${vis.property.title}` : ''}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {new Date(vis.requested_date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
