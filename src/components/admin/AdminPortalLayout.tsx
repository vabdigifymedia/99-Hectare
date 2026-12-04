import React, { useEffect, useState } from 'react';
import { AuthUser } from '../../types';
import {
  adminPropertiesService,
  adminAgentsService,
  adminInquiriesService,
  adminReportsService,
  authService,
  UserResponse,
} from '../../api';
import { AdminOverviewView } from './AdminOverviewView';
import { AdminPropertiesView } from './AdminPropertiesView';
import { AdminLeadGatekeeperView } from './AdminLeadGatekeeperView';
import { AdminAgentsView } from './AdminAgentsView';
import { AdminUsersView } from './AdminUsersView';
import { AdminReportsView } from './AdminReportsView';
import { AdminSubscriptionsView } from './AdminSubscriptionsView';
import { AdminLocationsView } from './AdminLocationsView';
import { AdminActionLogsView } from './AdminActionLogsView';
import { AdminSettingsView } from './AdminSettingsView';
import { 
  LayoutDashboard, 
  Users, 
  Building2, 
  CheckSquare, 
  Briefcase, 
  ShieldCheck, 
  HardHat, 
  Layers, 
  MessageSquare, 
  Lock, 
  CalendarDays, 
  ShieldAlert, 
  Star, 
  CreditCard, 
  Receipt, 
  Bell, 
  MapPin, 
  Sparkles, 
  History, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  Search,
  ChevronDown,
  ChevronRight,
  User,
  Shield
} from 'lucide-react';

interface AdminPortalLayoutProps {
  currentUser?: AuthUser | null;
  currentSection?: string;
  onNavigateRoute: (route: string, params?: Record<string, string>) => void;
  onLogout?: () => void;
  onSwitchPortal?: (portal: 'USER' | 'AGENT' | 'ADMIN') => void;
}

export const AdminPortalLayout: React.FC<AdminPortalLayoutProps> = ({
  currentUser,
  currentSection = 'overview',
  onNavigateRoute,
  onLogout,
  onSwitchPortal,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [meUser, setMeUser] = useState<UserResponse | null>(null);
  const [pendingPropertiesCount, setPendingPropertiesCount] = useState<number | null>(null);
  const [pendingAgentsCount, setPendingAgentsCount] = useState<number | null>(null);
  const [pendingLeadsCount, setPendingLeadsCount] = useState<number | null>(null);
  const [openReportsCount, setOpenReportsCount] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const loadCounts = async () => {
      const [meRes, propRes, agRes, inqRes, repRes] = await Promise.allSettled([
        authService.me(),
        adminPropertiesService.list({ status: 'PENDING_VERIFICATION', page: 1, page_size: 1 }),
        adminAgentsService.list({ verification_status: 'PENDING', page: 1, page_size: 1 }),
        adminInquiriesService.list({ is_admin_approved: false, page: 1, page_size: 1 }),
        adminReportsService.list({ status: 'OPEN', page: 1, page_size: 1 }),
      ]);
      if (!active) return;
      if (meRes.status === 'fulfilled' && meRes.value.data) setMeUser(meRes.value.data);
      if (propRes.status === 'fulfilled') setPendingPropertiesCount(propRes.value.total ?? propRes.value.data?.length ?? 0);
      if (agRes.status === 'fulfilled') setPendingAgentsCount(agRes.value.total ?? agRes.value.data?.length ?? 0);
      if (inqRes.status === 'fulfilled') setPendingLeadsCount(inqRes.value.total ?? inqRes.value.data?.length ?? 0);
      if (repRes.status === 'fulfilled') setOpenReportsCount(repRes.value.total ?? repRes.value.data?.length ?? 0);
    };
    loadCounts();
    return () => { active = false; };
  }, [currentSection]);

  const adminName = meUser?.full_name || currentUser?.full_name || 'Super Admin';
  const adminEmail = meUser?.email || currentUser?.email || '';

  const NAV_ITEMS = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard, path: '/admin/dashboard' },
    { id: 'users', label: 'Users', icon: Users, path: '/admin/users' },
    { id: 'properties', label: 'Properties', icon: Building2, path: '/admin/properties' },
    { id: 'property-approval', label: 'Property Approval', icon: CheckSquare, path: '/admin/properties', badge: pendingPropertiesCount !== null ? String(pendingPropertiesCount) : undefined },
    { id: 'agents', label: 'Agents', icon: Briefcase, path: '/admin/agents' },
    { id: 'agent-verification', label: 'Agent Verification', icon: ShieldCheck, path: '/admin/agents', badge: pendingAgentsCount !== null ? String(pendingAgentsCount) : undefined },
    { id: 'builders', label: 'Builders', icon: HardHat, path: '/admin/builders' },
    { id: 'projects', label: 'Projects', icon: Layers, path: '/admin/projects' },
    { id: 'inquiries', label: 'Inquiries / Leads', icon: MessageSquare, path: '/admin/leads' },
    { id: 'leads', label: 'Lead Gatekeeper', icon: Lock, path: '/admin/leads', badge: pendingLeadsCount !== null ? String(pendingLeadsCount) : undefined },
    { id: 'visits', label: 'Site Visits', icon: CalendarDays, path: '/admin/visits' },
    { id: 'reports', label: 'Reports / Complaints', icon: ShieldAlert, path: '/admin/reports', badge: openReportsCount !== null ? String(openReportsCount) : undefined },
    { id: 'reviews', label: 'Reviews', icon: Star, path: '/admin/reviews' },
    { id: 'subscriptions', label: 'Subscriptions', icon: CreditCard, path: '/admin/subscriptions' },
    { id: 'payments', label: 'Payments', icon: Receipt, path: '/admin/payments' },
    { id: 'notifications', label: 'Notifications', icon: Bell, path: '/admin/notifications' },
    { id: 'locations', label: 'Locations', icon: MapPin, path: '/admin/locations' },
    { id: 'amenities', label: 'Amenities', icon: Sparkles, path: '/admin/locations' },
    { id: 'logs', label: 'Action Logs', icon: History, path: '/admin/logs' },
    { id: 'settings', label: 'Settings', icon: Settings, path: '/admin/settings' },
  ];

  const handleLogout = async () => {
    if (onLogout) {
      onLogout();
    } else {
      await authService.logout();
      onNavigateRoute('/');
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col font-sans">
      {/* Top Persona Switcher Bar */}
      <div className="bg-[#050B14] text-slate-300 px-4 py-2 text-xs border-b border-slate-800/80 z-30">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="font-semibold text-slate-200">Admin Governance Active:</span>
            <span className="font-bold text-amber-400">{adminName}</span>
            {adminEmail && <span className="text-slate-400">({adminEmail})</span>}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-400">Switch workspace:</span>
            <button
              onClick={() => onSwitchPortal ? onSwitchPortal('USER') : onNavigateRoute('/dashboard')}
              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-blue-400 font-medium transition flex items-center gap-1"
            >
              <User className="w-3.5 h-3.5" />
              <span>Customer Portal</span>
            </button>
            <button
              onClick={() => onSwitchPortal ? onSwitchPortal('AGENT') : onNavigateRoute('/agent/dashboard')}
              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-emerald-400 font-medium transition flex items-center gap-1"
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Agent Portal</span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-1">
        {/* Left Dark Sidebar matching Admin reference image */}
        <aside className="w-64 bg-[#0A1526] text-white flex flex-col shrink-0 min-h-screen border-r border-slate-800/60 hidden lg:flex">
          {/* Brand Header */}
          <div className="p-5 pb-4 border-b border-slate-800/60">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigateRoute('/')}>
              <span className="text-xl font-black tracking-tight text-white">99 HECTARES</span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium mt-0.5 tracking-wide">Admin Portal</p>
          </div>

          {/* Navigation Links (Scrollable with all 20 options) */}
          <nav className="p-3 flex-1 space-y-0.5 overflow-y-auto max-h-[calc(100vh-220px)] custom-scrollbar">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = currentSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigateRoute(item.path)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition ${
                    isActive
                      ? 'bg-[#1853A3] text-white font-semibold shadow-xs'
                      : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>

                  {item.badge && (
                    <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                      isActive ? 'bg-blue-400 text-slate-900' : 'bg-slate-800 text-slate-300'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Bottom Super Admin Profile Card */}
          <div className="p-3 mt-auto border-t border-slate-800/60">
            <div className="flex items-center justify-between p-2 rounded-xl bg-slate-900/80 border border-slate-800">
              <div className="flex items-center gap-2.5 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
                  alt={adminName}
                  className="w-9 h-9 rounded-full object-cover border border-slate-700 shrink-0"
                />
                <div className="overflow-hidden">
                  <p className="text-xs font-bold text-white truncate">{adminName}</p>
                  <p className="text-[10px] text-slate-400 truncate">Super Admin</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Bar matching Admin reference image */}
          <header className="bg-white border-b border-slate-200/90 px-6 py-3.5 flex items-center justify-between sticky top-0 z-20 shadow-xs">
            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {/* Search Bar */}
            <div className="flex-1 max-w-xl relative mx-4 hidden sm:block">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search users, properties, agents, etc..."
                className="w-full pl-9 pr-4 py-2 bg-[#F6F8FA] border border-slate-200/90 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            {/* Right Profile & Notifications */}
            <div className="flex items-center gap-4 ml-auto">
              <button 
                onClick={() => onNavigateRoute('/admin/notifications')}
                className="relative p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition"
              >
                <Bell className="w-5 h-5" />
                <span className="w-2 h-2 rounded-full bg-rose-500 hidden" />
              </button>

              <div className="relative">
                <button
                  onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                  className="flex items-center gap-3 p-1 rounded-xl hover:bg-slate-100 transition text-left"
                >
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
                    alt={adminName}
                    className="w-8 h-8 rounded-full object-cover border border-slate-200"
                  />
                  <div className="hidden md:block">
                    <p className="text-xs font-bold text-slate-800 leading-tight">{adminName}</p>
                    <p className="text-[10px] text-slate-500">Super Admin</p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden md:block" />
                </button>

                {isProfileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-30 text-xs">
                    <button
                      onClick={() => { setIsProfileDropdownOpen(false); onNavigateRoute('/admin/settings'); }}
                      className="w-full text-left px-4 py-2 text-slate-700 hover:bg-slate-50"
                    >
                      Settings
                    </button>
                    <button
                      onClick={() => { setIsProfileDropdownOpen(false); onNavigateRoute('/admin/logs'); }}
                      className="w-full text-left px-4 py-2 text-slate-700 hover:bg-slate-50"
                    >
                      Action Logs
                    </button>
                    <div className="border-t border-slate-100 my-1" />
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-rose-600 hover:bg-rose-50"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Mobile Sidebar Overlay */}
          {isMobileMenuOpen && (
            <div className="lg:hidden fixed inset-0 z-40 bg-black/50 flex">
              <aside className="w-64 bg-[#0A1526] text-white flex flex-col h-full p-4 overflow-y-auto">
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                  <span className="text-lg font-black text-white">99 HECTARES</span>
                  <button onClick={() => setIsMobileMenuOpen(false)} className="text-slate-400">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <nav className="mt-4 space-y-1">
                  {NAV_ITEMS.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        onNavigateRoute(item.path);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-slate-300 hover:bg-slate-800"
                    >
                      <span>{item.label}</span>
                      {item.badge && <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded">{item.badge}</span>}
                    </button>
                  ))}
                </nav>
              </aside>
              <div className="flex-1" onClick={() => setIsMobileMenuOpen(false)} />
            </div>
          )}

          {/* Main Dashboard Views */}
          <main className="flex-1 p-6 sm:p-8 max-w-[1440px] w-full mx-auto">
            {currentSection === 'overview' && (
              <AdminOverviewView
                onNavigateRoute={onNavigateRoute}
              />
            )}
            {currentSection === 'properties' && (
              <AdminPropertiesView
                onNavigateRoute={onNavigateRoute}
              />
            )}
            {currentSection === 'leads' && (
              <AdminLeadGatekeeperView
                onNavigateRoute={onNavigateRoute}
              />
            )}
            {currentSection === 'agents' && (
              <AdminAgentsView
                onNavigateRoute={onNavigateRoute}
              />
            )}
            {currentSection === 'users' && (
              <AdminUsersView
                onNavigateRoute={onNavigateRoute}
              />
            )}
            {currentSection === 'reports' && (
              <AdminReportsView
                onNavigateRoute={onNavigateRoute}
              />
            )}
            {currentSection === 'subscriptions' && (
              <AdminSubscriptionsView
                onNavigateRoute={onNavigateRoute}
              />
            )}
            {currentSection === 'locations' && (
              <AdminLocationsView
                onNavigateRoute={onNavigateRoute}
              />
            )}
            {currentSection === 'logs' && (
              <AdminActionLogsView
                onNavigateRoute={onNavigateRoute}
              />
            )}
            {currentSection === 'settings' && (
              <AdminSettingsView
                onNavigateRoute={onNavigateRoute}
              />
            )}
            {/* Fallbacks for subroutes */}
            {['property-approval', 'agent-verification', 'builders', 'projects', 'inquiries', 'visits', 'reviews', 'payments', 'notifications', 'amenities'].includes(currentSection) && (
              <div className="bg-white rounded-2xl border border-slate-200/90 p-8 text-center space-y-4">
                <h3 className="text-lg font-bold text-slate-800 capitalize">{currentSection.replace('-', ' ')}</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Manage operational controls, review incoming records, and configure platform governance for {currentSection}.
                </p>
                <button
                  onClick={() => onNavigateRoute('/admin/dashboard')}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition"
                >
                  Back to Admin Console
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
