import React, { useState } from 'react';
import { usePlatformStore } from '../../hooks/usePlatformStore';
import { UserOverviewView } from './UserOverviewView';
import { UserProfileView } from './UserProfileView';
import { UserFavouritesView } from './UserFavouritesView';
import { UserSavedSearchesView } from './UserSavedSearchesView';
import { UserInquiriesView } from './UserInquiriesView';
import { UserVisitsView } from './UserVisitsView';
import { UserPropertiesView } from './UserPropertiesView';
import { UserReviewsView } from './UserReviewsView';
import { UserReportsView } from './UserReportsView';
import { UserNotificationsView } from './UserNotificationsView';
import { PostPropertyWizard } from './PostPropertyWizard';
import { 
  LayoutDashboard, 
  User, 
  Heart, 
  Bookmark, 
  MessageSquare, 
  CalendarDays, 
  Building2, 
  PlusCircle, 
  Bell, 
  Star, 
  AlertCircle, 
  LogOut, 
  ShieldCheck, 
  ChevronRight,
  Menu,
  X,
  ExternalLink,
  Shield,
  Briefcase
} from 'lucide-react';

interface UserDashboardLayoutProps {
  currentSection?: string;
  onNavigateRoute: (route: string) => void;
  onSwitchPortal?: (portal: 'USER' | 'AGENT' | 'ADMIN') => void;
}

export const UserDashboardLayout: React.FC<UserDashboardLayoutProps> = ({
  currentSection = 'overview',
  onNavigateRoute,
  onSwitchPortal
}) => {
  const { state, store } = usePlatformStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isPostWizardOpen, setIsPostWizardOpen] = useState(currentSection === 'new-property');

  // Compute unread notifications count
  const unreadCount = state.notifications.filter(
    (n) => n.user_id === (state.currentUser?.id || 1) && !n.is_read
  ).length;

  const NAV_ITEMS = [
    { id: 'overview', label: 'Dashboard Home', icon: LayoutDashboard, path: '/dashboard' },
    { id: 'profile', label: 'My Profile', icon: User, path: '/dashboard/profile' },
    { id: 'favourites', label: 'Favourites', icon: Heart, path: '/dashboard/favourites', badge: state.favorites.length },
    { id: 'saved-searches', label: 'Saved Searches', icon: Bookmark, path: '/dashboard/saved-searches', badge: state.savedSearches.length },
    { id: 'inquiries', label: 'My Inquiries', icon: MessageSquare, path: '/dashboard/inquiries', badge: state.inquiries.length },
    { id: 'visits', label: 'Site Visits', icon: CalendarDays, path: '/dashboard/visits', badge: state.siteVisits.length },
    { id: 'properties', label: 'My Properties', icon: Building2, path: '/dashboard/properties', badge: state.properties.filter(p => p.id <= 6).length },
    { id: 'reviews', label: 'My Reviews', icon: Star, path: '/dashboard/reviews' },
    { id: 'reports', label: 'Reports & Complaints', icon: AlertCircle, path: '/dashboard/reports' },
    { id: 'notifications', label: 'Notifications', icon: Bell, path: '/dashboard/notifications', badge: unreadCount },
  ];

  return (
    <div className="min-h-screen bg-slate-50/70 pt-20">
      {/* Top Banner / Persona Bar */}
      <div className="bg-slate-900 text-white px-4 py-2.5 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-semibold text-slate-300">Customer Portal Active:</span>
            <span className="font-bold text-white">{state.currentUser?.full_name || 'Aarav Mehta'}</span>
            <span className="text-slate-400">({state.currentUser?.email})</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-400">Test other roles:</span>
            <button
              onClick={() => onSwitchPortal ? onSwitchPortal('AGENT') : onNavigateRoute('/agent/dashboard')}
              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-blue-400 font-semibold transition flex items-center gap-1"
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Switch to Agent Panel</span>
            </button>
            <button
              onClick={() => onSwitchPortal ? onSwitchPortal('ADMIN') : onNavigateRoute('/admin/dashboard')}
              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-400 font-semibold transition flex items-center gap-1"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Switch to Admin Panel</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Mobile Sidebar Toggle Button */}
          <div className="lg:hidden w-full flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200">
            <span className="text-sm font-bold text-slate-800">Customer Menu</span>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg bg-slate-100 text-slate-700"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* Left Sidebar Navigation */}
          <aside
            className={`w-full lg:w-64 bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 shrink-0 transition-all ${
              isMobileMenuOpen ? 'block' : 'hidden lg:block'
            }`}
          >
            {/* Quick Action Button: Post Property */}
            <button
              onClick={() => setIsPostWizardOpen(true)}
              className="w-full mb-4 py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-2 transition"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Post New Property</span>
            </button>

            <nav className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = currentSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setIsPostWizardOpen(false);
                      setIsMobileMenuOpen(false);
                      onNavigateRoute(item.path);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition ${
                      isActive && !isPostWizardOpen
                        ? 'bg-blue-50 text-blue-700 font-bold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive && !isPostWizardOpen ? 'text-blue-600' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </div>

                    {item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                          isActive && !isPostWizardOpen
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="pt-4 mt-4 border-t border-slate-100">
              <button
                onClick={() => onNavigateRoute('/buy')}
                className="w-full flex items-center justify-between px-3.5 py-2 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition"
              >
                <span>Back to Marketplace</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </aside>

          {/* Main Dashboard Content View */}
          <main className="flex-1 w-full min-w-0">
            {isPostWizardOpen || currentSection === 'post-property' ? (
              <PostPropertyWizard
                onCancel={() => {
                  setIsPostWizardOpen(false);
                  onNavigateRoute('/dashboard/properties');
                }}
                onSuccess={(slug) => {
                  setIsPostWizardOpen(false);
                  onNavigateRoute(`/property/${slug}`);
                }}
                onNavigateRoute={onNavigateRoute}
              />
            ) : (
              <>
                {currentSection === 'overview' && (
                  <UserOverviewView
                    onNavigateRoute={onNavigateRoute}
                    onOpenNewPropertyWizard={() => setIsPostWizardOpen(true)}
                  />
                )}
                {currentSection === 'profile' && <UserProfileView />}
                {currentSection === 'favourites' && (
                  <UserFavouritesView onNavigateRoute={onNavigateRoute} />
                )}
                {currentSection === 'saved-searches' && (
                  <UserSavedSearchesView onNavigateRoute={onNavigateRoute} />
                )}
                {currentSection === 'inquiries' && (
                  <UserInquiriesView onNavigateRoute={onNavigateRoute} />
                )}
                {currentSection === 'visits' && (
                  <UserVisitsView onNavigateRoute={onNavigateRoute} />
                )}
                {currentSection === 'properties' && (
                  <UserPropertiesView
                    onNavigateRoute={onNavigateRoute}
                    onOpenNewPropertyWizard={() => setIsPostWizardOpen(true)}
                  />
                )}
                {currentSection === 'reviews' && <UserReviewsView />}
                {currentSection === 'reports' && <UserReportsView />}
                {currentSection === 'notifications' && (
                  <UserNotificationsView onNavigateRoute={onNavigateRoute} />
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
