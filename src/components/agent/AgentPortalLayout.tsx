import React, { useEffect, useState, useCallback } from 'react';
import { AuthUser } from '../../types';
import {
  agentsService,
  authService,
  inquiriesService,
  visitsService,
  tokenStorage,
  AgentResponse,
  UserResponse,
} from '../../api';
import { AgentOverviewView } from './AgentOverviewView';
import { AgentListingsView } from './AgentListingsView';
import { AgentLeadsView } from './AgentLeadsView';
import { AgentVisitsView } from './AgentVisitsView';
import { AgentProfileView } from './AgentProfileView';
import { AgentVerificationView } from './AgentVerificationView';
import { AgentBulkUploadModal } from './AgentBulkUploadModal';
import { PostPropertyWizard } from '../dashboard/PostPropertyWizard';
import {
  getAgentVerificationMeta,
  getAgentProfileCompletionPct,
  resolveVerificationStage,
} from '../../utils/agentVerification';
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
  Bell,
  Settings,
  HelpCircle,
  LogOut,
  Menu,
  X,
  Search,
  ChevronDown,
  Lock,
  Clock,
  CheckCircle2,
  ArrowRight,
  AlertCircle,
  Loader2,
} from 'lucide-react';

interface AgentPortalLayoutProps {
  currentUser?: AuthUser | null;
  currentSection?: string;
  onNavigateRoute: (route: string, params?: Record<string, string>) => void;
  onLogout?: () => void;
  footer?: React.ReactNode;
}

const RESTRICTED_SECTIONS = new Set([
  'overview',
  'listings',
  'add-property',
  'bulk-upload',
  'leads',
  'visits',
  'reviews',
  'notifications',
  'settings',
  'help',
  'subscription',
  'payments',
]);

export const AgentPortalLayout: React.FC<AgentPortalLayoutProps> = ({
  currentUser,
  currentSection = 'overview',
  onNavigateRoute,
  onLogout,
  footer,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isPostWizardOpen, setIsPostWizardOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [verifiedBannerDismissed, setVerifiedBannerDismissed] = useState(false);

  const [agent, setAgent] = useState<AgentResponse | null>(null);
  const [meUser, setMeUser] = useState<UserResponse | null>(null);
  const [loadingAgent, setLoadingAgent] = useState(true);
  const [listingsCount, setListingsCount] = useState<number | null>(null);
  const [leadsCount, setLeadsCount] = useState<number | null>(null);
  const [visitsCount, setVisitsCount] = useState<number | null>(null);

  const refreshAgentPortalState = useCallback(async (silent = false) => {
    if (!tokenStorage.getAccess()) {
      setLoadingAgent(false);
      return;
    }
    if (!silent) setLoadingAgent(true);
    try {
      const [meRes, agentRes, propsRes, leadsRes] = await Promise.allSettled([
        authService.me(),
        agentsService.getMe(),
        agentsService.listMyProperties({ page: 1, page_size: 1 }),
        inquiriesService.listReceived(),
      ]);

      if (meRes.status === 'fulfilled' && meRes.value.data) {
        setMeUser(meRes.value.data);
      }

      let loadedAgent: AgentResponse | null = null;
      if (agentRes.status === 'fulfilled' && agentRes.value.data) {
        loadedAgent = agentRes.value.data;
        setAgent(loadedAgent);
      }
      if (propsRes.status === 'fulfilled') {
        setListingsCount(propsRes.value.total ?? propsRes.value.data?.length ?? 0);
      }
      if (leadsRes.status === 'fulfilled') {
        setLeadsCount(Array.isArray(leadsRes.value.data) ? leadsRes.value.data.length : 0);
      }
      if (loadedAgent?.id) {
        try {
          const vRes = await visitsService.listByAgent(loadedAgent.id);
          setVisitsCount(vRes.data?.total ?? vRes.data?.items?.length ?? 0);
        } catch {
          setVisitsCount(0);
        }
      }
    } finally {
      setLoadingAgent(false);
    }
  }, []);

  useEffect(() => {
    refreshAgentPortalState(false);
  }, [refreshAgentPortalState]);

  useEffect(() => {
    refreshAgentPortalState(true);
  }, [currentSection, refreshAgentPortalState]);

  useEffect(() => {
    const onFocus = () => refreshAgentPortalState(true);
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [refreshAgentPortalState]);

  const backendStatus = (agent?.verification_status || 'PENDING').toUpperCase();
  const isVerified = backendStatus === 'VERIFIED';
  const meta = getAgentVerificationMeta(agent?.id || meUser?.id);
  const verificationStage = resolveVerificationStage(agent, meUser, meta);
  const completionPct = getAgentProfileCompletionPct(agent, meUser, meta);

  // Guard legacy Subscription / Payments paths (temporarily removed from UI)
  useEffect(() => {
    if (!loadingAgent && (currentSection === 'subscription' || currentSection === 'payments')) {
      onNavigateRoute(isVerified ? '/agent/dashboard' : '/agent/verification');
    }
  }, [loadingAgent, currentSection, isVerified, onNavigateRoute]);

  // Close wizards immediately if agent is not verified
  useEffect(() => {
    if (!isVerified) {
      setIsPostWizardOpen(false);
      setIsBulkModalOpen(false);
    }
  }, [isVerified]);

  const agentDisplayName =
    agent?.user?.full_name ||
    meUser?.full_name ||
    currentUser?.name ||
    (currentUser as any)?.full_name ||
    agent?.agency_name ||
    agent?.company_name ||
    'Agent';

  interface NavItem {
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    path?: string;
    badge?: string;
    hasDot?: boolean;
    alwaysOpen?: boolean;
    isAction?: boolean;
    action?: () => void;
  }

  const NAV_ITEMS: NavItem[] = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard, path: '/agent/dashboard' },
    {
      id: 'profile',
      label: 'My Profile',
      icon: User,
      path: '/agent/profile',
      hasDot: !isVerified && completionPct < 100,
      alwaysOpen: true,
    },
    {
      id: 'verification',
      label: 'Verification Status',
      icon: ShieldCheck,
      path: '/agent/verification',
      badge: isVerified ? 'Verified' : verificationStage === 'Rejected' || verificationStage === 'Resubmission Required' ? 'Action' : 'Pending',
      alwaysOpen: true,
    },
    {
      id: 'listings',
      label: 'My Properties',
      icon: Building2,
      path: '/agent/listings',
      badge: isVerified && listingsCount != null ? String(listingsCount) : undefined,
    },
    {
      id: 'add-property',
      label: 'Add Property',
      icon: PlusSquare,
      isAction: true,
      action: () => {
        if (!isVerified) return;
        setIsPostWizardOpen(true);
      },
    },
    {
      id: 'bulk-upload',
      label: 'Bulk Upload',
      icon: Upload,
      isAction: true,
      action: () => {
        if (!isVerified) return;
        setIsBulkModalOpen(true);
      },
    },
    {
      id: 'leads',
      label: 'Leads & Inquiries',
      icon: Users,
      path: '/agent/leads',
      badge: isVerified && leadsCount != null && leadsCount > 0 ? String(leadsCount) : undefined,
    },
    {
      id: 'visits',
      label: 'Site Visits',
      icon: CalendarDays,
      path: '/agent/visits',
      badge: isVerified && visitsCount != null && visitsCount > 0 ? String(visitsCount) : undefined,
    },
    { id: 'reviews', label: 'Ratings & Reviews', icon: Star, path: '/agent/reviews' },
    { id: 'notifications', label: 'Notifications', icon: Bell, path: '/agent/notifications' },
    { id: 'settings', label: 'Account Settings', icon: Settings, path: '/agent/settings' },
    { id: 'help', label: 'Help & Support', icon: HelpCircle, path: '/agent/help' },
  ];

  const handleLogout = () => {
    if (onLogout) onLogout();
    onNavigateRoute('/');
  };

  const handleNavClick = (item: NavItem) => {
    setIsMobileMenuOpen(false);
    const locked = !isVerified && !item.alwaysOpen;
    if (locked) {
      setIsPostWizardOpen(false);
      onNavigateRoute('/agent/verification');
      return;
    }
    if (item.isAction && item.action) {
      item.action();
    } else if (item.path) {
      setIsPostWizardOpen(false);
      onNavigateRoute(item.path);
    }
  };

  const isLockedSection =
    !loadingAgent && !isVerified && RESTRICTED_SECTIONS.has(currentSection);

  const renderSidebarNav = () => (
    <nav className="p-3 flex-1 min-h-0 space-y-0.5 overflow-y-auto custom-scrollbar">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = currentSection === item.id;
        const locked = !isVerified && !item.alwaysOpen;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleNavClick(item)}
            title={locked ? 'Available after Admin verification' : undefined}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
              isActive && !isPostWizardOpen
                ? 'bg-[#1853A3] text-white font-semibold shadow-xs'
                : locked
                ? 'text-slate-500 hover:bg-slate-800/40 hover:text-slate-300'
                : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive && !isPostWizardOpen
                    ? 'text-white'
                    : locked
                    ? 'text-slate-500'
                    : 'text-slate-400'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {item.hasDot && !locked && (
                <span className="w-2 h-2 rounded-full bg-amber-400" />
              )}
              {locked ? (
                <Lock className="w-3.5 h-3.5 text-slate-500" />
              ) : (
                item.badge && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      isActive
                        ? 'bg-blue-400 text-slate-900'
                        : item.id === 'verification' && !isVerified
                        ? 'bg-amber-900/60 text-amber-300 border border-amber-700/50'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )
              )}
            </div>
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="flex-1 min-h-0 w-full bg-[#F6F8FA] text-slate-900 flex overflow-hidden">
      {/* Stationary Fixed-Height Left Sidebar */}
      <aside className="w-64 bg-[#0A1526] text-white flex flex-col shrink-0 h-full border-r border-slate-800/60 hidden lg:flex">
        {/* Pinned Brand Header */}
        <div className="p-5 pb-4 border-b border-slate-800/60 shrink-0">
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => onNavigateRoute('/')}
          >
            <span className="text-xl font-black tracking-tight text-white">99 HECTARES</span>
          </div>
          <p className="text-[11px] text-slate-400 font-medium mt-0.5 tracking-wide">
            Agent Portal
          </p>
        </div>

        {/* Pinned Agent Profile Box */}
        <div className="p-4 border-b border-slate-800/60 flex items-center gap-3 shrink-0">
          <div className="relative shrink-0">
            <img
              src={
                agent?.profile_image ||
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80'
              }
              alt={agentDisplayName}
              className="w-11 h-11 rounded-full object-cover border-2 border-slate-700"
            />
            <span
              className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#0A1526] ${
                isVerified ? 'bg-emerald-500' : 'bg-amber-400'
              }`}
            />
          </div>
          <div className="overflow-hidden flex-1">
            <h4 className="text-sm font-bold text-white truncate">{agentDisplayName}</h4>
            <p className="text-[11px] text-slate-400 truncate">
              {agent?.agency_name || agent?.company_name || 'Property Consultant'}
            </p>
            <div className="mt-1 flex items-center gap-1">
              <span
                className={`inline-flex items-center gap-1 text-[9px] font-semibold px-1.5 py-0.5 rounded-sm border ${
                  isVerified
                    ? 'bg-emerald-950/80 text-emerald-400 border-emerald-800/60'
                    : backendStatus === 'REJECTED' || backendStatus === 'SUSPENDED'
                    ? 'bg-rose-950/80 text-rose-300 border-rose-800/60'
                    : 'bg-amber-950/80 text-amber-300 border-amber-800/60'
                }`}
              >
                {isVerified ? (
                  <ShieldCheck className="w-2.5 h-2.5" />
                ) : (
                  <Clock className="w-2.5 h-2.5" />
                )}
                <span>{isVerified ? 'Verified Agent' : verificationStage}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Independently Scrollable Navigation Links */}
        {renderSidebarNav()}

        {/* Pinned Sidebar Bottom Card & Logout */}
        <div className="p-3 shrink-0 border-t border-slate-800/60 space-y-2.5">
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700/60 p-3.5 text-left">
            <div
              className="absolute inset-0 opacity-20 bg-cover bg-center"
              style={{
                backgroundImage:
                  'url(https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400&auto=format&fit=crop&q=80)',
              }}
            />
            <div className="relative z-10 space-y-1.5">
              <h5 className="text-xs font-bold text-white">Gold Partner Plans</h5>
              <p className="text-[10px] text-slate-300 leading-tight">
                Priority featured listings & verified leads launching soon.
              </p>
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="mt-2 w-full py-1.5 px-3 rounded-lg bg-white/10 border border-white/15 text-slate-300 text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-not-allowed opacity-80"
              >
                <span>Coming Soon</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Right Main Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col h-full overflow-hidden">
        {/* Top Portal Header */}
        <header className="bg-white border-b border-slate-200/90 px-6 py-3.5 flex items-center justify-between shrink-0 z-20 shadow-xs">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="flex-1 max-w-xl relative mx-4 hidden sm:block">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              disabled={!isVerified}
              placeholder={
                isVerified
                  ? 'Search properties, leads, or locations...'
                  : 'Search unlocks after Agent verification...'
              }
              className="w-full pl-9 pr-4 py-2 bg-[#F6F8FA] border border-slate-200/90 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:opacity-60"
            />
          </div>

          <div className="flex items-center gap-4 ml-auto">
            <button
              type="button"
              onClick={() =>
                onNavigateRoute(isVerified ? '/agent/notifications' : '/agent/verification')
              }
              className="relative p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                className="flex items-center gap-3 p-1 rounded-xl hover:bg-slate-100 transition text-left cursor-pointer"
              >
                <img
                  src={
                    agent?.profile_image ||
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'
                  }
                  alt={agentDisplayName}
                  className="w-8 h-8 rounded-full object-cover border border-slate-200"
                />
                <div className="hidden md:block">
                  <p className="text-xs font-bold text-slate-800 leading-tight">
                    {agentDisplayName}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    {isVerified ? 'Verified Agent' : verificationStage}
                  </p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden md:block" />
              </button>

              {isProfileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-30 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileDropdownOpen(false);
                      onNavigateRoute('/agent/profile');
                    }}
                    className="w-full text-left px-4 py-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    My Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileDropdownOpen(false);
                      onNavigateRoute('/agent/verification');
                    }}
                    className="w-full text-left px-4 py-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Verification Status
                  </button>
                  {isVerified && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsProfileDropdownOpen(false);
                        onNavigateRoute('/agent/settings');
                      }}
                      className="w-full text-left px-4 py-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Settings
                    </button>
                  )}
                  <div className="border-t border-slate-100 my-1" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Verification Status Bar (Pinned below header when unverified or newly verified) */}
        {!loadingAgent && !isVerified && (
          <div className="bg-amber-50 border-b border-amber-200 px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 text-xs text-amber-900">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <strong>Account Status: {verificationStage}.</strong>{' '}
                Complete your profile & RERA verification to unlock listings, leads, and visits.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigateRoute('/agent/profile')}
                className="text-xs font-semibold text-amber-900 bg-white border border-amber-300 px-2.5 py-1 rounded-md hover:bg-amber-100 cursor-pointer"
              >
                My Profile
              </button>
              <button
                type="button"
                onClick={() => onNavigateRoute('/agent/verification')}
                className="text-xs font-semibold text-white bg-amber-600 px-2.5 py-1 rounded-md hover:bg-amber-700 cursor-pointer"
              >
                Verification Status
              </button>
            </div>
          </div>
        )}

        {!loadingAgent && isVerified && meta.submittedAt && !verifiedBannerDismissed && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-6 py-2 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2 text-xs text-emerald-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                <strong>Your Agent account has been verified!</strong> Full Agent Portal access is unlocked.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setVerifiedBannerDismissed(true)}
              className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Mobile Sidebar Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-40 bg-black/50 flex">
            <aside className="w-64 bg-[#0A1526] text-white flex flex-col h-full p-4">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800 shrink-0">
                <span className="text-lg font-black text-white">99 HECTARES</span>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-slate-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {renderSidebarNav()}
            </aside>
          </div>
        )}

        {/* Independently Scrollable Main Content Area + Aligned Footer */}
        <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden flex flex-col">
          <div className="p-6 sm:p-8 max-w-[1440px] w-full mx-auto">
            {loadingAgent ? (
              <div className="py-16 text-center">
                <Loader2 className="w-8 h-8 animate-spin text-[#1A73E8] mx-auto mb-3" />
                <p className="text-sm text-[#5F6368]">Verifying Agent Portal access...</p>
              </div>
            ) : isLockedSection ? (
              <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center space-y-5 mt-4">
                <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto">
                  <Lock className="w-8 h-8 text-amber-600" />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-100 text-amber-800 mb-3">
                    <Clock className="w-3.5 h-3.5" />
                    {verificationStage}
                  </span>
                  <h2 className="text-2xl font-bold text-slate-900">
                    Complete Your Verification
                  </h2>
                  <p className="text-sm text-slate-600 mt-2 max-w-lg mx-auto">
                    Your Agent Portal sections (Dashboard Overview, Properties, Add Property, Bulk Upload, Leads & Inquiries, Site Visits, Reviews, Settings, and Help) remain locked until our Admin team verifies your brokerage profile and documents.
                  </p>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-left space-y-2.5 max-w-md mx-auto">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                    <span>Profile Completion</span>
                    <span className="text-blue-600">{completionPct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full transition-all"
                      style={{ width: `${completionPct}%` }}
                    />
                  </div>
                  {meta.submittedAt && (
                    <p className="text-xs text-slate-500 pt-1">
                      Submitted: {new Date(meta.submittedAt).toLocaleString()}
                    </p>
                  )}
                  {(meta.rejectionReason || meta.requiredCorrections) && (
                    <p className="text-xs text-rose-700 font-medium pt-1">
                      Admin Note: {meta.rejectionReason || meta.requiredCorrections}
                    </p>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigateRoute('/agent/profile')}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition cursor-pointer"
                  >
                    <User className="w-4 h-4" />
                    My Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateRoute('/agent/verification')}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold transition cursor-pointer"
                  >
                    Verification Status
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : isPostWizardOpen && isVerified ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-slate-900">
                    Create New Property Listing
                  </h2>
                  <button
                    type="button"
                    onClick={() => setIsPostWizardOpen(false)}
                    className="text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-300 px-3 py-1.5 rounded-lg cursor-pointer"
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
                {currentSection === 'overview' && isVerified && (
                  <AgentOverviewView
                    onNavigateRoute={onNavigateRoute}
                    onOpenNewPropertyWizard={() => {
                      if (isVerified) setIsPostWizardOpen(true);
                    }}
                    onOpenBulkUpload={() => {
                      if (isVerified) setIsBulkModalOpen(true);
                    }}
                  />
                )}
                {currentSection === 'listings' && isVerified && (
                  <AgentListingsView
                    onNavigateRoute={onNavigateRoute}
                    onOpenNewPropertyWizard={() => {
                      if (isVerified) setIsPostWizardOpen(true);
                    }}
                  />
                )}
                {currentSection === 'leads' && isVerified && (
                  <AgentLeadsView onNavigateRoute={onNavigateRoute} />
                )}
                {currentSection === 'visits' && isVerified && (
                  <AgentVisitsView onNavigateRoute={onNavigateRoute} />
                )}
                {currentSection === 'profile' && (
                  <AgentProfileView
                    onNavigateRoute={onNavigateRoute}
                    onAgentUpdated={(ag) => {
                      setAgent(ag);
                      refreshAgentPortalState(true);
                    }}
                  />
                )}
                {currentSection === 'verification' && (
                  <AgentVerificationView
                    onNavigateRoute={onNavigateRoute}
                    onAgentStatusChange={(ag) => setAgent(ag)}
                  />
                )}
                {isVerified &&
                  ['reviews', 'notifications', 'settings', 'help'].includes(currentSection) && (
                    <div className="bg-white rounded-2xl border border-slate-200/90 p-8 text-center space-y-4">
                      <h3 className="text-lg font-bold text-slate-800 capitalize">
                        {currentSection.replace('-', ' ')}
                      </h3>
                      <p className="text-xs text-slate-500 max-w-md mx-auto">
                        Manage your {currentSection} settings, view historical records, and configure preferences.
                      </p>
                      <button
                        type="button"
                        onClick={() => onNavigateRoute('/agent/dashboard')}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition cursor-pointer"
                      >
                        Back to Agent Dashboard
                      </button>
                    </div>
                  )}
              </>
            )}
          </div>

          {footer && <div className="mt-auto w-full shrink-0">{footer}</div>}
        </main>
      </div>

      {/* Bulk Upload Modal (Verified Agents Only) */}
      {isBulkModalOpen && isVerified && (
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
