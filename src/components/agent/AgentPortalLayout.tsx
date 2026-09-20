import React, { useState } from 'react';
import { usePlatformStore } from '../../hooks/usePlatformStore';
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
  Building2, 
  Users, 
  CalendarDays, 
  CreditCard, 
  Briefcase, 
  Menu, 
  X, 
  PlusCircle, 
  ExternalLink,
  Shield,
  User,
  Upload
} from 'lucide-react';

interface AgentPortalLayoutProps {
  currentSection?: string;
  onNavigateRoute: (route: string) => void;
  onSwitchPortal?: (portal: 'USER' | 'AGENT' | 'ADMIN') => void;
}

export const AgentPortalLayout: React.FC<AgentPortalLayoutProps> = ({
  currentSection = 'overview',
  onNavigateRoute,
  onSwitchPortal,
}) => {
  const { state } = usePlatformStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isPostWizardOpen, setIsPostWizardOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);

  const pendingLeadsCount = state.inquiries.filter((i) => !i.is_admin_approved).length;

  const NAV_ITEMS = [
    { id: 'overview', label: 'Agent Dashboard', icon: LayoutDashboard, path: '/agent/dashboard' },
    { id: 'listings', label: 'Property Inventory', icon: Building2, path: '/agent/listings', badge: state.properties.length },
    { id: 'leads', label: 'Lead Gatekeeper CRM', icon: Users, path: '/agent/leads', badge: pendingLeadsCount, badgeVariant: 'amber' },
    { id: 'visits', label: 'Site Visits', icon: CalendarDays, path: '/agent/visits', badge: state.siteVisits.length },
    { id: 'subscription', label: 'Subscription & Quota', icon: CreditCard, path: '/agent/subscription' },
    { id: 'profile', label: 'Agency Profile', icon: Briefcase, path: '/agent/profile' },
  ];

  return (
    <div className="min-h-screen bg-slate-50/70 pt-20">
      {/* Persona Bar */}
      <div className="bg-slate-900 text-white px-4 py-2.5 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
            <span className="font-semibold text-slate-300">Agent / Broker Portal Active:</span>
            <span className="font-bold text-white">{state.currentAgent?.company_name || 'Horizon Luxury Realty'}</span>
            <span className="text-slate-400">({state.currentAgent?.rera_number})</span>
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
              onClick={() => onSwitchPortal ? onSwitchPortal('ADMIN') : onNavigateRoute('/admin/dashboard')}
              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-400 font-semibold transition flex items-center gap-1"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin Panel</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Mobile Sidebar Toggle */}
          <div className="lg:hidden w-full flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200">
            <span className="text-sm font-bold text-slate-800">Brokerage Navigation</span>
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
            {/* Quick Action Buttons */}
            <div className="space-y-2 mb-4">
              <button
                onClick={() => setIsPostWizardOpen(true)}
                className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs flex items-center justify-center gap-2 transition"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Create Listing</span>
              </button>
              <button
                onClick={() => setIsBulkModalOpen(true)}
                className="w-full py-2 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center justify-center gap-2 transition"
              >
                <Upload className="w-4 h-4 text-blue-600" />
                <span>Bulk CSV Import</span>
              </button>
            </div>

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
                          item.badgeVariant === 'amber'
                            ? 'bg-amber-100 text-amber-800'
                            : isActive && !isPostWizardOpen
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

          {/* Main Content */}
          <main className="flex-1 w-full min-w-0">
            {isPostWizardOpen ? (
              <PostPropertyWizard
                onCancel={() => setIsPostWizardOpen(false)}
                onSuccess={(slug) => {
                  setIsPostWizardOpen(false);
                  onNavigateRoute(`/property/${slug}`);
                }}
                onNavigateRoute={onNavigateRoute}
              />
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
                  <AgentLeadsView onNavigateRoute={onNavigateRoute} />
                )}
                {currentSection === 'visits' && <AgentVisitsView />}
                {currentSection === 'subscription' && <AgentSubscriptionView />}
                {currentSection === 'profile' && <AgentProfileView />}
              </>
            )}
          </main>
        </div>
      </div>

      {/* Bulk Import Modal */}
      <AgentBulkUploadModal
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        onSuccess={() => alert('Bulk inventory successfully imported into active store!')}
      />
    </div>
  );
};
