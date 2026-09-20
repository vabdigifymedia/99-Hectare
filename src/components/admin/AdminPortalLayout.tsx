import React, { useState } from 'react';
import { usePlatformStore } from '../../hooks/usePlatformStore';
import { AdminOverviewView } from './AdminOverviewView';
import { AdminPropertiesView } from './AdminPropertiesView';
import { AdminLeadGatekeeperView } from './AdminLeadGatekeeperView';
import { AdminAgentsView } from './AdminAgentsView';
import { AdminUsersView } from './AdminUsersView';
import { AdminReportsView } from './AdminReportsView';
import { AdminSubscriptionsView } from './AdminSubscriptionsView';
import { AdminLocationsView } from './AdminLocationsView';
import { AdminActionLogsView } from './AdminActionLogsView';
import { 
  Shield, 
  LayoutDashboard, 
  Building2, 
  Lock, 
  Briefcase, 
  Users, 
  ShieldAlert, 
  CreditCard, 
  MapPin, 
  History, 
  Menu, 
  X, 
  ExternalLink,
  User
} from 'lucide-react';

interface AdminPortalLayoutProps {
  currentSection?: string;
  onNavigateRoute: (route: string) => void;
  onSwitchPortal?: (portal: 'USER' | 'AGENT' | 'ADMIN') => void;
}

export const AdminPortalLayout: React.FC<AdminPortalLayoutProps> = ({
  currentSection = 'overview',
  onNavigateRoute,
  onSwitchPortal,
}) => {
  const { state } = usePlatformStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const pendingPropertiesCount = state.properties.filter(
    (p) => p.status === 'PENDING_VERIFICATION' || p.status === 'PENDING_APPROVAL'
  ).length;

  const pendingLeadsCount = state.inquiries.filter((i) => !i.is_admin_approved).length;

  const pendingAgentsCount = state.agents.filter(
    (a) => a.verification_status === 'PENDING'
  ).length;

  const openReportsCount = state.reports.filter(
    (r) => r.status === 'OPEN' || r.status === 'UNDER_REVIEW'
  ).length;

  const NAV_ITEMS = [
    { id: 'overview', label: 'Executive Console', icon: LayoutDashboard, path: '/admin/dashboard' },
    { id: 'properties', label: 'Property Moderation', icon: Building2, path: '/admin/properties', badge: pendingPropertiesCount, badgeVariant: 'blue' },
    { id: 'leads', label: 'Lead Gatekeeper', icon: Lock, path: '/admin/leads', badge: pendingLeadsCount, badgeVariant: 'amber' },
    { id: 'agents', label: 'Broker Accreditation', icon: Briefcase, path: '/admin/agents', badge: pendingAgentsCount, badgeVariant: 'emerald' },
    { id: 'users', label: 'User Directory', icon: Users, path: '/admin/users' },
    { id: 'reports', label: 'Trust & Complaints', icon: ShieldAlert, path: '/admin/reports', badge: openReportsCount, badgeVariant: 'rose' },
    { id: 'subscriptions', label: 'Billing & Ledger', icon: CreditCard, path: '/admin/subscriptions' },
    { id: 'locations', label: 'Locations & Amenities', icon: MapPin, path: '/admin/locations' },
    { id: 'logs', label: 'Audit Action Logs', icon: History, path: '/admin/logs' },
  ];

  return (
    <div className="min-h-screen bg-slate-50/70 pt-20">
      {/* Root Admin Persona Bar */}
      <div className="bg-slate-950 text-white px-4 py-2.5 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="font-semibold text-slate-300">Admin Governance Active:</span>
            <span className="font-bold text-amber-300">Root Administrator</span>
            <span className="text-slate-400">({state.currentUser?.email})</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-400">Switch persona:</span>
            <button
              onClick={() => onSwitchPortal ? onSwitchPortal('USER') : onNavigateRoute('/dashboard')}
              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-blue-400 font-semibold transition flex items-center gap-1"
            >
              <User className="w-3.5 h-3.5" />
              <span>Customer Portal</span>
            </button>
            <button
              onClick={() => onSwitchPortal ? onSwitchPortal('AGENT') : onNavigateRoute('/agent/dashboard')}
              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-blue-400 font-semibold transition flex items-center gap-1"
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Agent Portal</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Mobile Sidebar Toggle */}
          <div className="lg:hidden w-full flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200">
            <span className="text-sm font-bold text-slate-800">Admin Console Navigation</span>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg bg-slate-100 text-slate-700"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* Left Sidebar */}
          <aside
            className={`w-full lg:w-64 bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 shrink-0 transition-all ${
              isMobileMenuOpen ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="px-3 py-2 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Governance & Controls
              </span>
            </div>

            <nav className="space-y-1">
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
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition ${
                      isActive
                        ? 'bg-slate-900 text-white font-bold shadow-xs'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </div>

                    {item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                          isActive
                            ? 'bg-slate-700 text-white'
                            : item.badgeVariant === 'amber'
                            ? 'bg-amber-100 text-amber-800'
                            : item.badgeVariant === 'rose'
                            ? 'bg-rose-100 text-rose-800'
                            : item.badgeVariant === 'emerald'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-blue-100 text-blue-800'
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

          {/* Main Content */}
          <main className="flex-1 w-full min-w-0">
            {currentSection === 'overview' && (
              <AdminOverviewView onNavigateRoute={onNavigateRoute} />
            )}
            {currentSection === 'properties' && (
              <AdminPropertiesView onNavigateRoute={onNavigateRoute} />
            )}
            {currentSection === 'leads' && <AdminLeadGatekeeperView />}
            {currentSection === 'agents' && <AdminAgentsView />}
            {currentSection === 'users' && <AdminUsersView />}
            {currentSection === 'reports' && <AdminReportsView />}
            {currentSection === 'subscriptions' && <AdminSubscriptionsView />}
            {currentSection === 'locations' && <AdminLocationsView />}
            {currentSection === 'logs' && <AdminActionLogsView />}
          </main>
        </div>
      </div>
    </div>
  );
};
