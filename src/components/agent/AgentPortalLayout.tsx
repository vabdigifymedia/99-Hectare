import React, { useEffect, useState } from 'react';
import { AuthUser } from '../../types';
import { agentsService, authService, inquiriesService, visitsService, AgentResponse, UserResponse } from '../../api';
import { AgentOverviewView } from './AgentOverviewView';
import { AgentListingsView } from './AgentListingsView';
import { AgentLeadsView } from './AgentLeadsView';
import { AgentVisitsView } from './AgentVisitsView';
import { AgentSubscriptionView } from './AgentSubscriptionView';
import { AgentProfileView } from './AgentProfileView';
import { AgentBulkUploadModal } from './AgentBulkUploadModal';
import { PostPropertyWizard } from '../dashboard/PostPropertyWizard';
import { 
  LayoutDashboard, 
  User, 
  ShieldCheck, 
  Building2, 
  PlusSquare, 
  Upload, 
  Users, 
  CalendarDays, 
  Star, 
  CreditCard, 
  Receipt, 
  Bell, 
  Settings, 
  HelpCircle, 
  LogOut, 
  Menu, 
  X,
  Search,
  ChevronDown,
  ArrowRight,
  Shield
} from 'lucide-react';

interface AgentPortalLayoutProps {
  currentUser?: AuthUser | null;
  currentSection?: string;
  onNavigateRoute: (route: string, params?: Record<string, string>) => void;
  onLogout?: () => void;
  onSwitchPortal?: (portal: 'USER' | 'AGENT' | 'ADMIN') => void;
}

export const AgentPortalLayout: React.FC<AgentPortalLayoutProps> = ({
  currentUser,
  currentSection = 'overview',
  onNavigateRoute,
  onLogout,
  onSwitchPortal,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isPostWizardOpen, setIsPostWizardOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

  const [agent, setAgent] = useState<AgentResponse | null>(null);
  const [meUser, setMeUser] = useState<UserResponse | null>(null);
  const [listingsCount, setListingsCount] = useState<number | null>(null);
  const [leadsCount, setLeadsCount] = useState<number | null>(null);
  const [visitsCount, setVisitsCount] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const loadAgentLayout = async () => {
      const [meRes, agentRes, propsRes, leadsRes] = await Promise.allSettled([
        authService.me(),
        agentsService.getMe(),
        agentsService.listMyProperties({ page: 1, page_size: 1 }),
        inquiriesService.listReceived(),
      ]);
      if (!active) return;
      if (meRes.status === 'fulfilled' && meRes.value.data) setMeUser(meRes.value.data);
      let loadedAgent: AgentResponse | null = null;
      if (agentRes.status === 'fulfilled' && agentRes.value.data) {
        loadedAgent = agentRes.value.data;
        setAgent(loadedAgent);
      }
      if (propsRes.status === 'fulfilled') setListingsCount(propsRes.value.total ?? propsRes.value.data?.length ?? 0);
      if (leadsRes.status === 'fulfilled') setLeadsCount(Array.isArray(leadsRes.value.data) ? leadsRes.value.data.length : 0);
      if (loadedAgent?.id) {
        try {
          const vRes = await visitsService.listByAgent(loadedAgent.id);
          if (active) setVisitsCount(vRes.data?.total ?? vRes.data?.items?.length ?? 0);
        } catch {
          if (active) setVisitsCount(0);
        }
      }
    };
    loadAgentLayout();
    return () => { active = false; };
  }, []);

  const agentDisplayName = agent?.user?.full_name || meUser?.full_name || currentUser?.name || (currentUser as any)?.full_name || agent?.agency_name || agent?.company_name || 'Agent';

  const NAV_ITEMS = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard, path: '/agent/dashboard' },
    { id: 'profile', label: 'My Profile', icon: User, path: '/agent/profile' },
    { id: 'verification', label: 'Verification', icon: ShieldCheck, path: '/agent/verification', hasDot: agent?.verification_status !== 'VERIFIED' },
    { id: 'listings', label: 'My Listings', icon: Building2, path: '/agent/listings', badge: listingsCount !== null ? String(listingsCount) : undefined },
    { id: 'add-property', label: 'Add Property', icon: PlusSquare, isAction: true, action: () => setIsPostWizardOpen(true) },
    { id: 'bulk-upload', label: 'Bulk Upload', icon: Upload, isAction: true, action: () => setIsBulkModalOpen(true) },
    { id: 'leads', label: 'Leads / Inquiries', icon: Users, path: '/agent/leads', badge: leadsCount !== null ? String(leadsCount) : undefined },
    { id: 'visits', label: 'Site Visits', icon: CalendarDays, path: '/agent/visits', badge: visitsCount !== null ? String(visitsCount) : undefined },
    { id: 'reviews', label: 'Reviews', icon: Star, path: '/agent/reviews' },
    { id: 'subscription', label: 'Subscription', icon: CreditCard, path: '/agent/subscription' },
    { id: 'payments', label: 'Payments', icon: Receipt, path: '/agent/payments' },
    { id: 'notifications', label: 'Notifications', icon: Bell, path: '/agent/notifications' },
    { id: 'settings', label: 'Settings', icon: Settings, path: '/agent/settings' },
    { id: 'help', label: 'Help & Support', icon: HelpCircle, path: '/agent/help' },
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
      {/* Top Persona Quick Switcher Bar */}
      <div className="bg-[#060D1A] text-slate-300 px-4 py-2 text-xs border-b border-slate-800/80 z-30">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-semibold text-slate-200">Agent Portal Active:</span>
            <span className="font-bold text-white">{agent?.agency_name || agent?.company_name || agentDisplayName}</span>
            <span className="text-slate-400">({agent?.rera_registration_number || 'RERA Pending'})</span>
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
              onClick={() => onSwitchPortal ? onSwitchPortal('ADMIN') : onNavigateRoute('/admin/dashboard')}
              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-400 font-medium transition flex items-center gap-1"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin Portal</span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-1">
        {/* Left Dark Sidebar matching Agent reference image */}
        <aside className="w-64 bg-[#0A1526] text-white flex flex-col shrink-0 min-h-screen border-r border-slate-800/60 hidden lg:flex">
          {/* Brand Header */}
          <div className="p-5 pb-4 border-b border-slate-800/60">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigateRoute('/')}>
              <span className="text-xl font-black tracking-tight text-white">99 HECTARES</span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium mt-0.5 tracking-wide">Agent Portal</p>
          </div>

          {/* Agent Profile Box */}
          <div className="p-4 border-b border-slate-800/60 flex items-center gap-3">
            <div className="relative">
              <img
                src={agent?.profile_image || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80'}
                alt={agentDisplayName}
                className="w-11 h-11 rounded-full object-cover border-2 border-slate-700"
              />
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#0A1526]" />
            </div>
            <div className="overflow-hidden flex-1">
              <h4 className="text-sm font-bold text-white truncate">{agentDisplayName}</h4>
              <p className="text-[11px] text-slate-400 truncate">{agent?.agency_name || agent?.company_name || 'Property Consultant'}</p>
              <div className="mt-1 flex items-center gap-1">
                <span className="inline-flex items-center gap-1 text-[9px] font-semibold bg-emerald-950/80 text-emerald-400 border border-emerald-800/60 px-1.5 py-0.5 rounded-sm">
                  <ShieldCheck className="w-2.5 h-2.5" />
                  <span>{agent?.verification_status === 'VERIFIED' ? 'Verified Agent' : (agent?.verification_status || 'Agent')}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 flex-1 space-y-0.5 overflow-y-auto max-h-[calc(100vh-380px)] custom-scrollbar">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = currentSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.isAction && item.action) {
                      item.action();
                    } else if (item.path) {
                      setIsPostWizardOpen(false);
                      onNavigateRoute(item.path);
                    }
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition ${
                    isActive && !isPostWizardOpen
                      ? 'bg-[#1853A3] text-white font-semibold shadow-xs'
                      : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive && !isPostWizardOpen ? 'text-white' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>

                  {item.hasDot && (
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  )}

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

          {/* Bottom Upgrade Card & Logout */}
          <div className="p-3 mt-auto border-t border-slate-800/60 space-y-2.5">
            <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700/60 p-3.5 text-left">
              <div 
                className="absolute inset-0 opacity-20 bg-cover bg-center"
                style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400&auto=format&fit=crop&q=80)' }}
              />
              <div className="relative z-10 space-y-1.5">
                <h5 className="text-xs font-bold text-white">Grow Your Business with 99 Hectares</h5>
                <p className="text-[10px] text-slate-300 leading-tight">
                  List more properties, get better leads, and reach more buyers.
                </p>
                <button
                  onClick={() => onNavigateRoute('/agent/subscription')}
                  className="mt-2 w-full py-1.5 px-3 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 transition"
                >
                  <span>Upgrade Plan</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 transition"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Bar matching Agent reference image */}
          <header className="bg-white border-b border-slate-200/90 px-6 py-3.5 flex items-center justify-between sticky top-0 z-20 shadow-xs">
            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {/* Global Search Bar */}
            <div className="flex-1 max-w-xl relative mx-4 hidden sm:block">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search properties, leads, or locations..."
                className="w-full pl-9 pr-4 py-2 bg-[#F6F8FA] border border-slate-200/90 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            {/* Right Profile & Notifications */}
            <div className="flex items-center gap-4 ml-auto">
              {/* Notifications */}
              <button 
                onClick={() => onNavigateRoute('/agent/notifications')}
                className="relative p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-500 text-white rounded-full text-[9px] font-bold flex items-center justify-center">
                  3
                </span>
              </button>

              {/* User Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                  className="flex items-center gap-3 p-1 rounded-xl hover:bg-slate-100 transition text-left"
                >
                  <img
                    src={agent?.profile_image || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                    alt={agentDisplayName}
                    className="w-8 h-8 rounded-full object-cover border border-slate-200"
                  />
                  <div className="hidden md:block">
                    <p className="text-xs font-bold text-slate-800 leading-tight">{agentDisplayName}</p>
                    <p className="text-[10px] text-slate-500">{currentUser?.role || meUser?.role || 'Agent'}</p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden md:block" />
                </button>

                {isProfileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-30 text-xs">
                    <button
                      onClick={() => { setIsProfileDropdownOpen(false); onNavigateRoute('/agent/profile'); }}
                      className="w-full text-left px-4 py-2 text-slate-700 hover:bg-slate-50"
                    >
                      My Profile
                    </button>
                    <button
                      onClick={() => { setIsProfileDropdownOpen(false); onNavigateRoute('/agent/settings'); }}
                      className="w-full text-left px-4 py-2 text-slate-700 hover:bg-slate-50"
                    >
                      Settings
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
                        if (item.isAction && item.action) item.action();
                        else if (item.path) onNavigateRoute(item.path);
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

          {/* Content Views */}
          <main className="flex-1 p-6 sm:p-8 max-w-[1440px] w-full mx-auto">
            {isPostWizardOpen ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-slate-900">Create New Property Listing</h2>
                  <button
                    onClick={() => setIsPostWizardOpen(false)}
                    className="text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-300 px-3 py-1.5 rounded-lg"
                  >
                    Back to Dashboard
                  </button>
                </div>
                <PostPropertyWizard
                  onComplete={() => {
                    setIsPostWizardOpen(false);
                    onNavigateRoute('/agent/listings');
                  }}
                  onCancel={() => setIsPostWizardOpen(false)}
                />
              </div>
            ) : (
              <>
                {currentSection === 'overview' && (
                  <AgentOverviewView
                    onNavigateRoute={onNavigateRoute}
                    onOpenNewPropertyWizard={() => setIsPostWizardOpen(true)}
                    onOpenBulkUpload={() => setIsBulkModalOpen(true)}
                  />
                )}
                {currentSection === 'listings' && (
                  <AgentListingsView
                    onNavigateRoute={onNavigateRoute}
                    onOpenNewPropertyWizard={() => setIsPostWizardOpen(true)}
                  />
                )}
                {currentSection === 'leads' && (
                  <AgentLeadsView
                    onNavigateRoute={onNavigateRoute}
                  />
                )}
                {currentSection === 'visits' && (
                  <AgentVisitsView
                    onNavigateRoute={onNavigateRoute}
                  />
                )}
                {currentSection === 'subscription' && (
                  <AgentSubscriptionView
                    onNavigateRoute={onNavigateRoute}
                  />
                )}
                {currentSection === 'profile' && (
                  <AgentProfileView
                    onNavigateRoute={onNavigateRoute}
                  />
                )}
                {/* Fallbacks for remaining sub-routes */}
                {['verification', 'reviews', 'payments', 'notifications', 'settings', 'help'].includes(currentSection) && (
                  <div className="bg-white rounded-2xl border border-slate-200/90 p-8 text-center space-y-4">
                    <h3 className="text-lg font-bold text-slate-800 capitalize">{currentSection.replace('-', ' ')}</h3>
                    <p className="text-xs text-slate-500 max-w-md mx-auto">
                      Manage your {currentSection} settings, view historical records, and configure preferences.
                    </p>
                    <button
                      onClick={() => onNavigateRoute('/agent/dashboard')}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition"
                    >
                      Back to Agent Dashboard
                    </button>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>

      {/* Bulk Upload Modal */}
      {isBulkModalOpen && (
        <AgentBulkUploadModal
          isOpen={isBulkModalOpen}
          onClose={() => setIsBulkModalOpen(false)}
          onSuccess={() => {
            setIsBulkModalOpen(false);
            onNavigateRoute('/agent/listings');
          }}
        />
      )}
    </div>
  );
};
