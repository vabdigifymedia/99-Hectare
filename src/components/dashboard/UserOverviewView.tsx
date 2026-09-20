import React from 'react';
import { usePlatformStore } from '../../hooks/usePlatformStore';
import { StatCard } from '../common/StatCard';
import { StatusBadge } from '../common/StatusBadge';
import { 
  Heart, 
  Bookmark, 
  MessageSquare, 
  CalendarDays, 
  Building2, 
  Plus, 
  Search, 
  ArrowRight, 
  ShieldCheck, 
  Clock, 
  MapPin, 
  Sparkles,
  ExternalLink
} from 'lucide-react';

interface UserOverviewViewProps {
  onNavigateRoute: (route: string) => void;
  onOpenNewPropertyWizard: () => void;
}

export const UserOverviewView: React.FC<UserOverviewViewProps> = ({
  onNavigateRoute,
  onOpenNewPropertyWizard,
}) => {
  const { state } = usePlatformStore();
  const currentUserId = state.currentUser?.id || 1;

  const favoriteCount = state.favorites.filter((f) => f.user_id === currentUserId).length;
  const searchCount = state.savedSearches.filter((s) => s.user_id === currentUserId).length;
  const inquiryCount = state.inquiries.filter((i) => i.user_id === currentUserId).length;
  const visitCount = state.siteVisits.filter((v) => v.user_id === currentUserId).length;

  const upcomingVisits = state.siteVisits.filter(
    (v) => v.user_id === currentUserId && ['REQUESTED', 'CONFIRMED'].includes(v.status)
  );

  const favoriteIds = state.favorites.filter((f) => f.user_id === currentUserId).map((f) => f.property_id);
  const recentFavorites = state.properties.filter((p) => favoriteIds.includes(p.id)).slice(0, 3);
  const recommendedProperties = state.properties.slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950 p-6 sm:p-8 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-300">Investor Portal</span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30">
              <ShieldCheck className="w-3 h-3" />
              <span>Verified Account</span>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Welcome back, {state.currentUser?.full_name || 'Aarav'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
            Monitor real-time market inventory, track private architectural tours, and manage inquiries across verified developers and brokerages.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={onOpenNewPropertyWizard}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md transition"
          >
            <Plus className="w-4 h-4" />
            <span>List My Property</span>
          </button>
          <button
            onClick={() => onNavigateRoute('/buy')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-xs border border-white/10 transition"
          >
            <Search className="w-4 h-4" />
            <span>Search Market</span>
          </button>
        </div>
      </div>

      {/* Metric Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Saved Properties"
          value={favoriteCount}
          subtitle="Monitored in Favourites"
          icon={Heart}
          highlightColor="rose"
          onClick={() => onNavigateRoute('/dashboard/favourites')}
        />
        <StatCard
          title="Saved Searches"
          value={searchCount}
          subtitle="Instant alerts active"
          icon={Bookmark}
          highlightColor="blue"
          onClick={() => onNavigateRoute('/dashboard/saved-searches')}
        />
        <StatCard
          title="Active Inquiries"
          value={inquiryCount}
          subtitle="Consultations in progress"
          icon={MessageSquare}
          highlightColor="indigo"
          onClick={() => onNavigateRoute('/dashboard/inquiries')}
        />
        <StatCard
          title="Site Visits"
          value={visitCount}
          subtitle={`${upcomingVisits.length} upcoming scheduled`}
          icon={CalendarDays}
          highlightColor="emerald"
          onClick={() => onNavigateRoute('/dashboard/visits')}
        />
      </div>

      {/* Upcoming Site Visit Hero Alert */}
      {upcomingVisits.length > 0 && (
        <div className="bg-white rounded-2xl border border-blue-200/80 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-blue-50/40 via-white to-white">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-blue-600 text-white shrink-0 mt-0.5">
              <CalendarDays className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700">Next Scheduled Walkthrough</span>
                <StatusBadge status={upcomingVisits[0].status} type="visit" size="sm" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 mt-1">{upcomingVisits[0].property_title}</h3>
              <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                <span>📅 {upcomingVisits[0].visit_date}</span>
                <span>•</span>
                <span>⏰ {upcomingVisits[0].time_slot}</span>
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigateRoute('/dashboard/visits')}
            className="self-start sm:self-center px-4 py-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-semibold transition flex items-center gap-1.5"
          >
            <span>Manage Tour</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Two Column Layout: Recently Bookmarked & Recommended */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bookmarked Properties */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                <span>Recently Saved</span>
              </h2>
              <button
                onClick={() => onNavigateRoute('/dashboard/favourites')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <span>View All ({favoriteCount})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {recentFavorites.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No properties saved yet. Click the heart icon on any listing.</p>
            ) : (
              <div className="space-y-3">
                {recentFavorites.map((prop) => (
                  <div
                    key={prop.id}
                    onClick={() => onNavigateRoute(`/property/${prop.slug}`)}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition cursor-pointer border border-transparent hover:border-slate-200"
                  >
                    <img src={prop.cover_image} alt={prop.title} className="w-14 h-14 rounded-lg object-cover shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-slate-900 truncate">{prop.title}</h4>
                      <p className="text-[11px] text-slate-500 truncate">{prop.locality_name}, {prop.city_name}</p>
                      <p className="text-xs font-extrabold text-blue-600 mt-0.5">
                        ₹{(prop.price / 10000000).toFixed(2)} Cr
                      </p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-slate-400 shrink-0" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recommended for Your Investment Profile */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Featured Recommendations</span>
              </h2>
              <button
                onClick={() => onNavigateRoute('/buy')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <span>Explore More</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {recommendedProperties.map((prop) => (
                <div
                  key={prop.id}
                  onClick={() => onNavigateRoute(`/property/${prop.slug}`)}
                  className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition cursor-pointer border border-transparent hover:border-slate-200"
                >
                  <img src={prop.cover_image} alt={prop.title} className="w-14 h-14 rounded-lg object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold uppercase text-slate-400">{prop.property_type}</span>
                    <h4 className="text-xs font-bold text-slate-900 truncate">{prop.title}</h4>
                    <p className="text-xs font-extrabold text-slate-900 mt-0.5">
                      ₹{(prop.price / 10000000).toFixed(2)} Cr
                    </p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400 shrink-0" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
