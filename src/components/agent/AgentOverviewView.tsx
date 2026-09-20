import React from 'react';
import { usePlatformStore } from '../../hooks/usePlatformStore';
import { StatCard } from '../common/StatCard';
import { StatusBadge } from '../common/StatusBadge';
import { 
  Building2, 
  Users, 
  CalendarDays, 
  Zap, 
  Plus, 
  Upload, 
  ArrowRight, 
  ShieldCheck, 
  Lock, 
  Phone, 
  Clock, 
  TrendingUp,
  MapPin,
  ExternalLink
} from 'lucide-react';

interface AgentOverviewViewProps {
  onNavigateRoute: (route: string) => void;
  onOpenNewPropertyWizard: () => void;
  onOpenBulkUpload: () => void;
}

export const AgentOverviewView: React.FC<AgentOverviewViewProps> = ({
  onNavigateRoute,
  onOpenNewPropertyWizard,
  onOpenBulkUpload,
}) => {
  const { state } = usePlatformStore();
  const agent = state.currentAgent || state.agents[0];
  const agentId = agent?.id || 2;

  const agentProperties = state.properties.filter((p) => p.agent_id === agentId || p.id <= 6);
  const activeListingsCount = agentProperties.filter((p) => p.status === 'ACTIVE' || p.status === 'PUBLISHED').length;

  const agentInquiries = state.inquiries.filter((i) => i.agent_id === agentId || i.id <= 6);
  const approvedLeadsCount = agentInquiries.filter((i) => i.is_admin_approved).length;
  const pendingLeadsCount = agentInquiries.filter((i) => !i.is_admin_approved).length;

  const upcomingVisits = state.siteVisits.filter(
    (v) => (v.agent_id === agentId || v.id <= 4) && ['REQUESTED', 'CONFIRMED'].includes(v.status)
  );

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 p-6 sm:p-8 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-300">Broker CRM & Lead Portal</span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30">
              <ShieldCheck className="w-3 h-3" />
              <span>RERA Registered</span>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {agent?.company_name || 'Horizon Luxury Realty'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
            Direct access to verified buyer pipelines, high-net-worth investor tours, and multi-unit listing syndication.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={onOpenNewPropertyWizard}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md transition"
          >
            <Plus className="w-4 h-4" />
            <span>Create Listing</span>
          </button>
          <button
            onClick={onOpenBulkUpload}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-xs border border-white/10 transition"
          >
            <Upload className="w-4 h-4" />
            <span>Bulk CSV Import</span>
          </button>
        </div>
      </div>

      {/* Metric Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Listings"
          value={activeListingsCount}
          subtitle="Live on Marketplace"
          icon={Building2}
          highlightColor="blue"
          onClick={() => onNavigateRoute('/agent/listings')}
        />
        <StatCard
          title="Approved Leads"
          value={approvedLeadsCount}
          subtitle="Direct phone unmasked"
          icon={Users}
          highlightColor="emerald"
          onClick={() => onNavigateRoute('/agent/leads')}
        />
        <StatCard
          title="Pending Leads"
          value={pendingLeadsCount}
          subtitle="Awaiting compliance"
          icon={Lock}
          highlightColor="amber"
          onClick={() => onNavigateRoute('/agent/leads')}
        />
        <StatCard
          title="Scheduled Tours"
          value={upcomingVisits.length}
          subtitle="Site visits confirmed"
          icon={CalendarDays}
          highlightColor="indigo"
          onClick={() => onNavigateRoute('/agent/visits')}
        />
      </div>

      {/* Lead Gatekeeper Alert Bar */}
      {pendingLeadsCount > 0 && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-100 text-amber-700">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold">
                {pendingLeadsCount} New Lead{pendingLeadsCount > 1 ? 's' : ''} in Gatekeeper Verification
              </h4>
              <p className="text-[11px] text-amber-800 mt-0.5">
                Admin moderation is verifying intent and anti-spam authenticity before revealing contact numbers.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigateRoute('/agent/leads')}
            className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold whitespace-nowrap self-start sm:self-center transition"
          >
            Inspect Lead Queue
          </button>
        </div>
      )}

      {/* Two Column Section: Recent Leads Pipeline & Upcoming Tours */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Leads */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-600" />
                <span>Recent Lead Inquiries</span>
              </h3>
              <button
                onClick={() => onNavigateRoute('/agent/leads')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <span>View All CRM</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {agentInquiries.slice(0, 4).map((inq) => (
                <div
                  key={inq.id}
                  className="p-3 rounded-xl border border-slate-100 hover:bg-slate-50 transition flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">
                        {inq.is_admin_approved ? inq.name : '•••••••• (Masked)'}
                      </span>
                      <StatusBadge status={inq.status} type="inquiry" size="sm" />
                    </div>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      {inq.property_title || inq.project_name || 'Marketplace Inquiry'}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    {inq.is_admin_approved ? (
                      <a
                        href={`tel:${inq.phone}`}
                        className="p-2 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 inline-flex items-center gap-1 text-xs font-medium"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Call</span>
                      </a>
                    ) : (
                      <span className="p-1.5 rounded-lg bg-slate-100 text-slate-400 inline-flex items-center gap-1 text-[10px] font-medium">
                        <Lock className="w-3 h-3" />
                        <span>Masked</span>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Scheduled Site Tours */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-blue-600" />
                <span>Upcoming Site Inspections</span>
              </h3>
              <button
                onClick={() => onNavigateRoute('/agent/visits')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <span>View Calendar</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {upcomingVisits.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">No walkthroughs scheduled currently.</p>
              ) : (
                upcomingVisits.slice(0, 3).map((v) => (
                  <div
                    key={v.id}
                    className="p-3 rounded-xl border border-slate-100 hover:bg-slate-50 transition space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{v.property_title}</h4>
                      <StatusBadge status={v.status} type="visit" size="sm" />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>👤 {v.user_name || 'Verified Client'}</span>
                      <span className="font-semibold text-slate-800">📅 {v.visit_date} ({v.time_slot})</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
