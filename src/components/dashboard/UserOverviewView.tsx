import React, { useState } from 'react';
import { usePlatformStore } from '../../hooks/usePlatformStore';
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
  ChevronDown
} from 'lucide-react';

interface UserOverviewViewProps {
  onNavigateRoute: (route: string, params?: Record<string, string>) => void;
  onOpenNewPropertyWizard: () => void;
}

export const UserOverviewView: React.FC<UserOverviewViewProps> = ({
  onNavigateRoute,
  onOpenNewPropertyWizard,
}) => {
  const { state } = usePlatformStore();
  const [searchLocation, setSearchLocation] = useState('Gurgaon, Sector 57');
  const [propertyType, setPropertyType] = useState('Any');
  const [modeType, setModeType] = useState('Any');
  const [budget, setBudget] = useState('Any');

  const userDisplayName = state.currentUser?.full_name?.split(' ')[0] || 'Rahul';

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigateRoute('/buy', { location: 'gurgaon', propertyType: propertyType !== 'Any' ? propertyType.toLowerCase() : '' });
  };

  // Mock recently viewed properties matching Customer reference image
  const recentlyViewed = [
    {
      id: 'rv-1',
      title: '3 BHK Luxury Apartment',
      location: 'Sector 57, Gurgaon',
      price: '₹ 1.25 Cr',
      area: '1,850 sq.ft',
      bhk: '3 BHK',
      baths: '3 Bath',
      parking: '2 Parking',
      status: 'Ready to Move',
      type: 'Apartment',
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&auto=format&fit=crop&q=80',
      verified: true
    },
    {
      id: 'rv-2',
      title: 'Luxury Villa',
      location: 'Golf Course Road, Gurgaon',
      price: '₹ 4.80 Cr',
      area: '3,200 sq.ft',
      bhk: '4 BHK',
      baths: '4 Bath',
      parking: '2 Parking',
      status: 'Under Construction',
      type: 'Villa',
      image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600&auto=format&fit=crop&q=80',
      verified: false
    },
    {
      id: 'rv-3',
      title: '2 BHK Apartment',
      location: 'Sector 62, Noida',
      price: '₹ 85 Lakh',
      area: '1,250 sq.ft',
      bhk: '2 BHK',
      baths: '2 Bath',
      parking: '1 Parking',
      status: 'Ready to Move',
      type: 'Apartment',
      image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&auto=format&fit=crop&q=80',
      verified: false
    }
  ];

  // Recommended properties matching Customer reference image
  const recommended = [
    {
      id: 'rec-1',
      title: '3 BHK Apartment',
      location: 'Sector 56, Gurgaon',
      price: '₹ 1.18 Cr',
      area: '1,720 sq.ft',
      bhk: '3 BHK',
      baths: '3 Bath',
      image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&auto=format&fit=crop&q=80'
    },
    {
      id: 'rec-2',
      title: '4 BHK Villa',
      location: 'Golf Course Road, Gurgaon',
      price: '₹ 6.50 Cr',
      area: '3,800 sq.ft',
      bhk: '4 BHK',
      baths: '4 Bath',
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&auto=format&fit=crop&q=80'
    },
    {
      id: 'rec-3',
      title: '2 BHK Apartment',
      location: 'Noida Extension, Noida',
      price: '₹ 72 Lakh',
      area: '1,150 sq.ft',
      bhk: '2 BHK',
      baths: '2 Bath',
      image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&auto=format&fit=crop&q=80'
    },
    {
      id: 'rec-4',
      title: 'Commercial Office Space',
      location: 'MG Road, Gurgaon',
      price: '₹ 2.40 Cr',
      area: '2,500 sq.ft',
      bhk: 'Office',
      baths: '2 Parking',
      image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&auto=format&fit=crop&q=80'
    }
  ];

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
              <div className="text-xl font-bold text-slate-900 leading-tight">12</div>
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
              <div className="text-xl font-bold text-slate-900 leading-tight">5</div>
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
              <div className="text-xl font-bold text-slate-900 leading-tight">8</div>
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
              <div className="text-xl font-bold text-slate-900 leading-tight">3</div>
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

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {recentlyViewed.map((prop) => (
                <div
                  key={prop.id}
                  onClick={() => onNavigateRoute('/buy')}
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
                  onClick={() => onNavigateRoute('/buy')}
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
              <span className="text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer">View all →</span>
            </div>

            <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-slate-100">
              <img
                src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&auto=format&fit=crop&q=80"
                alt="Property visit"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex gap-3 items-start pt-1">
              <div className="w-12 py-1 bg-slate-100 rounded-lg text-center shrink-0">
                <span className="text-[9px] font-bold uppercase text-slate-400 block">SAT</span>
                <span className="text-sm font-extrabold text-slate-900 block">26</span>
                <span className="text-[9px] font-semibold text-slate-400 block">SEP</span>
              </div>

              <div className="min-w-0 space-y-0.5">
                <h4 className="text-xs font-bold text-slate-900 truncate">3 BHK Luxury Apartment</h4>
                <p className="text-[10px] text-slate-500">Sector 57, Gurgaon</p>
                <p className="text-[10px] text-slate-500">11:30 AM - 12:30 PM</p>
                <p className="text-[10px] text-slate-700 font-medium">Agent: Rohit Mehta</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
              <button 
                onClick={() => onNavigateRoute('/buy')}
                className="py-1.5 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800"
              >
                View Details
              </button>
              <button 
                onClick={() => alert('Reschedule request submitted to agent Rohit Mehta.')}
                className="py-1.5 bg-slate-100 text-slate-800 rounded-lg text-xs font-semibold hover:bg-slate-200"
              >
                Reschedule
              </button>
            </div>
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
              <span className="text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer">View all →</span>
            </div>

            <div className="space-y-3 pt-1 text-xs">
              <div className="flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Eye className="w-3 h-3" />
                </div>
                <div>
                  <p className="text-slate-800 font-semibold leading-tight">You viewed 3 BHK Apartment</p>
                  <p className="text-[10px] text-slate-400">Sector 57, Gurgaon • 2 hours ago</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Heart className="w-3 h-3 fill-rose-600" />
                </div>
                <div>
                  <p className="text-slate-800 font-semibold leading-tight">You saved Villa</p>
                  <p className="text-[10px] text-slate-400">Golf Course Road, Gurgaon • 5 hours ago</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 mt-0.5">
                  <FileText className="w-3 h-3" />
                </div>
                <div>
                  <p className="text-slate-800 font-semibold leading-tight">Inquiry submitted</p>
                  <p className="text-[10px] text-slate-400">2 BHK Apartment, Noida • 1 day ago</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 mt-0.5">
                  <CalendarDays className="w-3 h-3" />
                </div>
                <div>
                  <p className="text-slate-800 font-semibold leading-tight">Visit scheduled</p>
                  <p className="text-[10px] text-slate-400">3 BHK Apartment, Sector 57 • 2 days ago</p>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
