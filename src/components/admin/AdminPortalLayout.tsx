import React, { useEffect, useState } from 'react';
import { AuthUser } from '../../types';
import {
  adminPropertiesService,
  adminAgentsService,
  adminBuildersService,
  adminInquiriesService,
  adminReportsService,
  adminSubadminsService,
  amenitiesService,
  authService,
  AdminMeResponse,
  UserResponse,
} from '../../api';
import { AdminOverviewView } from './AdminOverviewView';
import { AdminPropertiesView } from './AdminPropertiesView';
import { AdminLeadGatekeeperView } from './AdminLeadGatekeeperView';
import { AdminInquiriesView } from './AdminInquiriesView';
import { AdminAgentsView } from './AdminAgentsView';
import { AdminBuildersView } from './AdminBuildersView';
import { AdminProjectsView } from './AdminProjectsView';
import { AdminUsersView } from './AdminUsersView';
import { AdminReportsView } from './AdminReportsView';
import { AdminLocationsView } from './AdminLocationsView';
import { AdminAmenitiesView } from './AdminAmenitiesView';
import { AdminActionLogsView } from './AdminActionLogsView';
import { AdminSettingsView } from './AdminSettingsView';
import { AdminSubadminsView } from './AdminSubadminsView';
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
  footer?: React.ReactNode;
}

export const AdminPortalLayout: React.FC<AdminPortalLayoutProps> = ({
  currentUser,
  currentSection = 'overview',
  onNavigateRoute,
  onLogout,
  footer,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [meUser, setMeUser] = useState<UserResponse | null>(null);
  const [adminMe, setAdminMe] = useState<AdminMeResponse | null>(null);
  const [pendingPropertiesCount, setPendingPropertiesCount] = useState<number | null>(null);
  const [totalPropertiesCount, setTotalPropertiesCount] = useState<number | null>(null);
  const [pendingAgentsCount, setPendingAgentsCount] = useState<number | null>(null);
  const [totalBuildersCount, setTotalBuildersCount] = useState<number | null>(null);
  const [totalInquiriesCount, setTotalInquiriesCount] = useState<number | null>(null);
  const [pendingLeadsCount, setPendingLeadsCount] = useState<number | null>(null);
  const [totalAmenitiesCount, setTotalAmenitiesCount] = useState<number | null>(null);
  const [openReportsCount, setOpenReportsCount] = useState<number | null>(null);

  useEffect(() => {
    if (currentSection === 'subscriptions' || currentSection === 'payments') {
      onNavigateRoute('/admin/dashboard');
    }
  }, [currentSection, onNavigateRoute]);

  useEffect(() => {
    let active = true;
    const loadCounts = async () => {
      const [meRes, adminMeRes, propAllRes, agRes, bldRes, inqAllRes, repRes, amRes] = await Promise.allSettled([
        authService.me(),
        adminSubadminsService.me(),
        adminPropertiesService.listAll(),
        adminAgentsService.list({ verification_status: 'PENDING', page: 1, page_size: 1 }),
        adminBuildersService.listAll(),
        adminInquiriesService.listAll(),
        adminReportsService.list({ status: 'OPEN', page: 1, page_size: 1 }),
        amenitiesService.list(),
      ]);
      if (!active) return;
      if (meRes.status === 'fulfilled' && meRes.value.data) setMeUser(meRes.value.data);
      if (adminMeRes.status === 'fulfilled' && adminMeRes.value.data) setAdminMe(adminMeRes.value.data);
      if (propAllRes.status === 'fulfilled') {
        const allProps = propAllRes.value;
        setTotalPropertiesCount(allProps.length);
        setPendingPropertiesCount(
          allProps.filter((p) =>
            ['PENDING', 'PENDING_VERIFICATION', 'PENDING_APPROVAL', 'UNDER_REVIEW', 'DRAFT'].includes(
              (p.status || '').toUpperCase()
            )
          ).length
        );
      }
      if (agRes.status === 'fulfilled') setPendingAgentsCount(agRes.value.total ?? agRes.value.data?.length ?? 0);
      if (bldRes.status === 'fulfilled') setTotalBuildersCount(bldRes.value.length);
      if (inqAllRes.status === 'fulfilled') {
        const allInq = inqAllRes.value;
        setTotalInquiriesCount(allInq.length);
        setPendingLeadsCount(allInq.filter((i) => !i.is_admin_approved).length);
      }
      if (repRes.status === 'fulfilled') setOpenReportsCount(repRes.value.total ?? repRes.value.data?.length ?? 0);
      if (amRes.status === 'fulfilled' && Array.isArray(amRes.value.data)) {
        setTotalAmenitiesCount(amRes.value.data.length);
      }
    };
    loadCounts();
    return () => { active = false; };
  }, [currentSection]);

  const adminName = adminMe?.full_name || meUser?.full_name || (currentUser as any)?.full_name || currentUser?.name || 'Administrator';
  const adminEmail = adminMe?.email || meUser?.email || currentUser?.email || '';
  const isSuperAdmin = Boolean(
    adminMe?.is_super_admin || adminEmail.trim().toLowerCase() === 'admin@99hectares.com'
  );
  const adminRoleTitle = isSuperAdmin
    ? 'Super Admin'
    : adminMe?.department
    ? `Sub Admin · ${adminMe.department}`
    : adminMe?.admin_level === 'MODERATOR'
    ? 'Moderator Admin'
    : 'Sub Admin';

  const NAV_ITEMS = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard, path: '/admin/dashboard' },
    { id: 'users', label: 'Users', icon: Users, path: '/admin/users' },
    ...(isSuperAdmin
      ? [{ id: 'subadmins', label: 'Subadmins', icon: Shield, path: '/admin/subadmins' }]
      : []),
    { id: 'properties', label: 'Properties', icon: Building2, path: '/admin/properties', badge: totalPropertiesCount !== null ? String(totalPropertiesCount) : undefined },
    { id: 'property-approval', label: 'Property Approval', icon: CheckSquare, path: '/admin/property-approval', badge: pendingPropertiesCount !== null ? String(pendingPropertiesCount) : undefined },
    { id: 'agents', label: 'Agents', icon: Briefcase, path: '/admin/agents' },
    { id: 'agent-verification', label: 'Agent Verification', icon: ShieldCheck, path: '/admin/agent-verification', badge: pendingAgentsCount !== null ? String(pendingAgentsCount) : undefined },
    { id: 'builders', label: 'Builders', icon: HardHat, path: '/admin/builders', badge: totalBuildersCount !== null ? String(totalBuildersCount) : undefined },
    { id: 'projects', label: 'Projects', icon: Layers, path: '/admin/projects' },
    { id: 'inquiries', label: 'Inquiry / Leads', icon: MessageSquare, path: '/admin/inquiries', badge: totalInquiriesCount !== null ? String(totalInquiriesCount) : undefined },
    { id: 'leads', label: 'Leads Gatekeeper', icon: Lock, path: '/admin/leads', badge: pendingLeadsCount !== null ? String(pendingLeadsCount) : undefined },
    { id: 'visits', label: 'Site Visits', icon: CalendarDays, path: '/admin/visits' },
    { id: 'reports', label: 'Reports / Complaints', icon: ShieldAlert, path: '/admin/reports', badge: openReportsCount !== null ? String(openReportsCount) : undefined },
    { id: 'reviews', label: 'Reviews', icon: Star, path: '/admin/reviews' },
    { id: 'notifications', label: 'Notifications', icon: Bell, path: '/admin/notifications' },
    { id: 'locations', label: 'Locations', icon: MapPin, path: '/admin/locations' },
    { id: 'amenities', label: 'Amenities', icon: Sparkles, path: '/admin/amenities', badge: totalAmenitiesCount !== null ? String(totalAmenitiesCount) : undefined },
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
    <div className="flex-1 min-h-0 w-full overflow-hidden bg-[#F4F6F9] flex font-sans">
      {/* Left Fixed/Stationary Dark Sidebar within Admin Workspace */}
      <aside className="hidden lg:flex w-64 shrink-0 h-full bg-[#0A1526] text-white flex-col border-r border-slate-800/60">
        {/* Fixed Brand Header */}
        <div className="shrink-0 p-5 pb-4 border-b border-slate-800/60">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigateRoute('/')}>
            <span className="text-xl font-black tracking-tight text-white">99 HECTARES</span>
          </div>
          <p className="text-[11px] text-slate-400 font-medium mt-0.5 tracking-wide">Admin Portal</p>
        </div>

        {/* Independently Scrollable Navigation Links */}
        <nav className="p-3 flex-1 min-h-0 space-y-0.5 overflow-y-auto custom-scrollbar">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = currentSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigateRoute(item.path)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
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
        <div className="shrink-0 p-3 mt-auto border-t border-slate-800/60">
          <div className="flex items-center justify-between p-2 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
                alt={adminName}
                className="w-9 h-9 rounded-full object-cover border border-slate-700 shrink-0"
              />
              <div className="overflow-hidden">
                <p className="text-xs font-bold text-white truncate">{adminName}</p>
                <p className="text-[10px] text-slate-400 truncate">{adminRoleTitle}</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </div>
        </div>
      </aside>

      {/* Right Column: Top Bar + Admin Header + Independently Scrollable Main Content & Aligned Footer */}
      <div className="flex-1 min-w-0 flex flex-col h-full overflow-hidden">
        {/* Top Admin Status Bar */}
        <div className="shrink-0 bg-[#050B14] text-slate-300 px-4 py-2 text-xs border-b border-slate-800/80 z-20">
          <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
              <span className="font-semibold text-slate-200 shrink-0">Admin Governance Active:</span>
              <span className="font-bold text-amber-400 truncate">{adminName}</span>
              {adminEmail && <span className="text-slate-400 hidden sm:inline truncate">({adminEmail})</span>}
            </div>

            <div className="flex items-center gap-2 text-[11px] text-slate-400 shrink-0">
              <span>Verified Administrator Workspace</span>
            </div>
          </div>
        </div>

        {/* Top Bar matching Admin reference image */}
        <header className="shrink-0 bg-white border-b border-slate-200/90 px-6 py-3.5 flex items-center justify-between z-20 shadow-xs">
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
                    <p className="text-[10px] text-slate-500">{adminRoleTitle}</p>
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
          <div className="lg:hidden fixed inset-0 z-50 bg-black/50 flex">
            <aside className="w-64 bg-[#0A1526] text-white flex flex-col h-full overflow-hidden">
              <div className="shrink-0 p-4 pb-3 flex items-center justify-between border-b border-slate-800">
                <div>
                  <span className="text-lg font-black text-white block">99 HECTARES</span>
                  <span className="text-[10px] text-slate-400 font-medium">Admin Portal</span>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)} className="text-slate-400 hover:text-white p-1">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 min-h-0 overflow-y-auto p-3 space-y-0.5 custom-scrollbar">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentSection === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        onNavigateRoute(item.path);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs transition ${
                        isActive
                          ? 'bg-[#1853A3] text-white font-semibold'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                        <span>{item.label}</span>
                      </div>
                      {item.badge && <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded">{item.badge}</span>}
                    </button>
                  );
                })}
              </nav>
            </aside>
            <div className="flex-1" onClick={() => setIsMobileMenuOpen(false)} />
          </div>
        )}

        {/* Independently Scrollable Main Dashboard Content & Aligned Footer */}
        <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden flex flex-col">
          <div className="p-6 sm:p-8 max-w-[1440px] w-full mx-auto flex-1">
            {currentSection === 'overview' && (
              <AdminOverviewView
                onNavigateRoute={onNavigateRoute}
              />
            )}
            {currentSection === 'properties' && (
              <AdminPropertiesView
                mode="all"
                globalSearch={searchQuery}
                onNavigateRoute={onNavigateRoute}
              />
            )}
            {currentSection === 'property-approval' && (
              <AdminPropertiesView
                mode="approval"
                globalSearch={searchQuery}
                onNavigateRoute={onNavigateRoute}
              />
            )}
            {currentSection === 'inquiries' && (
              <AdminInquiriesView
                globalSearch={searchQuery}
                onNavigateRoute={onNavigateRoute}
              />
            )}
            {currentSection === 'leads' && (
              <AdminLeadGatekeeperView />
            )}
            {currentSection === 'builders' && (
              <AdminBuildersView
                globalSearch={searchQuery}
                onNavigateRoute={onNavigateRoute}
              />
            )}
            {currentSection === 'projects' && (
              <AdminProjectsView
                globalSearch={searchQuery}
                onNavigateRoute={onNavigateRoute}
              />
            )}
            {currentSection === 'agents' && (
              <AdminAgentsView initialFilter="ALL" />
            )}
            {currentSection === 'agent-verification' && (
              <AdminAgentsView initialFilter="PENDING" />
            )}
            {currentSection === 'users' && (
              <AdminUsersView />
            )}
            {currentSection === 'reports' && (
              <AdminReportsView />
            )}
            {currentSection === 'locations' && (
              <AdminLocationsView />
            )}
            {currentSection === 'amenities' && (
              <AdminAmenitiesView globalSearch={searchQuery} />
            )}
            {currentSection === 'logs' && (
              <AdminActionLogsView />
            )}
            {currentSection === 'settings' && (
              <AdminSettingsView
                onNavigateRoute={onNavigateRoute}
              />
            )}
            {currentSection === 'subadmins' && (
              <AdminSubadminsView
                isSuperAdmin={isSuperAdmin}
                onNavigateRoute={onNavigateRoute}
              />
            )}
            {['visits', 'reviews', 'notifications'].includes(currentSection) && (
              <div className="bg-white rounded-2xl border border-slate-200/90 p-8 text-center space-y-4">
                <h3 className="text-lg font-bold text-slate-800 capitalize">
                  {currentSection.replace('-', ' ')} Governance Module
                </h3>
                <p className="text-xs text-slate-500 max-w-lg mx-auto leading-relaxed">
                  {currentSection === 'visits'
                    ? 'Site visits are currently booked by customers through /api/v1/visits and visible to agents via /api/v1/visits/agent/{id}. Admin global moderation requires GET /api/v1/admin/visits on the backend server.'
                    : currentSection === 'reviews'
                    ? 'Global Admin review moderation requires GET/PATCH /api/v1/admin/reviews endpoints on the backend server.'
                    : 'Centralized Admin notification feeds require GET /api/v1/notifications endpoints on the backend server. Live inquiries and pending approvals are tracked in Inquiries / Leads and Property Approval.'}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <button
                    onClick={() => onNavigateRoute('/admin/inquiries')}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition cursor-pointer"
                  >
                    Open Inquiries / Leads
                  </button>
                  <button
                    onClick={() => onNavigateRoute('/admin/dashboard')}
                    className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold transition cursor-pointer"
                  >
                    Back to Dashboard
                  </button>
                </div>
              </div>
            )}
          </div>
          {footer && <div className="mt-auto w-full shrink-0">{footer}</div>}
        </main>
      </div>
    </div>
  );
};
