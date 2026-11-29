import React, { useEffect, useState } from 'react';
import { 
  Users, 
  UserCheck, 
  Building2, 
  Clock, 
  ShieldCheck, 
  UserPlus, 
  Zap, 
  Lock, 
  AlertTriangle, 
  Receipt, 
  ArrowRight, 
  MoreHorizontal, 
  ChevronRight, 
  Calendar, 
  CheckCircle2, 
  TrendingUp, 
  Layers, 
  FileText,
  Shield,
  HelpCircle,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import {
  authService,
  adminUsersService,
  adminPropertiesService,
  adminAgentsService,
  adminInquiriesService,
  adminReportsService,
  PropertyResponse,
  AgentResponse,
  InquiryResponse,
  UserResponse,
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

export const AdminOverviewView: React.FC<AdminOverviewViewProps> = ({
  onNavigateRoute,
}) => {
  const [approvalTab, setApprovalTab] = useState<'properties' | 'agents' | 'leads'>('properties');
  const [meUser, setMeUser] = useState<UserResponse | null>(null);
  const [totalUsers, setTotalUsers] = useState(0);
  const [activeUsers, setActiveUsers] = useState(0);
  const [totalProperties, setTotalProperties] = useState(0);
  const [pendingPropsCount, setPendingPropsCount] = useState(0);
  const [verifiedAgentsCount, setVerifiedAgentsCount] = useState(0);
  const [pendingAgentsCount, setPendingAgentsCount] = useState(0);
  const [totalLeadsCount, setTotalLeadsCount] = useState(0);
  const [pendingLeadsCount, setPendingLeadsCount] = useState(0);
  const [openReportsCount, setOpenReportsCount] = useState(0);

  const [allSampleProps, setAllSampleProps] = useState<PropertyResponse[]>([]);
  const [pendingPropRows, setPendingPropRows] = useState<PropertyResponse[]>([]);
  const [pendingAgentRows, setPendingAgentRows] = useState<AgentResponse[]>([]);
  const [pendingLeadRows, setPendingLeadRows] = useState<InquiryResponse[]>([]);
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
          uAllRes,
          uActRes,
          pAllRes,
          pPendRes,
          aVerRes,
          aPendRes,
          iAllRes,
          iPendRes,
          rOpenRes,
        ] = await Promise.allSettled([
          authService.me(),
          adminUsersService.list({ page: 1, page_size: 1 }),
          adminUsersService.list({ is_active: true, page: 1, page_size: 1 }),
          adminPropertiesService.list({ page: 1, page_size: 100 }),
          adminPropertiesService.list({ status: 'PENDING_VERIFICATION', page: 1, page_size: 5 }),
          adminAgentsService.list({ verification_status: 'VERIFIED', page: 1, page_size: 1 }),
          adminAgentsService.list({ verification_status: 'PENDING', page: 1, page_size: 5 }),
          adminInquiriesService.list({ page: 1, page_size: 1 }),
          adminInquiriesService.list({ is_admin_approved: false, page: 1, page_size: 5 }),
          adminReportsService.list({ status: 'OPEN', page: 1, page_size: 1 }),
        ]);

        if (!active) return;
        if (meRes.status === 'fulfilled' && meRes.value.data) setMeUser(meRes.value.data);
        if (uAllRes.status === 'fulfilled') setTotalUsers(uAllRes.value.total ?? 0);
        if (uActRes.status === 'fulfilled') setActiveUsers(uActRes.value.total ?? 0);
        if (pAllRes.status === 'fulfilled') {
          setTotalProperties(pAllRes.value.total ?? 0);
          setAllSampleProps(Array.isArray(pAllRes.value.data) ? pAllRes.value.data : []);
        }
        if (pPendRes.status === 'fulfilled') {
          setPendingPropsCount(pPendRes.value.total ?? 0);
          setPendingPropRows(Array.isArray(pPendRes.value.data) ? pPendRes.value.data : []);
        }
        if (aVerRes.status === 'fulfilled') setVerifiedAgentsCount(aVerRes.value.total ?? 0);
        if (aPendRes.status === 'fulfilled') {
          setPendingAgentsCount(aPendRes.value.total ?? 0);
          setPendingAgentRows(Array.isArray(aPendRes.value.data) ? aPendRes.value.data : []);
        }
        if (iAllRes.status === 'fulfilled') setTotalLeadsCount(iAllRes.value.total ?? 0);
        if (iPendRes.status === 'fulfilled') {
          setPendingLeadsCount(iPendRes.value.total ?? 0);
          setPendingLeadRows(Array.isArray(iPendRes.value.data) ? iPendRes.value.data : []);
        }
        if (rOpenRes.status === 'fulfilled') setOpenReportsCount(rOpenRes.value.total ?? 0);
      } catch (err) {
        if (active) setError(err instanceof ApiError ? err.message : 'Failed to load admin overview.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadAdminOverview();
    return () => { active = false; };
  }, []);

  const pendingProperties = pendingPropRows.map((p, idx) => ({
    id: p.id,
    num: idx + 1,
    title: p.title,
    location: [p.locality?.name, p.city?.name].filter(Boolean).join(', ') || p.address || 'India',
    type: (p.property_type || 'Property').replace(/^./, (c) => c.toUpperCase()),
    price: formatAdminPrice(p.price),
    submitted: new Date(p.created_at).toLocaleDateString(),
    status: p.status,
    image: p.media?.[0]?.url || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=200&auto=format&fit=crop&q=80',
  }));

  const pendingAgents = pendingAgentRows.map((ag, idx) => ({
    id: ag.id,
    num: idx + 1,
    title: ag.agency_name || ag.company_name || `Agent #${ag.id}`,
    location: ag.email || ag.phone || 'Brokerage',
    type: 'Agency',
    price: ag.rera_registration_number || 'RERA Pending',
    submitted: new Date(ag.created_at).toLocaleDateString(),
    status: ag.verification_status,
    image: ag.profile_image || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&auto=format&fit=crop&q=80',
  }));

  const pendingLeads = pendingLeadRows.map((inq, idx) => ({
    id: inq.id,
    num: idx + 1,
    title: inq.name || `Lead #${inq.id}`,
    location: inq.property?.title || inq.message || 'Buyer Inquiry',
    type: 'Inquiry',
    price: inq.source || 'Portal',
    submitted: new Date(inq.created_at).toLocaleDateString(),
    status: inq.is_admin_approved ? 'Approved' : 'Pending',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  }));

  const activeTableItems = approvalTab === 'properties' ? pendingProperties : approvalTab === 'agents' ? pendingAgents : pendingLeads;

  const adminFirstName = meUser?.full_name?.split(' ')[0] || 'Admin';
  const aptCount = allSampleProps.filter((p) => p.property_type?.toLowerCase() === 'apartment').length;
  const villaCount = allSampleProps.filter((p) => p.property_type?.toLowerCase() === 'villa').length;
  const houseCount = allSampleProps.filter((p) => p.property_type?.toLowerCase() === 'house').length;
  const plotCount = allSampleProps.filter((p) => p.property_type?.toLowerCase() === 'plot').length;
  const commCount = allSampleProps.filter((p) => p.property_type?.toLowerCase() === 'commercial').length;
  const otherCount = Math.max(0, allSampleProps.length - aptCount - villaCount - houseCount - plotCount - commCount);
  const typePct = (n: number) => (allSampleProps.length ? `${Math.round((n / allSampleProps.length) * 100)}%` : '0%');

  return (
    <div className="space-y-6">
      {/* 1. Hero Greeting Banner matching Admin reference image */}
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
                <span>{new Date().toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span>
                <span className="text-slate-500">|</span>
                <span className="text-slate-400 text-[11px]">Live Platform Data</span>
              </div>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
              Good morning, {adminFirstName}
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              Here’s what’s happening on your platform today.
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
                  “Better Properties<br />Stronger Communities<br />A Smarter Tomorrow”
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

      {/* 2. Top 10 KPI Metric Cards (Row 1: 4 cards + Row 2: 6 cards) */}
      <div className="space-y-4">
        {/* Row 1: 4 Major KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Total Users */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-500">Total Users</p>
              <p className="text-2xl font-bold text-slate-900">{loading ? '—' : totalUsers.toLocaleString()}</p>
              <p className="text-[11px] font-semibold text-slate-500">
                Registered platform accounts
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
          </div>

          {/* Card 2: Active Users */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-500">Active Users</p>
              <p className="text-2xl font-bold text-slate-900">{loading ? '—' : activeUsers.toLocaleString()}</p>
              <p className="text-[11px] font-semibold text-emerald-600">
                Enabled user accounts
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <UserCheck className="w-6 h-6" />
            </div>
          </div>

          {/* Card 3: Total Properties */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-500">Total Properties</p>
              <p className="text-2xl font-bold text-slate-900">{loading ? '—' : totalProperties.toLocaleString()}</p>
              <p className="text-[11px] font-semibold text-blue-600">
                Total marketplace inventory
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Building2 className="w-6 h-6" />
            </div>
          </div>

          {/* Card 4: Pending Properties */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-500">Pending Properties</p>
              <p className="text-2xl font-bold text-slate-900">{loading ? '—' : pendingPropsCount.toLocaleString()}</p>
              <p className="text-[11px] font-semibold text-amber-600">
                Awaiting verification
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Row 2: 6 Secondary KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {/* Card 5: Verified Agents */}
          <div className="bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-500">Verified Agents</span>
              <ShieldCheck className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-lg font-bold text-slate-900">{loading ? '—' : verifiedAgentsCount}</p>
            <p className="text-[10px] font-semibold text-emerald-600">Accredited brokers</p>
          </div>

          {/* Card 6: Pending Agent Verification */}
          <div className="bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-500">Pending Agent Verif.</span>
              <Users className="w-4 h-4 text-purple-600" />
            </div>
            <p className="text-lg font-bold text-slate-900">{loading ? '—' : pendingAgentsCount}</p>
            <p className="text-[10px] font-semibold text-amber-600">Pending queue</p>
          </div>

          {/* Card 7: New Leads */}
          <div className="bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-500">Total Leads</span>
              <Zap className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-lg font-bold text-slate-900">{loading ? '—' : totalLeadsCount}</p>
            <p className="text-[10px] font-semibold text-emerald-600">Buyer inquiries</p>
          </div>

          {/* Card 8: Pending Lead Approvals */}
          <div className="bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-500">Pending Lead Appr.</span>
              <Lock className="w-4 h-4 text-amber-600" />
            </div>
            <p className="text-lg font-bold text-slate-900">{loading ? '—' : pendingLeadsCount}</p>
            <p className="text-[10px] font-semibold text-amber-600">Gatekeeper queue</p>
          </div>

          {/* Card 9: Open Complaints */}
          <div className="bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-500">Open Complaints</span>
              <AlertTriangle className="w-4 h-4 text-rose-500" />
            </div>
            <p className="text-lg font-bold text-slate-900">{loading ? '—' : openReportsCount}</p>
            <p className="text-[10px] font-semibold text-rose-500">Open reports</p>
          </div>

          {/* Card 10: Revenue (This Month) */}
          <div className="bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-500">Revenue (Month)</span>
              <Receipt className="w-4 h-4 text-purple-600" />
            </div>
            <p className="text-lg font-bold text-slate-900">N/A</p>
            <p className="text-[10px] font-semibold text-emerald-600">↑ 22% from last month</p>
          </div>
        </div>
      </div>

      {/* 3. Middle Row: Platform Growth Chart (5 cols) + Property Distribution (4 cols) + Quick Actions (3 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Platform Growth Multi-Line Chart (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900">Platform Growth</h3>
            <span className="text-xs text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">Last 6 Months ▾</span>
          </div>

          <div className="flex items-center gap-3 text-xs mb-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
              <span className="text-slate-600 text-[11px]">Users</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="text-slate-600 text-[11px]">Properties</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-600" />
              <span className="text-slate-600 text-[11px]">Leads</span>
            </div>
          </div>

          {/* SVG Line Chart */}
          <div className="h-44 w-full relative flex items-end">
            <svg viewBox="0 0 400 160" className="w-full h-full overflow-visible">
              {/* Grid lines */}
              <line x1="30" y1="20" x2="390" y2="20" stroke="#F1F5F9" strokeWidth="1" />
              <line x1="30" y1="55" x2="390" y2="55" stroke="#F1F5F9" strokeWidth="1" />
              <line x1="30" y1="90" x2="390" y2="90" stroke="#F1F5F9" strokeWidth="1" />
              <line x1="30" y1="125" x2="390" y2="125" stroke="#F1F5F9" strokeWidth="1" />

              {/* Y Axis Labels */}
              <text x="5" y="24" fontSize="8" fill="#94A3B8">2,500</text>
              <text x="5" y="59" fontSize="8" fill="#94A3B8">2,000</text>
              <text x="5" y="94" fontSize="8" fill="#94A3B8">1,500</text>
              <text x="5" y="129" fontSize="8" fill="#94A3B8">1,000</text>
              <text x="12" y="155" fontSize="8" fill="#94A3B8">0</text>

              {/* Blue Line: Users */}
              <path
                d="M 50 120 L 115 105 L 180 90 L 245 80 L 310 70 L 375 50"
                fill="none"
                stroke="#2563EB"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="50" cy="120" r="3" fill="#2563EB" />
              <circle cx="115" cy="105" r="3" fill="#2563EB" />
              <circle cx="180" cy="90" r="3" fill="#2563EB" />
              <circle cx="245" cy="80" r="3" fill="#2563EB" />
              <circle cx="310" cy="70" r="3" fill="#2563EB" />
              <circle cx="375" cy="50" r="3" fill="#2563EB" />

              {/* Green Line: Properties */}
              <path
                d="M 50 140 L 115 130 L 180 115 L 245 105 L 310 95 L 375 75"
                fill="none"
                stroke="#10B981"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="50" cy="140" r="3" fill="#10B981" />
              <circle cx="115" cy="130" r="3" fill="#10B981" />
              <circle cx="180" cy="115" r="3" fill="#10B981" />
              <circle cx="245" cy="105" r="3" fill="#10B981" />
              <circle cx="310" cy="95" r="3" fill="#10B981" />
              <circle cx="375" cy="75" r="3" fill="#10B981" />

              {/* Purple Line: Leads */}
              <path
                d="M 50 148 L 115 142 L 180 135 L 245 125 L 310 110 L 375 88"
                fill="none"
                stroke="#8B5CF6"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="50" cy="148" r="3" fill="#8B5CF6" />
              <circle cx="115" cy="142" r="3" fill="#8B5CF6" />
              <circle cx="180" cy="135" r="3" fill="#8B5CF6" />
              <circle cx="245" cy="125" r="3" fill="#8B5CF6" />
              <circle cx="310" cy="110" r="3" fill="#8B5CF6" />
              <circle cx="375" cy="88" r="3" fill="#8B5CF6" />

              {/* X Axis Labels */}
              <text x="38" y="155" fontSize="8" fill="#94A3B8">Apr 2025</text>
              <text x="103" y="155" fontSize="8" fill="#94A3B8">May 2025</text>
              <text x="168" y="155" fontSize="8" fill="#94A3B8">Jun 2025</text>
              <text x="233" y="155" fontSize="8" fill="#94A3B8">Jul 2025</text>
              <text x="298" y="155" fontSize="8" fill="#94A3B8">Aug 2025</text>
              <text x="360" y="155" fontSize="8" fill="#94A3B8">Sep 2025</text>
            </svg>
          </div>
        </div>

        {/* Property Type Distribution Donut (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
          <h3 className="text-sm font-bold text-slate-900 mb-2">Property Type Distribution</h3>

          <div className="flex items-center gap-4 my-auto">
            {/* Donut chart */}
            <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle cx="50" cy="50" r="38" fill="none" stroke="#F1F5F9" strokeWidth="12" />
                {/* Apartments: 48% (114.6) */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="#2563EB" strokeWidth="12" strokeDasharray="114.6 124.2" strokeDashoffset="0" />
                {/* Villas: 18% (43.0) */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="#06B6D4" strokeWidth="12" strokeDasharray="43.0 195.8" strokeDashoffset="-114.6" />
                {/* Houses: 12% (28.6) */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="#10B981" strokeWidth="12" strokeDasharray="28.6 210.2" strokeDashoffset="-157.6" />
                {/* Plots: 10% (23.9) */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="#F59E0B" strokeWidth="12" strokeDasharray="23.9 214.9" strokeDashoffset="-186.2" />
                {/* Commercial: 8% (19.1) */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="#8B5CF6" strokeWidth="12" strokeDasharray="19.1 219.7" strokeDashoffset="-210.1" />
                {/* Others: 4% (9.5) */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="#64748B" strokeWidth="12" strokeDasharray="9.5 229.3" strokeDashoffset="-229.2" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xl font-black text-slate-900 leading-tight">1,284</span>
                <span className="text-[9px] text-slate-400 font-medium">Total Properties</span>
              </div>
            </div>

            {/* Legend list matching Admin reference image */}
            <div className="space-y-1 text-xs flex-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-blue-600" /> Apartments</span>
                <span className="font-bold text-slate-700">{typePct(aptCount)} <span className="text-slate-400 font-normal">{aptCount}</span></span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-cyan-500" /> Villas</span>
                <span className="font-bold text-slate-700">{typePct(villaCount)} <span className="text-slate-400 font-normal">{villaCount}</span></span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Houses</span>
                <span className="font-bold text-slate-700">{typePct(houseCount)} <span className="text-slate-400 font-normal">{houseCount}</span></span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500" /> Plots</span>
                <span className="font-bold text-slate-700">{typePct(plotCount)} <span className="text-slate-400 font-normal">{plotCount}</span></span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-purple-500" /> Commercial</span>
                <span className="font-bold text-slate-700">{typePct(commCount)} <span className="text-slate-400 font-normal">{commCount}</span></span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-slate-500" /> Others</span>
                <span className="font-bold text-slate-700">{typePct(otherCount)} <span className="text-slate-400 font-normal">{otherCount}</span></span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions (3 cols) */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3 flex flex-col justify-between">
          <h3 className="text-sm font-bold text-slate-900">Quick Actions</h3>

          <div className="space-y-2.5">
            <button
              onClick={() => onNavigateRoute('/admin/properties')}
              className="w-full p-3 rounded-xl bg-blue-50/60 hover:bg-blue-100 border border-blue-100 flex items-center justify-between text-left transition"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Approve Properties</p>
                  <p className="text-[10px] text-slate-500">Review pending listings</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              onClick={() => onNavigateRoute('/admin/agents')}
              className="w-full p-3 rounded-xl bg-emerald-50/60 hover:bg-emerald-100 border border-emerald-100 flex items-center justify-between text-left transition"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Verify Agents</p>
                  <p className="text-[10px] text-slate-500">Check documents & licenses</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              onClick={() => onNavigateRoute('/admin/leads')}
              className="w-full p-3 rounded-xl bg-purple-50/60 hover:bg-purple-100 border border-purple-100 flex items-center justify-between text-left transition"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-600 text-white flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">View Leads</p>
                  <p className="text-[10px] text-slate-500">Approve & manage leads</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              onClick={() => onNavigateRoute('/admin/reports')}
              className="w-full p-3 rounded-xl bg-rose-50/60 hover:bg-rose-100 border border-rose-100 flex items-center justify-between text-left transition"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-rose-600 text-white flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Manage Complaints</p>
                  <p className="text-[10px] text-slate-500">Resolve user reports</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </div>
      </div>

      {/* 4. Next Row: Pending Approvals Table (8 cols) + Recent Activity & Admin Actions (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pending Approvals Table */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Pending Approvals</h3>
            <button
              onClick={() => onNavigateRoute('/admin/properties')}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Filter Tabs matching Admin reference image */}
          <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
            <button
              onClick={() => setApprovalTab('properties')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                approvalTab === 'properties'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Properties ({pendingPropsCount})
            </button>
            <button
              onClick={() => setApprovalTab('agents')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                approvalTab === 'agents'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Agents ({pendingAgentsCount})
            </button>
            <button
              onClick={() => setApprovalTab('leads')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                approvalTab === 'leads'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Leads ({pendingLeadsCount})
            </button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-semibold text-[11px]">
                  <th className="pb-3 font-medium w-8">#</th>
                  <th className="pb-3 font-medium">Property</th>
                  <th className="pb-3 font-medium">Location</th>
                  <th className="pb-3 font-medium">Type</th>
                  <th className="pb-3 font-medium">Price</th>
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
                          className="w-10 h-10 rounded-lg object-cover shrink-0"
                        />
                        <p className="font-bold text-slate-900 text-xs line-clamp-1">{item.title}</p>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-slate-600 text-xs">{item.location}</td>
                    <td className="py-3 px-2">
                      <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-semibold">
                        {item.type}
                      </span>
                    </td>
                    <td className="py-3 px-2 font-bold text-slate-900 text-xs">{item.price}</td>
                    <td className="py-3 px-2 text-slate-500 text-[11px]">{item.submitted}</td>
                    <td className="py-3 px-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3 pl-2 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => onNavigateRoute(approvalTab === 'properties' ? '/admin/properties' : approvalTab === 'agents' ? '/admin/agents' : '/admin/leads')}
                          className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs transition"
                        >
                          Review
                        </button>
                        <button className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100">
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Recent Activity + Recent Admin Actions */}
        <div className="lg:col-span-4 space-y-6">
          {/* Recent Activity */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Recent Activity</h3>
              <button
                onClick={() => onNavigateRoute('/admin/logs')}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-3 text-xs divide-y divide-slate-100">
              <div className="pt-2 first:pt-0 flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Building2 className="w-3.5 h-3.5" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-slate-800 text-xs">New property submitted</p>
                  <p className="text-[11px] text-slate-500">3 BHK Apartment, Sector 57</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">2 hours ago</p>
                </div>
              </div>

              <div className="pt-2 flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-slate-800 text-xs">Agent verification pending</p>
                  <p className="text-[11px] text-slate-500">Rahul Properties</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">3 hours ago</p>
                </div>
              </div>

              <div className="pt-2 flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Zap className="w-3.5 h-3.5" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-slate-800 text-xs">New inquiry received</p>
                  <p className="text-[11px] text-slate-500">Villa, Golf Course Road</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">4 hours ago</p>
                </div>
              </div>

              <div className="pt-2 flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-slate-800 text-xs">Complaint resolved</p>
                  <p className="text-[11px] text-slate-500">Incorrect pricing report</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">5 hours ago</p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Admin Actions */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Recent Admin Actions</h3>
              <button
                onClick={() => onNavigateRoute('/admin/logs')}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-3 text-xs divide-y divide-slate-100">
              <div className="pt-2 first:pt-0 flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Building2 className="w-3.5 h-3.5" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-slate-800 text-xs">Property approved</p>
                  <p className="text-[11px] text-slate-500">Luxury 3 BHK Apartment</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">1 hour ago</p>
                </div>
              </div>

              <div className="pt-2 flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-slate-800 text-xs">Agent verified</p>
                  <p className="text-[11px] text-slate-500">Singh Properties</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">3 hours ago</p>
                </div>
              </div>

              <div className="pt-2 flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Lock className="w-3.5 h-3.5" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-slate-800 text-xs">Lead approved</p>
                  <p className="text-[11px] text-slate-500">ID: #L-0254</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">5 hours ago</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Bottom Row: Platform Performance Strip matching Admin reference image */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <img
            src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=200&auto=format&fit=crop&q=80"
            alt="Performance"
            className="w-16 h-16 rounded-xl object-cover shrink-0"
          />
          <div>
            <h4 className="text-sm font-bold text-slate-900">Platform Performance</h4>
            <p className="text-xs text-slate-500 mt-0.5 max-w-xl">
              Your platform is growing steadily with increased user engagement and property activity across all categories.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6 self-start md:self-center">
          <div className="text-center">
            <span className="text-xs font-bold text-emerald-600">+12%</span>
            <p className="text-[10px] text-slate-400">User Growth</p>
          </div>
          <div className="text-center">
            <span className="text-xs font-bold text-emerald-600">+8%</span>
            <p className="text-[10px] text-slate-400">Property Listings</p>
          </div>
          <div className="text-center">
            <span className="text-xs font-bold text-emerald-600">+18%</span>
            <p className="text-[10px] text-slate-400">Lead Generation</p>
          </div>
          <div className="w-12 h-6 flex items-end">
            <svg viewBox="0 0 50 25" className="w-full h-full">
              <path
                d="M 2 20 L 15 15 L 28 17 L 40 8 L 48 3"
                fill="none"
                stroke="#2563EB"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
