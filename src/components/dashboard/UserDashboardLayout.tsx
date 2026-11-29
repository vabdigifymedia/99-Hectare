import React, { useState, useEffect } from 'react';
import { usePlatformStore } from '../../hooks/usePlatformStore';
import { AuthUser } from '../../types';
import {
  authService,
  favoritesService,
  inquiriesService,
  visitsService,
  propertiesService,
  tokenStorage,
  UserResponse,
} from '../../api';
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
  Search, 
  MessageSquare, 
  CalendarDays, 
  Building2, 
  Bell, 
  Star, 
  AlertCircle, 
  PlusCircle, 
  Settings, 
  HelpCircle,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  Menu,
  X,
  LogOut,
  Briefcase,
  Shield
} from 'lucide-react';

interface UserDashboardLayoutProps {
  currentSection?: string;
  currentUser?: AuthUser | null;
  onNavigateRoute: (route: string) => void;
  onSwitchPortal?: (portal: 'USER' | 'AGENT' | 'ADMIN') => void;
  onLogout?: () => void;
}

export const UserDashboardLayout: React.FC<UserDashboardLayoutProps> = ({
  currentSection = 'overview',
  currentUser,
  onNavigateRoute,
  onSwitchPortal,
  onLogout,
}) => {
  const { state } = usePlatformStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isPostWizardOpen, setIsPostWizardOpen] = useState(currentSection === 'new-property' || currentSection === 'post-property');
  const [meUser, setMeUser] = useState<UserResponse | null>(null);
  const [counts, setCounts] = useState({ favs: 0, inquiries: 0, visits: 0, properties: 0 });

  useEffect(() => {
    if (!tokenStorage.getAccess()) return;
    authService
      .me()
      .then((res) => {
        if (res?.data) {
          setMeUser(res.data);
          Promise.all([
            favoritesService.getCount().catch(() => null),
            inquiriesService.listMine().catch(() => null),
            visitsService.listByUser(res.data.id).catch(() => null),
            propertiesService.list({ owner_id: res.data.id, page: 1, page_size: 1 }).catch(() => null),
          ]).then(([favRes, inqRes, visRes, propRes]) => {
            setCounts({
              favs: typeof favRes?.data === 'number' ? favRes.data : 0,
              inquiries: Array.isArray(inqRes?.data) ? inqRes.data.length : 0,
              visits: Array.isArray(visRes?.data) ? visRes.data.length : 0,
              properties: typeof propRes?.total === 'number' ? propRes.total : 0,
            });
          });
        }
      })
      .catch(() => {});
  }, [currentSection]);

  const unreadCount = state.notifications.filter(
    (n) => n.user_id === (meUser?.id || state.currentUser?.id || 1) && !n.is_read
  ).length;

  const userDisplayName = meUser?.full_name || currentUser?.name || 'User';
  const userDisplayEmail = meUser?.email || currentUser?.email || '';

  const NAV_ITEMS = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { id: 'profile', label: 'My Profile', icon: User, path: '/dashboard/profile' },
    { id: 'favourites', label: 'My Favourites', icon: Heart, path: '/dashboard/favourites', badge: counts.favs },
    { id: 'saved-searches', label: 'Saved Searches', icon: Search, path: '/dashboard/saved-searches', badge: state.savedSearches.length },
    { id: 'inquiries', label: 'My Inquiries', icon: MessageSquare, path: '/dashboard/inquiries', badge: counts.inquiries },
    { id: 'visits', label: 'My Visits', icon: CalendarDays, path: '/dashboard/visits', badge: counts.visits },
    { id: 'properties', label: 'My Properties', icon: Building2, path: '/dashboard/properties', badge: counts.properties },
    { id: 'notifications', label: 'Notifications', icon: Bell, path: '/dashboard/notifications', badge: unreadCount },
    { id: 'reviews', label: 'Reviews', icon: Star, path: '/dashboard/reviews' },
    { id: 'reports', label: 'Reports', icon: AlertCircle, path: '/dashboard/reports' },
    { id: 'new-property', label: 'Post Property', icon: PlusCircle, path: '/dashboard/new-property' },
    { id: 'settings', label: 'Settings', icon: Settings, path: '/dashboard/settings' },
  ];

  const handleNavClick = (item: typeof NAV_ITEMS[0]) => {
    setIsMobileMenuOpen(false);
    if (item.id === 'new-property') {
      setIsPostWizardOpen(true);
    } else {
      setIsPostWizardOpen(false);
      onNavigateRoute(item.path);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f6f8] flex flex-col font-sans text-slate-800">
      
      {/* Top Portal Switcher Bar */}
      <div className="bg-slate-900 text-white px-4 py-2 border-b border-slate-800">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-400" />
            <span className="font-semibold text-slate-300">Customer Workspace:</span>
            <span className="font-bold text-white">{userDisplayName}</span>
            <span className="text-slate-400 hidden sm:inline">({userDisplayEmail})</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-400">Switch workspace:</span>
            <button
              onClick={() => onSwitchPortal ? onSwitchPortal('AGENT') : onNavigateRoute('/agent/dashboard')}
              className="px-2.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-blue-400 font-semibold transition flex items-center gap-1 cursor-pointer"
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Agent Portal</span>
            </button>
            <button
              onClick={() => onSwitchPortal ? onSwitchPortal('ADMIN') : onNavigateRoute('/admin/dashboard')}
              className="px-2.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-amber-400 font-semibold transition flex items-center gap-1 cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin Portal</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Workspace Layout (Sidebar + Content) */}
      <div className="max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex-1 flex flex-col lg:flex-row gap-6 items-start">
        
        {/* Mobile Header Toggle */}
        <div className="lg:hidden w-full flex items-center justify-between bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-200">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
                alt="User"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">{userDisplayName}</p>
              <p className="text-[10px] text-slate-500">Customer Workspace</p>
            </div>
          </div>

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Left Sidebar (Matches Customer Reference Image) */}
        <aside className={`w-full lg:w-64 shrink-0 bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 space-y-4 ${
          isMobileMenuOpen ? 'block' : 'hidden lg:block'
        }`}>
          
          {/* User Profile Mini Box */}
          <div 
            onClick={() => onNavigateRoute('/dashboard/profile')}
            className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/60 hover:border-slate-300 transition-colors cursor-pointer flex items-center justify-between gap-2.5"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative w-10 h-10 rounded-full overflow-hidden bg-amber-500 text-white flex items-center justify-center font-bold text-xs shrink-0 ring-2 ring-white">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80"
                  alt="Rahul Sharma"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate leading-tight">{userDisplayName}</p>
                <p className="text-[10px] text-slate-400 truncate leading-tight mt-0.5">{userDisplayEmail}</p>
                <div className="inline-flex items-center gap-1 mt-1 text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded-full">
                  <ShieldCheck className="w-2.5 h-2.5" />
                  <span>Verified</span>
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </div>

          {/* Navigation Items List */}
          <nav className="space-y-0.5 pt-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = (currentSection === item.id) || (currentSection === 'overview' && item.id === 'overview');

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-bold shadow-2xs'
                      : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>

                  {item.badge !== undefined && (
                    <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                      isActive ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Help Support Card */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-blue-600" />
              <span className="text-xs font-bold text-slate-900">Need Help?</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-tight">Our support team is here for you</p>
            <button
              onClick={() => alert('Support chat initiated with 99 Hectares Concierge.')}
              className="w-full py-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 text-[11px] font-semibold rounded-lg shadow-2xs transition cursor-pointer"
            >
              Get Support
            </button>
          </div>

          {/* Bottom Promo Card */}
          <div className="relative rounded-xl overflow-hidden bg-gradient-to-br from-[#0c182b] to-[#162744] p-4 text-white shadow-xs">
            <div className="relative z-10 space-y-1.5">
              <h5 className="font-serif text-xs font-bold leading-tight">
                Your dream home is just a search away
              </h5>
              <button
                onClick={() => onNavigateRoute('/buy')}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-400 hover:text-amber-300 pt-1"
              >
                <span>Explore Properties</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>

        </aside>

        {/* Right Main Content Canvas */}
        <main className="flex-1 w-full min-w-0">
          {isPostWizardOpen ? (
            <PostPropertyWizard
              onCancel={() => {
                setIsPostWizardOpen(false);
                onNavigateRoute('/dashboard');
              }}
              onComplete={() => {
                setIsPostWizardOpen(false);
                onNavigateRoute('/dashboard/properties');
              }}
            />
          ) : currentSection === 'favourites' ? (
            <UserFavouritesView
              onNavigateRoute={onNavigateRoute}
              onExploreProperties={() => onNavigateRoute('/buy')}
            />
          ) : currentSection === 'saved-searches' ? (
            <UserSavedSearchesView
              onNavigateRoute={onNavigateRoute}
              onExecuteSearch={() => onNavigateRoute('/buy')}
            />
          ) : currentSection === 'inquiries' ? (
            <UserInquiriesView
              onNavigateRoute={onNavigateRoute}
              onExploreProperties={() => onNavigateRoute('/buy')}
            />
          ) : currentSection === 'visits' ? (
            <UserVisitsView
              onNavigateRoute={onNavigateRoute}
              onExploreProperties={() => onNavigateRoute('/buy')}
            />
          ) : currentSection === 'properties' ? (
            <UserPropertiesView
              onOpenNewPropertyWizard={() => setIsPostWizardOpen(true)}
              onNavigateRoute={onNavigateRoute}
            />
          ) : currentSection === 'reviews' ? (
            <UserReviewsView onNavigateRoute={onNavigateRoute} />
          ) : currentSection === 'reports' ? (
            <UserReportsView onNavigateRoute={onNavigateRoute} />
          ) : currentSection === 'notifications' ? (
            <UserNotificationsView onNavigateRoute={onNavigateRoute} />
          ) : currentSection === 'profile' || currentSection === 'settings' ? (
            <UserProfileView onNavigateRoute={onNavigateRoute} />
          ) : (
            <UserOverviewView
              onNavigateRoute={onNavigateRoute}
              onOpenNewPropertyWizard={() => setIsPostWizardOpen(true)}
            />
          )}
        </main>

      </div>

    </div>
  );
};
