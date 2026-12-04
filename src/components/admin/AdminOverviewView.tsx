import React, { useEffect, useState, useMemo } from 'react';
import {
  Users,
  Building2,
  Clock,
  ShieldCheck,
  Zap,
  Lock,
  AlertTriangle,
  ArrowRight,
  ChevronRight,
  Calendar,
  CheckCircle2,
  HardHat,
  Sparkles,
  AlertCircle,
  MessageSquare,
} from 'lucide-react';
import {
  authService,
  adminUsersService,
  adminPropertiesService,
  adminAgentsService,
  adminBuildersService,
  adminInquiriesService,
  adminReportsService,
  amenitiesService,
  projectsService,
  PropertyResponse,
  AgentResponse,
  InquiryResponse,
  UserResponse,
  BuilderResponse,
  ReportResponse,
  ApiError,
} from '../../api';

interface AdminOverviewViewProps {
  onNavigateRoute: (route: string, params?: Record<string, string>) => void;
}

const formatAdminPrice = (price: string | number | null | undefined) => {
  const num = Number(price || 0);
  if (!num) return 'Price on Request';
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(1)} Lakh`;
  return `₹${num.toLocaleString('en-IN')}`;
};

const isApprovedStatus = (status: string) =>
  ['ACTIVE', 'PUBLISHED', 'APPROVED'].includes((status || '').toUpperCase());

const isPendingStatus = (status: string) =>
  ['PENDING', 'PENDING_VERIFICATION', 'PENDING_APPROVAL', 'UNDER_REVIEW', 'DRAFT'].includes(
    (status || '').toUpperCase()
  );

export const AdminOverviewView: React.FC<AdminOverviewViewProps> = ({ onNavigateRoute }) => {
  const [approvalTab, setApprovalTab] = useState<'properties' | 'agents' | 'leads'>('properties');
  const [meUser, setMeUser] = useState<UserResponse | null>(null);
  const [allUsers, setAllUsers] = useState<UserResponse[]>([]);
  const [allProperties, setAllProperties] = useState<PropertyResponse[]>([]);
  const [allBuilders, setAllBuilders] = useState<BuilderResponse[]>([]);
  const [allAgents, setAllAgents] = useState<AgentResponse[]>([]);
  const [allInquiries, setAllInquiries] = useState<InquiryResponse[]>([]);
  const [allReports, setAllReports] = useState<ReportResponse[]>([]);
  const [amenitiesCount, setAmenitiesCount] = useState(0);
  const [projectsCount, setProjectsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadAdminOverview = async () => {
      setLoading(true);
      setError(null);
      try {
        const [
          meRes,
          usersRes,
          propsRes,
          buildersRes,
          agentsRes,
          inquiriesRes,
          reportsRes,
          amenitiesRes,
          projectsRes,
        ] = await Promise.allSettled([
          authService.me(),
          adminUsersService.listAll(),
          adminPropertiesService.listAll(),
          adminBuildersService.listAll(),
          adminAgentsService.listAll(),
          adminInquiriesService.listAll(),
          adminReportsService.list({ page: 1, page_size: 100 }),
          amenitiesService.list(),
          projectsService.list({ page: 1, page_size: 1 }),
        ]);

        if (!active) return;
        if (meRes.status === 'fulfilled' && meRes.value.data) setMeUser(meRes.value.data);
        if (usersRes.status === 'fulfilled') setAllUsers(usersRes.value);
        if (propsRes.status === 'fulfilled') setAllProperties(propsRes.value);
        if (buildersRes.status === 'fulfilled') setAllBuilders(buildersRes.value);
        if (agentsRes.status === 'fulfilled') setAllAgents(agentsRes.value);
        if (inquiriesRes.status === 'fulfilled') setAllInquiries(inquiriesRes.value);
        if (reportsRes.status === 'fulfilled' && Array.isArray(reportsRes.value.data)) {
          setAllReports(reportsRes.value.data);
        }
        if (amenitiesRes.status === 'fulfilled' && Array.isArray(amenitiesRes.value.data)) {
          setAmenitiesCount(amenitiesRes.value.data.length);
        }
        if (projectsRes.status === 'fulfilled') {
          setProjectsCount(projectsRes.value.total ?? projectsRes.value.data?.length ?? 0);
        }
      } catch (err) {
        if (active) setError(err instanceof ApiError ? err.message : 'Failed to load admin overview.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadAdminOverview();
    return () => {
      active = false;
    };
  }, []);

  // Derived real metrics from backend records
  const totalProperties = allProperties.length;
  const approvedPropertiesCount = allProperties.filter((p) => isApprovedStatus(p.status)).length;
  const pendingPropRows = allProperties.filter((p) => isPendingStatus(p.status));
  const pendingPropsCount = pendingPropRows.length;
  const rejectedPropsCount = allProperties.filter(
    (p) => (p.status || '').toUpperCase() === 'REJECTED'
  ).length;

  const totalBuilders = allBuilders.length;
  const totalAgents = allAgents.length;
  const verifiedAgentsCount = allAgents.filter((a) => a.verification_status === 'VERIFIED').length;
  const pendingAgentRows = allAgents.filter((a) => a.verification_status === 'PENDING');
  const pendingAgentsCount = pendingAgentRows.length;

  const totalCustomers = allUsers.filter((u) => {
    const r = (u.role || '').toLowerCase();
    return r === 'buyer' || r === 'user' || r === 'owner';
  }).length;

  const totalLeadsCount = allInquiries.length;
  const pendingLeadRows = allInquiries.filter((i) => !i.is_admin_approved);
  const pendingLeadsCount = pendingLeadRows.length;
  const openReportsCount = allReports.filter((r) => (r.status || '').toUpperCase() === 'OPEN').length;

  // Property type distribution for real dynamic donut
  const typeBuckets = useMemo(() => {
    const apt = allProperties.filter((p) => p.property_type?.toLowerCase() === 'apartment').length;
    const villa = allProperties.filter((p) => p.property_type?.toLowerCase() === 'villa').length;
    const house = allProperties.filter((p) => p.property_type?.toLowerCase() === 'house').length;
    const plot = allProperties.filter((p) => p.property_type?.toLowerCase() === 'plot').length;
    const comm = allProperties.filter((p) => p.property_type?.toLowerCase() === 'commercial').length;
    const other = Math.max(0, totalProperties - apt - villa - house - plot - comm);
    const items = [
      { label: 'Apartments', count: apt, color: '#2563EB', dot: 'bg-blue-600' },
      { label: 'Villas', count: villa, color: '#06B6D4', dot: 'bg-cyan-500' },
      { label: 'Houses', count: house, color: '#10B981', dot: 'bg-emerald-500' },
      { label: 'Plots', count: plot, color: '#F59E0B', dot: 'bg-amber-500' },
      { label: 'Commercial', count: comm, color: '#8B5CF6', dot: 'bg-purple-500' },
      { label: 'Others', count: other, color: '#64748B', dot: 'bg-slate-500' },
    ];
    const circ = 2 * Math.PI * 38;
    let offset = 0;
    return items.map((item) => {
      const len = totalProperties > 0 ? (item.count / totalProperties) * circ : 0;
      const slice = {
        ...item,
        pct: totalProperties > 0 ? `${Math.round((item.count / totalProperties) * 100)}%` : '0%',
        dashArray: `${len.toFixed(1)} ${(circ - len).toFixed(1)}`,
        dashOffset: (-offset).toFixed(1),
      };
      offset += len;
      return slice;
    });
  }, [allProperties, totalProperties]);

  // Pending Approvals table rows
  const pendingPropertiesTable = pendingPropRows.slice(0, 6).map((p, idx) => ({
    id: p.id,
    num: idx + 1,
    title: p.title,
    location: [p.locality?.name, p.city?.name].filter(Boolean).join(', ') || p.address || 'India',
    type: (p.property_type || 'Property').replace(/^./, (c) => c.toUpperCase()),
    price: formatAdminPrice(p.price),
    submitted: new Date(p.created_at).toLocaleDateString(),
    status: p.status,
    image:
      p.media?.[0]?.url ||
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=200&auto=format&fit=crop&q=80',
  }));

  const pendingAgentsTable = pendingAgentRows.slice(0, 6).map((ag, idx) => ({
    id: ag.id,
    num: idx + 1,
    title: ag.agency_name || ag.company_name || `Agent #${ag.id}`,
    location: ag.email || ag.phone || 'Brokerage',
    type: 'Agency',
    price: ag.rera_registration_number || 'RERA Pending',
    submitted: new Date(ag.created_at).toLocaleDateString(),
    status: ag.verification_status,
    image:
      ag.profile_image ||
      'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&auto=format&fit=crop&q=80',
  }));

  const pendingLeadsTable = pendingLeadRows.slice(0, 6).map((inq, idx) => ({
    id: inq.id,
    num: idx + 1,
    title: inq.name || `Lead #${inq.id}`,
    location: inq.property?.title || inq.message || 'Buyer Inquiry',
    type: 'Inquiry',
    price: inq.source || 'web',
    submitted: new Date(inq.created_at).toLocaleDateString(),
    status: inq.is_admin_approved ? 'Approved' : 'Pending',
    image:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  }));

  const activeTableItems =
    approvalTab === 'properties'
      ? pendingPropertiesTable
      : approvalTab === 'agents'
      ? pendingAgentsTable
      : pendingLeadsTable;

  // Real chronological activity derived from live DB records
  const recentActivity = useMemo(() => {
    const events: {
      id: string;
      title: string;
      subtitle: string;
      time: string;
      ts: number;
      icon: 'prop' | 'lead' | 'agent' | 'report';
    }[] = [];

    for (const p of allProperties.slice(0, 6)) {
      events.push({
        id: `p-${p.id}`,
        title: `Property ${p.status.toLowerCase()}`,
        subtitle: `${p.title} · ${p.city?.name || 'India'}`,
        time: new Date(p.updated_at || p.created_at).toLocaleDateString(),
        ts: new Date(p.updated_at || p.created_at).getTime(),
        icon: 'prop',
      });
    }
    for (const inq of allInquiries.slice(0, 5)) {
      events.push({
        id: `i-${inq.id}`,
        title: inq.is_admin_approved ? 'Inquiry approved' : 'New inquiry received',
        subtitle: inq.property?.title || `Inquiry #99H-INQ-${inq.id}`,
        time: new Date(inq.created_at).toLocaleDateString(),
        ts: new Date(inq.created_at).getTime(),
        icon: 'lead',
      });
    }
    for (const rep of allReports.slice(0, 4)) {
      events.push({
        id: `r-${rep.id}`,
        title: `Complaint ${rep.status.toLowerCase()}`,
        subtitle: rep.reason,
        time: new Date(rep.created_at).toLocaleDateString(),
        ts: new Date(rep.created_at).getTime(),
        icon: 'report',
      });
    }
    return events.sort((a, b) => b.ts - a.ts).slice(0, 5);
  }, [allProperties, allInquiries, allReports]);

  const adminFirstName = meUser?.full_name?.split(' ')[0] || 'Admin';

  return (
    <div className="space-y-6">
      {/* 1. Hero Greeting Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0C1A30] via-[#102240] to-[#1A365D] text-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="max-w-xl space-y-2">
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-bold tracking-widest text-slate-300 uppercase">
                ADMIN DASHBOARD
              </span>
              <span className="text-slate-400 text-xs">•</span>
              <div className="flex items-center gap-1.5 text-xs text-slate-300">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>
                  {new Date().toLocaleDateString('en-US', {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
                <span className="text-slate-500">|</span>
                <span className="text-emerald-300 text-[11px] font-semibold">Live Database Metrics</span>
              </div>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
              Welcome back, {adminFirstName}
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              Live database overview across all {totalProperties} properties, {totalBuilders} builders, {totalAgents} agents, {totalCustomers} customers, and {totalLeadsCount} inquiries.
            </p>
          </div>

          <div className="hidden lg:flex items-center gap-6">
            <div className="relative rounded-xl overflow-hidden shadow-lg border border-white/10 w-80 h-28">
              <img
                src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&auto=format&fit=crop&q=80"
                alt="Skyline"
                className="w-full h-full object-cover brightness-75"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex flex-col justify-end p-3">
                <p className="font-serif italic text-xs text-amber-200 leading-tight">
                  “Better Properties
                  <br />
                  Stronger Communities
                  <br />A Smarter Tomorrow”
                </p>
                <div className="w-8 h-0.5 bg-amber-400 mt-1" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 2. Top KPI Metric Cards (100% Live Database Counts) */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={() => onNavigateRoute('/admin/properties')}
            className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:border-blue-300 transition flex items-center justify-between text-left cursor-pointer"
          >
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-500">Total Properties</p>
              <p className="text-2xl font-bold text-slate-900">
                {loading ? '—' : totalProperties.toLocaleString()}
              </p>
              <p className="text-[11px] font-semibold text-blue-600">
                Across all statuses ({rejectedPropsCount} rejected)
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Building2 className="w-6 h-6" />
            </div>
          </button>

          <button
            onClick={() => onNavigateRoute('/admin/properties')}
            className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:border-emerald-300 transition flex items-center justify-between text-left cursor-pointer"
          >
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-500">Approved Properties</p>
              <p className="text-2xl font-bold text-slate-900">
                {loading ? '—' : approvedPropertiesCount.toLocaleString()}
              </p>
              <p className="text-[11px] font-semibold text-emerald-600">
                Live on public website
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          </button>

          <button
            onClick={() => onNavigateRoute('/admin/property-approval')}
            className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:border-amber-300 transition flex items-center justify-between text-left cursor-pointer"
          >
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-500">Pending Approvals</p>
              <p className="text-2xl font-bold text-slate-900">
                {loading ? '—' : pendingPropsCount.toLocaleString()}
              </p>
              <p className="text-[11px] font-semibold text-amber-600">
                Awaiting verification
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
          </button>

          <button
            onClick={() => onNavigateRoute('/admin/builders')}
            className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:border-purple-300 transition flex items-center justify-between text-left cursor-pointer"
          >
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-500">Total Builders</p>
              <p className="text-2xl font-bold text-slate-900">
                {loading ? '—' : totalBuilders.toLocaleString()}
              </p>
              <p className="text-[11px] font-semibold text-purple-600">
                {projectsCount} developer projects
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <HardHat className="w-6 h-6" />
            </div>
          </button>
        </div>

        {/* Row 2: 6 Secondary KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <button
            onClick={() => onNavigateRoute('/admin/agents')}
            className="bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-xs space-y-1 text-left hover:border-blue-300 transition cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-500">Total Agents</span>
              <ShieldCheck className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-lg font-bold text-slate-900">{loading ? '—' : totalAgents}</p>
            <p className="text-[10px] font-semibold text-emerald-600">
              {verifiedAgentsCount} verified · {pendingAgentsCount} pending
            </p>
          </button>

          <button
            onClick={() => onNavigateRoute('/admin/users')}
            className="bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-xs space-y-1 text-left hover:border-blue-300 transition cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-500">Total Customers</span>
              <Users className="w-4 h-4 text-indigo-600" />
            </div>
            <p className="text-lg font-bold text-slate-900">{loading ? '—' : totalCustomers}</p>
            <p className="text-[10px] font-semibold text-slate-500">
              of {allUsers.length} total accounts
            </p>
          </button>

          <button
            onClick={() => onNavigateRoute('/admin/inquiries')}
            className="bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-xs space-y-1 text-left hover:border-blue-300 transition cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-500">Total Inquiries</span>
              <MessageSquare className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-lg font-bold text-slate-900">{loading ? '—' : totalLeadsCount}</p>
            <p className="text-[10px] font-semibold text-emerald-600">Website leads</p>
          </button>

          <button
            onClick={() => onNavigateRoute('/admin/leads')}
            className="bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-xs space-y-1 text-left hover:border-amber-300 transition cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-500">Pending Inquiries</span>
              <Lock className="w-4 h-4 text-amber-600" />
            </div>
            <p className="text-lg font-bold text-slate-900">{loading ? '—' : pendingLeadsCount}</p>
            <p className="text-[10px] font-semibold text-amber-600">Gatekeeper queue</p>
          </button>

          <button
            onClick={() => onNavigateRoute('/admin/reports')}
            className="bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-xs space-y-1 text-left hover:border-rose-300 transition cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-500">Open Complaints</span>
              <AlertTriangle className="w-4 h-4 text-rose-500" />
            </div>
            <p className="text-lg font-bold text-slate-900">{loading ? '—' : openReportsCount}</p>
            <p className="text-[10px] font-semibold text-rose-500">
              {allReports.length} total reports
            </p>
          </button>

          <button
            onClick={() => onNavigateRoute('/admin/amenities')}
            className="bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-xs space-y-1 text-left hover:border-blue-300 transition cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-500">Amenities</span>
              <Sparkles className="w-4 h-4 text-purple-600" />
            </div>
            <p className="text-lg font-bold text-slate-900">{loading ? '—' : amenitiesCount}</p>
            <p className="text-[10px] font-semibold text-purple-600">Master catalog</p>
          </button>
        </div>
      </div>

      {/* 3. Middle Row: Moderation Breakdown + Real Property Distribution Donut + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Inventory Status Breakdown (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Inventory &amp; Directory Summary</h3>
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
              Real-time DB Sync
            </span>
          </div>

          <div className="space-y-3 text-xs">
            {[
              {
                label: 'Approved / Active Listings',
                val: approvedPropertiesCount,
                total: Math.max(1, totalProperties),
                bar: 'bg-emerald-500',
              },
              {
                label: 'Verified Real Estate Builders',
                val: allBuilders.filter((b) => b.verification_status === 'VERIFIED').length,
                total: Math.max(1, totalBuilders),
                bar: 'bg-blue-600',
              },
              {
                label: 'Verified Brokerage Agents',
                val: verifiedAgentsCount,
                total: Math.max(1, totalAgents),
                bar: 'bg-purple-600',
              },
              {
                label: 'Approved Customer Inquiries',
                val: allInquiries.filter((i) => i.is_admin_approved).length,
                total: Math.max(1, totalLeadsCount),
                bar: 'bg-amber-500',
              },
            ].map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex justify-between font-medium">
                  <span className="text-slate-600">{row.label}</span>
                  <span className="font-bold text-slate-900">
                    {loading ? '—' : `${row.val} / ${row.total === 1 && row.val === 0 ? 0 : row.total}`}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${row.bar} transition-all`}
                    style={{ width: `${Math.min(100, Math.round((row.val / row.total) * 100))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Real Property Type Distribution Donut (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
          <h3 className="text-sm font-bold text-slate-900 mb-2">Property Type Distribution</h3>

          <div className="flex items-center gap-4 my-auto">
            <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle cx="50" cy="50" r="38" fill="none" stroke="#F1F5F9" strokeWidth="12" />
                {typeBuckets.map((b) =>
                  b.count > 0 ? (
                    <circle
                      key={b.label}
                      cx="50"
                      cy="50"
                      r="38"
                      fill="none"
                      stroke={b.color}
                      strokeWidth="12"
                      strokeDasharray={b.dashArray}
                      strokeDashoffset={b.dashOffset}
                    />
                  ) : null
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xl font-black text-slate-900 leading-tight">
                  {loading ? '—' : totalProperties.toLocaleString()}
                </span>
                <span className="text-[9px] text-slate-400 font-medium">Total Properties</span>
              </div>
            </div>

            <div className="space-y-1 text-xs flex-1">
              {typeBuckets.map((b) => (
                <div key={b.label} className="flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${b.dot}`} /> {b.label}
                  </span>
                  <span className="font-bold text-slate-700">
                    {b.pct} <span className="text-slate-400 font-normal">{b.count}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions (3 cols) */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3 flex flex-col justify-between">
          <h3 className="text-sm font-bold text-slate-900">Quick Actions</h3>

          <div className="space-y-2.5">
            <button
              onClick={() => onNavigateRoute('/admin/property-approval')}
              className="w-full p-3 rounded-xl bg-blue-50/60 hover:bg-blue-100 border border-blue-100 flex items-center justify-between text-left transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Property Approval</p>
                  <p className="text-[10px] text-slate-500">{pendingPropsCount} pending review</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              onClick={() => onNavigateRoute('/admin/builders')}
              className="w-full p-3 rounded-xl bg-emerald-50/60 hover:bg-emerald-100 border border-emerald-100 flex items-center justify-between text-left transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <HardHat className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Manage Builders</p>
                  <p className="text-[10px] text-slate-500">{totalBuilders} developer profiles</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              onClick={() => onNavigateRoute('/admin/inquiries')}
              className="w-full p-3 rounded-xl bg-purple-50/60 hover:bg-purple-100 border border-purple-100 flex items-center justify-between text-left transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-600 text-white flex items-center justify-center shrink-0">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Inquiries &amp; Leads</p>
                  <p className="text-[10px] text-slate-500">{totalLeadsCount} website inquiries</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              onClick={() => onNavigateRoute('/admin/amenities')}
              className="w-full p-3 rounded-xl bg-amber-50/60 hover:bg-amber-100 border border-amber-100 flex items-center justify-between text-left transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-600 text-white flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Amenities Catalog</p>
                  <p className="text-[10px] text-slate-500">{amenitiesCount} platform amenities</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </div>
      </div>

      {/* 4. Bottom Row: Pending Moderation Queue + Recent Platform Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Moderation Queues</h3>
            <button
              onClick={() =>
                onNavigateRoute(
                  approvalTab === 'properties'
                    ? '/admin/property-approval'
                    : approvalTab === 'agents'
                    ? '/admin/agent-verification'
                    : '/admin/leads'
                )
              }
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
            >
              <span>Open Full Queue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
            <button
              onClick={() => setApprovalTab('properties')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                approvalTab === 'properties'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Pending Properties ({pendingPropsCount})
            </button>
            <button
              onClick={() => setApprovalTab('agents')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                approvalTab === 'agents'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Pending Agents ({pendingAgentsCount})
            </button>
            <button
              onClick={() => setApprovalTab('leads')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                approvalTab === 'leads'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Pending Leads ({pendingLeadsCount})
            </button>
          </div>

          {activeTableItems.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              All items in this moderation queue have been reviewed.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 font-semibold text-[11px]">
                    <th className="pb-3 font-medium w-8">#</th>
                    <th className="pb-3 font-medium">Item</th>
                    <th className="pb-3 font-medium">Details</th>
                    <th className="pb-3 font-medium">Submitted</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeTableItems.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 text-slate-400 font-medium">{item.num}</td>
                      <td className="py-3 pr-2">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-9 h-9 rounded-lg object-cover shrink-0"
                          />
                          <p className="font-bold text-slate-900 text-xs line-clamp-1">{item.title}</p>
                        </div>
                      </td>
                      <td className="py-3 px-2 text-slate-600 text-xs line-clamp-1">{item.location}</td>
                      <td className="py-3 px-2 text-slate-500 text-[11px]">{item.submitted}</td>
                      <td className="py-3 px-2">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          {item.status}
                        </span>
                      </td>
                      <td className="py-3 pl-2 text-right">
                        <button
                          onClick={() =>
                            onNavigateRoute(
                              approvalTab === 'properties'
                                ? '/admin/property-approval'
                                : approvalTab === 'agents'
                                ? '/admin/agent-verification'
                                : '/admin/leads'
                            )
                          }
                          className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs transition cursor-pointer"
                        >
                          Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Live Recent Activity Feed (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Recent Database Activity</h3>
            <button
              onClick={() => onNavigateRoute('/admin/logs')}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-3 text-xs divide-y divide-slate-100">
            {recentActivity.length === 0 ? (
              <p className="text-slate-500 py-6 text-center">No recent events yet.</p>
            ) : (
              recentActivity.map((ev) => (
                <div key={ev.id} className="pt-2.5 first:pt-0 flex items-start gap-3">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                      ev.icon === 'prop'
                        ? 'bg-blue-50 text-blue-600'
                        : ev.icon === 'lead'
                        ? 'bg-emerald-50 text-emerald-600'
                        : 'bg-rose-50 text-rose-600'
                    }`}
                  >
                    {ev.icon === 'prop' ? (
                      <Building2 className="w-3.5 h-3.5" />
                    ) : ev.icon === 'lead' ? (
                      <Zap className="w-3.5 h-3.5" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-800 text-xs capitalize">{ev.title}</p>
                    <p className="text-[11px] text-slate-500 truncate">{ev.subtitle}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{ev.time}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
