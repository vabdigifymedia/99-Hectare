import React, { useEffect, useState } from 'react';
import {
  Building2, 
  Users, 
  CalendarDays, 
  ShieldCheck, 
  ArrowRight, 
  MoreHorizontal, 
  User, 
  Plus, 
  Clock, 
  Eye, 
  TrendingUp,
  Crown,
  Calendar,
  BarChart2,
  CheckCircle2,
  Check,
  AlertCircle
} from 'lucide-react';
import {
  agentsService,
  inquiriesService,
  visitsService,
  ApiError,
  AgentResponse,
  PropertyResponse,
  InquiryResponse,
  VisitResponse,
} from '../../api';

interface AgentOverviewViewProps {
  onNavigateRoute: (route: string, params?: Record<string, string>) => void;
  onOpenNewPropertyWizard: () => void;
  onOpenBulkUpload: () => void;
}

const formatAgentPrice = (price: number | string | null | undefined) => {
  const num = Number(price || 0);
  if (!num) return 'Price on Request';
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(1)} Lakh`;
  return `₹${num.toLocaleString('en-IN')}`;
};

export const AgentOverviewView: React.FC<AgentOverviewViewProps> = ({
  onNavigateRoute,
  onOpenNewPropertyWizard,
  onOpenBulkUpload,
}) => {
  const [activeListingTab, setActiveListingTab] = useState('all');
  const [agent, setAgent] = useState<AgentResponse | null>(null);
  const [rawProperties, setRawProperties] = useState<PropertyResponse[]>([]);
  const [rawLeads, setRawLeads] = useState<InquiryResponse[]>([]);
  const [rawVisits, setRawVisits] = useState<VisitResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadAgentOverview = async () => {
      setLoading(true);
      setError(null);
      try {
        const [agentRes, propsRes, leadsRes] = await Promise.allSettled([
          agentsService.getMe(),
          agentsService.listMyProperties({ page: 1, page_size: 20 }),
          inquiriesService.listReceived(),
        ]);

        if (!active) return;

        let loadedAgent: AgentResponse | null = null;
        if (agentRes.status === 'fulfilled' && agentRes.value.data) {
          loadedAgent = agentRes.value.data;
          setAgent(loadedAgent);
        }

        if (propsRes.status === 'fulfilled') {
          setRawProperties(Array.isArray(propsRes.value.data) ? propsRes.value.data : []);
        }

        if (leadsRes.status === 'fulfilled') {
          setRawLeads(Array.isArray(leadsRes.value.data) ? leadsRes.value.data : []);
        }

        if (loadedAgent?.id) {
          try {
            const vRes = await visitsService.listByAgent(loadedAgent.id);
            if (active) setRawVisits(Array.isArray(vRes.data?.items) ? vRes.data.items : []);
          } catch {
            if (active) setRawVisits([]);
          }
        }
      } catch (err) {
        if (active) setError(err instanceof ApiError ? err.message : 'Failed to load agent overview.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadAgentOverview();
    return () => { active = false; };
  }, []);

  const allMappedListings = rawProperties.map((p) => {
    const upperStatus = (p.status || '').toUpperCase();
    const displayStatus =
      upperStatus === 'ACTIVE' || upperStatus === 'APPROVED' || upperStatus === 'PUBLISHED'
        ? 'Active'
        : upperStatus.includes('PENDING')
          ? 'Pending'
          : upperStatus === 'DRAFT'
            ? 'Draft'
            : upperStatus === 'SOLD'
              ? 'Sold'
              : upperStatus === 'RENTED'
                ? 'Rented'
                : p.status;
    const primaryMedia = p.media?.find((m) => m.is_primary) || p.media?.[0];
    return {
      id: p.id,
      slug: p.slug || String(p.id),
      title: p.title,
      location: [p.locality?.name, p.city?.name].filter(Boolean).join(', ') || p.address || 'India',
      type: (p.property_type || 'Property').replace(/^./, (c) => c.toUpperCase()),
      areaLocation: p.locality?.name || p.city?.name || '—',
      price: formatAgentPrice(p.price),
      status: displayStatus,
      rawStatus: upperStatus,
      views: 0,
      image:
        primaryMedia?.url ||
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=200&auto=format&fit=crop&q=80',
    };
  });

  const listingsData = allMappedListings.filter((item) => {
    if (activeListingTab === 'all') return true;
    if (activeListingTab === 'active') return item.status === 'Active';
    if (activeListingTab === 'pending') return item.status === 'Pending';
    if (activeListingTab === 'draft') return item.status === 'Draft';
    if (activeListingTab === 'sold') return item.status === 'Sold';
    if (activeListingTab === 'rented') return item.status === 'Rented';
    return true;
  }).slice(0, 6);

  const badgeStyleForLead = (status: string) => {
    const s = (status || '').toUpperCase();
    if (s === 'NEW') return { badge: 'New', badgeClass: 'bg-blue-50 text-blue-700 border-blue-200' };
    if (s === 'CONTACTED') return { badge: 'Contacted', badgeClass: 'bg-purple-50 text-purple-700 border-purple-200' };
    if (s === 'INTERESTED') return { badge: 'Interested', badgeClass: 'bg-amber-50 text-amber-700 border-amber-200' };
    if (s === 'VISITED') return { badge: 'Visited', badgeClass: 'bg-teal-50 text-teal-700 border-teal-200' };
    return { badge: status || 'Closed', badgeClass: 'bg-slate-100 text-slate-700 border-slate-200' };
  };

  const recentLeads = rawLeads.slice(0, 5).map((l) => {
    const st = badgeStyleForLead(l.status);
    return {
      id: `L-${l.id}`,
      name: `Buyer Lead #INQ-${l.id}`,
      interest: l.property?.title || `Property #${l.property_id || ''}`,
      time: new Date(l.created_at).toLocaleDateString(),
      badge: st.badge,
      badgeClass: st.badgeClass,
    };
  });

  const upcomingVisits = rawVisits.slice(0, 3).map((v) => {
    const d = new Date(v.requested_date);
    return {
      id: `v-${v.id}`,
      day: d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
      date: String(d.getDate()),
      month: d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
      property: v.property?.title || `Property #${v.property_id}`,
      location: 'Coordinated Site Visit',
      time: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      lead: `Visitor Ref #VST-${v.id}`,
      status: v.status,
    };
  });

  const agentFirstName = (agent?.user?.full_name || agent?.agency_name || agent?.company_name || 'Agent').split(' ')[0].toUpperCase();
  const activeCount = allMappedListings.filter((i) => i.status === 'Active').length;
  const pendingCount = allMappedListings.filter((i) => i.status === 'Pending').length;
  const draftCount = allMappedListings.filter((i) => i.status === 'Draft').length;
  const soldCount = allMappedListings.filter((i) => i.status === 'Sold').length;
  const rentedCount = allMappedListings.filter((i) => i.status === 'Rented').length;
  const upcomingVisitsCount = rawVisits.filter((v) =>
    ['PENDING', 'SCHEDULED', 'CONFIRMED'].includes((v.status || '').toUpperCase())
  ).length;
  const leadsNew = rawLeads.filter((l) => l.status?.toUpperCase() === 'NEW').length;
  const leadsContacted = rawLeads.filter((l) => l.status?.toUpperCase() === 'CONTACTED').length;
  const leadsInterested = rawLeads.filter((l) => l.status?.toUpperCase() === 'INTERESTED').length;
  const leadsVisited = rawLeads.filter((l) => l.status?.toUpperCase() === 'VISITED').length;
  const leadsClosed = rawLeads.filter((l) => l.status?.toUpperCase() === 'CLOSED').length;
  const pct = (n: number) => (rawLeads.length ? `${Math.round((n / rawLeads.length) * 100)}%` : '0%');

  return (
    <div className="space-y-6">
      {/* 1. Hero Greeting Banner matching Agent reference image */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0C1A30] via-[#102240] to-[#1A365D] text-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="max-w-xl space-y-2">
            <span className="text-[10px] font-bold tracking-widest text-slate-300 uppercase">
              WELCOME BACK, {agentFirstName}
            </span>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
              Here’s what’s happening with your business today
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              Manage your listings, track leads, and grow your real estate business with 99 Hectares.
            </p>
          </div>

          <div className="hidden lg:flex items-center gap-6">
            <div className="relative rounded-xl overflow-hidden shadow-lg border border-white/10 w-72 h-28">
              <img
                src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&auto=format&fit=crop&q=80"
                alt="Skyline"
                className="w-full h-full object-cover brightness-75"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-3">
                <p className="font-serif italic text-xs text-amber-200">
                  “More Listings<br />More Leads<br />More Success”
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

      {/* 2. Top 4 Metric KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Active Listings */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500">Active Listings</p>
            <p className="text-2xl font-bold text-slate-900">{loading ? '—' : activeCount}</p>
            <p className="text-[11px] font-semibold text-slate-500">
              {allMappedListings.length} total listings
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Building2 className="w-6 h-6" />
          </div>
        </div>

        {/* Card 2: Total Leads */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500">Total Leads</p>
            <p className="text-2xl font-bold text-slate-900">{loading ? '—' : rawLeads.length}</p>
            <p className="text-[11px] font-semibold text-blue-600">
              {leadsNew} new inquiries
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Card 3: Upcoming Visits */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500">Upcoming Visits</p>
            <p className="text-2xl font-bold text-slate-900">{loading ? '—' : upcomingVisitsCount}</p>
            <p className="text-[11px] font-semibold text-slate-500">
              {rawVisits.length} total scheduled
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <CalendarDays className="w-6 h-6" />
          </div>
        </div>

        {/* Card 4: Verified Profile */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500">Profile Status</p>
            <div className="pt-0.5">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <Check className="w-3 h-3" /> {agent?.verification_status || 'Unverified'}
              </span>
            </div>
            <p className="text-[11px] font-medium text-slate-400">RERA Licensed</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* 3. Middle Row: Leads Overview (Line Chart) + Lead Status (Donut) + Upgrade to Gold */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Leads Overview Line Chart (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900">Leads Overview</h3>
            <div className="flex items-center gap-3 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                <span className="text-slate-600 text-[11px]">Total Leads</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-slate-600 text-[11px]">Contacted</span>
              </div>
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
              <text x="10" y="24" fontSize="9" fill="#94A3B8">40</text>
              <text x="10" y="59" fontSize="9" fill="#94A3B8">30</text>
              <text x="10" y="94" fontSize="9" fill="#94A3B8">20</text>
              <text x="10" y="129" fontSize="9" fill="#94A3B8">10</text>
              <text x="15" y="155" fontSize="9" fill="#94A3B8">0</text>

              {/* Blue Line: Total Leads */}
              <path
                d="M 50 130 L 105 110 L 160 95 L 215 118 L 270 100 L 325 75 L 380 65"
                fill="none"
                stroke="#2563EB"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Blue Dots */}
              <circle cx="50" cy="130" r="3.5" fill="#2563EB" />
              <circle cx="105" cy="110" r="3.5" fill="#2563EB" />
              <circle cx="160" cy="95" r="3.5" fill="#2563EB" />
              <circle cx="215" cy="118" r="3.5" fill="#2563EB" />
              <circle cx="270" cy="100" r="3.5" fill="#2563EB" />
              <circle cx="325" cy="75" r="3.5" fill="#2563EB" />
              <circle cx="380" cy="65" r="3.5" fill="#2563EB" />

              {/* Green Line: Contacted */}
              <path
                d="M 50 145 L 105 135 L 160 115 L 215 130 L 270 120 L 325 100 L 380 90"
                fill="none"
                stroke="#10B981"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Green Dots */}
              <circle cx="50" cy="145" r="3" fill="#10B981" />
              <circle cx="105" cy="135" r="3" fill="#10B981" />
              <circle cx="160" cy="115" r="3" fill="#10B981" />
              <circle cx="215" cy="130" r="3" fill="#10B981" />
              <circle cx="270" cy="120" r="3" fill="#10B981" />
              <circle cx="325" cy="100" r="3" fill="#10B981" />
              <circle cx="380" cy="90" r="3" fill="#10B981" />

              {/* X Axis Labels */}
              <text x="42" y="155" fontSize="9" fill="#94A3B8">Mon</text>
              <text x="98" y="155" fontSize="9" fill="#94A3B8">Tue</text>
              <text x="153" y="155" fontSize="9" fill="#94A3B8">Wed</text>
              <text x="208" y="155" fontSize="9" fill="#94A3B8">Thu</text>
              <text x="264" y="155" fontSize="9" fill="#94A3B8">Fri</text>
              <text x="319" y="155" fontSize="9" fill="#94A3B8">Sat</text>
              <text x="373" y="155" fontSize="9" fill="#94A3B8">Sun</text>
            </svg>
          </div>
        </div>

        {/* Lead Status Donut (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
          <h3 className="text-sm font-bold text-slate-900 mb-2">Lead Status</h3>

          <div className="flex items-center gap-4 my-auto">
            {/* SVG Donut */}
            <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                {/* Background Ring */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="#F1F5F9" strokeWidth="12" />
                {/* Segments: Total circumference ~ 238.76 */}
                {/* Segment 1: New (33% = 78.8) */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="#2563EB" strokeWidth="12" strokeDasharray="78.8 160" strokeDashoffset="0" />
                {/* Segment 2: Contacted (25% = 59.7) */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="#06B6D4" strokeWidth="12" strokeDasharray="59.7 179" strokeDashoffset="-78.8" />
                {/* Segment 3: Interested (21% = 50.1) */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="#F59E0B" strokeWidth="12" strokeDasharray="50.1 188.6" strokeDashoffset="-138.5" />
                {/* Segment 4: Visited (13% = 31.0) */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="#8B5CF6" strokeWidth="12" strokeDasharray="31.0 207.7" strokeDashoffset="-188.6" />
                {/* Segment 5: Closed (8% = 19.1) */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="#64748B" strokeWidth="12" strokeDasharray="19.1 219.6" strokeDashoffset="-219.6" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xl font-black text-slate-900 leading-tight">{rawLeads.length}</span>
                <span className="text-[9px] text-slate-400 font-medium">Total Leads</span>
              </div>
            </div>

            {/* Legend list */}
            <div className="space-y-1.5 text-xs flex-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-blue-600" /> New</span>
                <span className="font-bold text-slate-700">{leadsNew} <span className="text-slate-400 font-normal">{pct(leadsNew)}</span></span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-cyan-500" /> Contacted</span>
                <span className="font-bold text-slate-700">{leadsContacted} <span className="text-slate-400 font-normal">{pct(leadsContacted)}</span></span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500" /> Interested</span>
                <span className="font-bold text-slate-700">{leadsInterested} <span className="text-slate-400 font-normal">{pct(leadsInterested)}</span></span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-purple-500" /> Visited</span>
                <span className="font-bold text-slate-700">{leadsVisited} <span className="text-slate-400 font-normal">{pct(leadsVisited)}</span></span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-slate-500" /> Closed</span>
                <span className="font-bold text-slate-700">{leadsClosed} <span className="text-slate-400 font-normal">{pct(leadsClosed)}</span></span>
              </div>
            </div>
          </div>
        </div>

        {/* Upgrade to Gold Plan Promo Card (3 cols) */}
        <div className="lg:col-span-3 rounded-2xl overflow-hidden relative shadow-xs border border-amber-200/60 bg-gradient-to-br from-[#FFFDF9] to-[#FEF3C7] p-5 flex flex-col justify-between">
          <div 
            className="absolute inset-0 opacity-15 bg-cover bg-right"
            style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400&auto=format&fit=crop&q=80)' }}
          />
          <div className="relative z-10 space-y-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 flex items-center justify-center border border-amber-300">
              <Crown className="w-5 h-5" />
            </div>
            <h4 className="text-base font-bold text-slate-900">Upgrade to Gold Plan</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Get more leads, feature your listings and grow faster.
            </p>
          </div>

          <button
            type="button"
            disabled
            aria-disabled="true"
            className="relative z-10 mt-4 w-full py-2.5 px-4 rounded-xl bg-slate-900/75 text-amber-300 text-xs font-bold flex items-center justify-center gap-2 border border-amber-400/30 cursor-not-allowed opacity-90"
          >
            <Crown className="w-3.5 h-3.5 text-amber-400" />
            <span>Coming Soon</span>
          </button>
        </div>
      </div>

      {/* 4. Main Two Column Section: My Listings Table (7 cols) + Recent Leads Feed (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: My Listings Table */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">My Listings</h3>
            <button
              onClick={() => onNavigateRoute('/agent/listings')}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Status Filter Tabs matching Agent reference image */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            {[
              { id: 'all', label: `All (${allMappedListings.length})` },
              { id: 'active', label: `Active (${activeCount})` },
              { id: 'pending', label: `Pending (${pendingCount})` },
              { id: 'draft', label: `Draft (${draftCount})` },
              { id: 'sold', label: `Sold (${soldCount})` },
              { id: 'rented', label: `Rented (${rentedCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveListingTab(tab.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                  activeListingTab === tab.id
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Listings Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-semibold text-[11px]">
                  <th className="pb-3 font-medium">Property</th>
                  <th className="pb-3 font-medium">Type</th>
                  <th className="pb-3 font-medium">Location</th>
                  <th className="pb-3 font-medium">Price</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Views</th>
                  <th className="pb-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {listingsData.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition">
                    {/* Property Thumbnail + Title */}
                    <td className="py-3 pr-2">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-11 h-11 rounded-lg object-cover shrink-0"
                        />
                        <div>
                          <p className="font-bold text-slate-900 text-xs line-clamp-1">{item.title}</p>
                          <p className="text-[11px] text-slate-400">{item.location}</p>
                        </div>
                      </div>
                    </td>

                    {/* Type Pill */}
                    <td className="py-3 px-2">
                      <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-semibold">
                        {item.type}
                      </span>
                    </td>

                    {/* Location */}
                    <td className="py-3 px-2 text-slate-600 text-xs">
                      {item.areaLocation}
                    </td>

                    {/* Price */}
                    <td className="py-3 px-2 font-bold text-slate-900 text-xs">
                      {item.price}
                    </td>

                    {/* Status Badge */}
                    <td className="py-3 px-2">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : item.status === 'Pending'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {item.status}
                      </span>
                    </td>

                    {/* Views */}
                    <td className="py-3 px-2 text-slate-600 text-xs">
                      {item.views}
                    </td>

                    {/* Action Icon */}
                    <td className="py-3 pl-2 text-right">
                      <button className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Recent Leads */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Recent Leads</h3>
            <button
              onClick={() => onNavigateRoute('/agent/leads')}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3.5 divide-y divide-slate-100">
            {recentLeads.map((lead) => (
              <div key={lead.id} className="pt-3 first:pt-0 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">{lead.name}</h5>
                    <p className="text-[11px] text-slate-500 line-clamp-1">{lead.interest}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{lead.time}</p>
                  </div>
                </div>

                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${lead.badgeClass}`}>
                  {lead.badge}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 5. Bottom Row: Upcoming Site Visits (5 cols) + Quick Actions (3 cols) + Notifications (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upcoming Site Visits */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Upcoming Site Visits</h3>
            <button
              onClick={() => onNavigateRoute('/agent/visits')}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {upcomingVisits.map((visit) => (
              <div key={visit.id} className="rounded-xl border border-slate-200/80 p-3 bg-slate-50/50 space-y-2 flex flex-col justify-between">
                <div className="flex items-start gap-2.5">
                  {/* Date Block */}
                  <div className="bg-blue-50 border border-blue-100 rounded-lg p-1.5 text-center shrink-0 w-10">
                    <span className="text-[9px] font-bold text-blue-600 uppercase block">{visit.day}</span>
                    <span className="text-sm font-black text-slate-900 block leading-tight">{visit.date}</span>
                    <span className="text-[9px] text-slate-400 block">{visit.month}</span>
                  </div>

                  <div className="overflow-hidden">
                    <h5 className="text-xs font-bold text-slate-900 truncate">{visit.property}</h5>
                    <p className="text-[10px] text-slate-500 truncate">{visit.location}</p>
                    <p className="text-[9px] text-slate-400 mt-0.5">{visit.time}</p>
                    <p className="text-[10px] text-slate-600 font-medium truncate mt-0.5">👤 {visit.lead}</p>
                  </div>
                </div>

                <div className="pt-1">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold w-full justify-center ${
                    visit.status === 'Confirmed'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-blue-50 text-blue-700 border border-blue-200'
                  }`}>
                    {visit.status === 'Confirmed' && <Check className="w-2.5 h-2.5" />}
                    {visit.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-900">Quick Actions</h3>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={onOpenNewPropertyWizard}
              className="p-3 rounded-xl bg-blue-50/70 hover:bg-blue-100 border border-blue-100 flex flex-col items-center justify-center gap-2 text-center transition"
            >
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center">
                <Plus className="w-4 h-4" />
              </div>
              <span className="text-[11px] font-bold text-slate-800">Add New Listing</span>
            </button>

            <button
              onClick={() => onNavigateRoute('/agent/leads')}
              className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 flex flex-col items-center justify-center gap-2 text-center transition"
            >
              <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
              <span className="text-[11px] font-bold text-slate-800">Manage Leads</span>
            </button>

            <button
              onClick={() => onNavigateRoute('/agent/visits')}
              className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 flex flex-col items-center justify-center gap-2 text-center transition"
            >
              <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </div>
              <span className="text-[11px] font-bold text-slate-800">Schedule Visit</span>
            </button>

            <button
              onClick={() => onNavigateRoute('/agent/subscription')}
              className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 flex flex-col items-center justify-center gap-2 text-center transition"
            >
              <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center">
                <BarChart2 className="w-4 h-4" />
              </div>
              <span className="text-[11px] font-bold text-slate-800">View Analytics</span>
            </button>
          </div>
        </div>

        {/* Latest Notifications */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Latest Notifications</h3>
            <button
              onClick={() => onNavigateRoute('/agent/notifications')}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3 divide-y divide-slate-100 text-xs">
            <div className="pt-2 first:pt-0 flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-slate-800 text-xs">New inquiry for 3 BHK Apartment</p>
                <p className="text-[11px] text-slate-400">2 hours ago</p>
              </div>
              <span className="w-2 h-2 rounded-full bg-blue-600 mt-1 shrink-0" />
            </div>

            <div className="pt-2 flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-slate-800 text-xs">Visit request confirmed</p>
                <p className="text-[11px] text-slate-400">4 hours ago</p>
              </div>
              <span className="w-2 h-2 rounded-full bg-blue-600 mt-1 shrink-0" />
            </div>

            <div className="pt-2 flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-slate-800 text-xs">Your listing is now live</p>
                <p className="text-[11px] text-slate-400">6 hours ago</p>
              </div>
              <span className="w-2 h-2 rounded-full bg-slate-300 mt-1 shrink-0" />
            </div>

            <div className="pt-2 flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-slate-800 text-xs">New review received</p>
                <p className="text-[11px] text-slate-400">1 day ago</p>
              </div>
              <span className="w-2 h-2 rounded-full bg-slate-300 mt-1 shrink-0" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
