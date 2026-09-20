import React from 'react';
import { usePlatformStore } from '../../hooks/usePlatformStore';
import { StatCard } from '../common/StatCard';
import { StatusBadge } from '../common/StatusBadge';
import { 
  Shield, 
  Building2, 
  Users, 
  Briefcase, 
  Lock, 
  ShieldAlert, 
  CreditCard, 
  TrendingUp, 
  ArrowRight, 
  CheckCircle2, 
  Clock,
  History
} from 'lucide-react';

interface AdminOverviewViewProps {
  onNavigateRoute: (route: string) => void;
}

export const AdminOverviewView: React.FC<AdminOverviewViewProps> = ({ onNavigateRoute }) => {
  const { state } = usePlatformStore();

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

  const totalRevenue = state.payments.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="space-y-8">
      {/* Executive Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-blue-950 p-6 sm:p-8 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">Executive Console</span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-amber-400/20 text-amber-300 px-2 py-0.5 rounded-full border border-amber-400/30">
              <Shield className="w-3 h-3" />
              <span>Root Administrator</span>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            99 Hectares Platform Governance
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
            Centralized orchestration for multi-city listings, broker RERA accreditation, buyer identity gatekeeping, and financial transactions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-3 rounded-xl bg-white/10 backdrop-blur-xs border border-white/10 text-right">
            <span className="text-[10px] text-slate-400 block uppercase font-bold">Platform Gross GMV</span>
            <span className="text-xl font-black text-emerald-400">₹{totalRevenue.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Properties"
          value={state.properties.length}
          subtitle={`${state.properties.filter(p => p.status === 'ACTIVE').length} published active`}
          icon={Building2}
          highlightColor="blue"
          onClick={() => onNavigateRoute('/admin/properties')}
        />
        <StatCard
          title="Registered Users"
          value={state.users.length}
          subtitle="Buyers, agents & developers"
          icon={Users}
          highlightColor="indigo"
          onClick={() => onNavigateRoute('/admin/users')}
        />
        <StatCard
          title="Accredited Agencies"
          value={state.agents.length}
          subtitle={`${state.agents.filter(a => a.verification_status === 'VERIFIED').length} RERA approved`}
          icon={Briefcase}
          highlightColor="emerald"
          onClick={() => onNavigateRoute('/admin/agents')}
        />
        <StatCard
          title="Compliance Tickets"
          value={openReportsCount}
          subtitle="Open safety tickets"
          icon={ShieldAlert}
          highlightColor="rose"
          onClick={() => onNavigateRoute('/admin/reports')}
        />
      </div>

      {/* Moderation Queues Quick Actions Grid */}
      <div>
        <h3 className="text-base font-bold text-slate-900 mb-3">Live Moderation Queues</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Properties Queue */}
          <div
            onClick={() => onNavigateRoute('/admin/properties')}
            className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md hover:border-blue-300 transition cursor-pointer flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-xl bg-blue-50 text-blue-600">
                <Building2 className="w-5 h-5" />
              </span>
              <span className="text-xl font-black text-slate-900">{pendingPropertiesCount}</span>
            </div>
            <div className="mt-4">
              <h4 className="text-xs font-bold text-slate-900">Properties Awaiting Review</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">RERA registration & legal title deeds</p>
            </div>
          </div>

          {/* Lead Gatekeeper Queue */}
          <div
            onClick={() => onNavigateRoute('/admin/leads')}
            className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md hover:border-amber-300 transition cursor-pointer flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-xl bg-amber-50 text-amber-600">
                <Lock className="w-5 h-5" />
              </span>
              <span className="text-xl font-black text-slate-900">{pendingLeadsCount}</span>
            </div>
            <div className="mt-4">
              <h4 className="text-xs font-bold text-slate-900">Leads in Gatekeeper Queue</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Anti-spam buyer inquiry review</p>
            </div>
          </div>

          {/* Agent Accreditations */}
          <div
            onClick={() => onNavigateRoute('/admin/agents')}
            className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md hover:border-emerald-300 transition cursor-pointer flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                <Briefcase className="w-5 h-5" />
              </span>
              <span className="text-xl font-black text-slate-900">{pendingAgentsCount}</span>
            </div>
            <div className="mt-4">
              <h4 className="text-xs font-bold text-slate-900">Agency License Submissions</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Corporate verification & RERA IDs</p>
            </div>
          </div>

          {/* Safety & Fraud Reports */}
          <div
            onClick={() => onNavigateRoute('/admin/reports')}
            className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md hover:border-rose-300 transition cursor-pointer flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-xl bg-rose-50 text-rose-600">
                <ShieldAlert className="w-5 h-5" />
              </span>
              <span className="text-xl font-black text-slate-900">{openReportsCount}</span>
            </div>
            <div className="mt-4">
              <h4 className="text-xs font-bold text-slate-900">Trust & Safety Complaints</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Price mismatch & duplicate listings</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Platform Audit Logs */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <History className="w-4 h-4 text-blue-600" />
            <span>Recent Platform Interventions & Audit Trail</span>
          </h3>
          <button
            onClick={() => onNavigateRoute('/admin/logs')}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            <span>Full Audit Log</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="divide-y divide-slate-100 text-xs">
          {state.actionLogs.slice(0, 5).map((log) => (
            <div key={log.id} className="py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-[10px]">
                  {log.action}
                </span>
                <span className="text-slate-600 truncate">{log.details}</span>
              </div>
              <span className="text-[11px] text-slate-400 whitespace-nowrap">
                {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
