import React, { useState } from 'react';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { ConfirmModal } from '../common/ConfirmModal';
import {
  Briefcase,
  ShieldCheck,
  ShieldAlert,
  Check,
  X,
  Ban,
  Search,
  Building2,
  Award,
  Phone,
  Mail,
  ExternalLink,
  AlertCircle
} from 'lucide-react';
import { Agent, VerificationStatus } from '../../types/models';
import { adminAgentsService, tokenStorage, ApiError } from '../../api';

interface AdminAgentsViewProps {
  initialFilter?: string;
}

export const AdminAgentsView: React.FC<AdminAgentsViewProps> = ({ initialFilter = 'ALL' }) => {
  const [filter, setFilter] = useState<string>(initialFilter);

  React.useEffect(() => {
    setFilter(initialFilter);
  }, [initialFilter]);
  const [searchQuery, setSearchQuery] = useState('');
  const [agentToSuspend, setAgentToSuspend] = useState<Agent | null>(null);
  const [agentToReject, setAgentToReject] = useState<Agent | null>(null);
  const [apiAgents, setApiAgents] = useState<Agent[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAdminAgents = React.useCallback(async () => {
    if (!tokenStorage.getAccess()) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await adminAgentsService.list({
        search: searchQuery.trim() || undefined,
        page_size: 100,
      });
      if (res && Array.isArray(res.data)) {
        const mapped: Agent[] = res.data.map((ag) => ({
          id: ag.id,
          user_id: ag.user_id,
          agency_name: ag.agency_name || 'Agency',
          company_name: ag.company_name || ag.agency_name || 'Real Estate Agency',
          description: ag.description || '',
          bio: ag.description || '',
          license_number: ag.license_number || '',
          experience_years: ag.experience_years || 0,
          profile_image: ag.profile_image || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80',
          avatar_url: ag.profile_image || undefined,
          verification_status: (ag.verification_status as VerificationStatus) || 'PENDING',
          verification_document: ag.verification_document || undefined,
          rera_registration_number: ag.rera_registration_number || '',
          rera_number: ag.rera_registration_number || '',
          phone: ag.phone || '',
          email: ag.email || '',
          website: ag.website || undefined,
          is_featured: ag.is_featured,
          is_active: ag.is_active,
          active_listings_count: ag.active_listings_count || 0,
          total_leads_count: ag.total_leads_count || 0,
          rating: ag.rating ?? 0,
          reviews_count: ag.reviews_count || 0,
          review_count: ag.reviews_count || 0,
          subscription_plan: 'Standard',
          office_address: ag.email || 'Registered Agency',
          created_at: ag.created_at,
          updated_at: ag.updated_at,
        }));
        setApiAgents(mapped);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load agents list.');
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery]);

  React.useEffect(() => {
    fetchAdminAgents();
  }, [fetchAdminAgents]);

  const filteredAgents = apiAgents.filter((ag) => {
    const matchesSearch =
      ag.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ag.rera_number.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;
    if (filter === 'ALL') return true;
    return ag.verification_status === filter;
  });

  const handleVerify = async (ag: Agent) => {
    setError(null);
    try {
      await adminAgentsService.verify(ag.id, { verification_status: 'VERIFIED' });
      await fetchAdminAgents();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to verify agent.');
    }
  };

  const handleSuspendConfirm = async (_reason?: string) => {
    if (!agentToSuspend) return;
    setError(null);
    try {
      await adminAgentsService.verify(agentToSuspend.id, { verification_status: 'SUSPENDED' });
      await fetchAdminAgents();
      setAgentToSuspend(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to suspend agent.');
      setAgentToSuspend(null);
    }
  };

  const handleRejectConfirm = async (_reason?: string) => {
    if (!agentToReject) return;
    setError(null);
    try {
      await adminAgentsService.verify(agentToReject.id, { verification_status: 'REJECTED' });
      await fetchAdminAgents();
      setAgentToReject(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to reject agent.');
      setAgentToReject(null);
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {isLoading && (
        <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-500">
          Loading broker directory...
        </div>
      )}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-blue-600" />
            <span>Broker & Agency Accreditation Directory ({apiAgents.length})</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit government RERA broker certificates, verified licenses, and commercial agency portfolios.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-semibold">
          {[
            { id: 'ALL', label: 'All Agencies', count: apiAgents.length },
            { id: 'PENDING', label: 'Pending Verification', count: apiAgents.filter(a => a.verification_status === 'PENDING').length },
            { id: 'VERIFIED', label: 'Verified', count: apiAgents.filter(a => a.verification_status === 'VERIFIED').length },
            { id: 'SUSPENDED', label: 'Suspended', count: apiAgents.filter(a => a.verification_status === 'SUSPENDED').length },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition flex items-center gap-1.5 ${filter === tab.id
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
            >
              <span>{tab.label}</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${filter === tab.id ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-600'}`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-sm">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search agency name, RERA ID..."
          className="w-full text-xs border border-slate-300 rounded-lg pl-8 pr-3 py-1.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {filteredAgents.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No Agencies Found"
          description="No brokerages match your current search or verification status filter."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3.5">Agency & Brokerage</th>
                  <th className="px-5 py-3.5">RERA & License</th>
                  <th className="px-5 py-3.5">Experience & Footprint</th>
                  <th className="px-5 py-3.5">Subscription Tier</th>
                  <th className="px-5 py-3.5">Verification Status</th>
                  <th className="px-5 py-3.5 text-right">Moderation Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredAgents.map((ag) => (
                  <tr key={ag.id} className="hover:bg-slate-50/60 transition">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={ag.logo_url || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=100&q=80'}
                          alt={ag.company_name}
                          className="w-10 h-10 rounded-lg object-contain bg-slate-50 border border-slate-200 p-1 shrink-0"
                        />
                        <div className="min-w-0">
                          <h4 className="font-bold text-slate-900 line-clamp-1">{ag.company_name}</h4>
                          <span className="text-[11px] text-slate-400 block truncate">{ag.office_address}</span>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="font-bold text-slate-800">{ag.rera_number}</span>
                      <span className="text-[10px] text-slate-400 block">{ag.license_number}</span>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="font-semibold text-slate-800">{ag.experience_years} Years Active</span>
                      <span className="text-[10px] text-slate-400 block">Rating: ⭐ {(ag.rating ?? 0).toFixed(1)} ({ag.review_count || ag.reviews_count || 0})</span>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                        {ag.subscription_plan}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <StatusBadge status={ag.verification_status} type="verification" size="sm" />
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-2">
                        {ag.verification_status !== 'VERIFIED' && (
                          <button
                            onClick={() => handleVerify(ag)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition flex items-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Verify RERA</span>
                          </button>
                        )}

                        {ag.verification_status === 'VERIFIED' && (
                          <button
                            onClick={() => setAgentToSuspend(ag)}
                            className="px-2.5 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 font-medium text-xs border border-rose-200 transition flex items-center gap-1"
                          >
                            <Ban className="w-3.5 h-3.5" />
                            <span>Suspend</span>
                          </button>
                        )}

                        {ag.verification_status === 'PENDING' && (
                          <button
                            onClick={() => setAgentToReject(ag)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUSPEND MODAL */}
      <ConfirmModal
        isOpen={Boolean(agentToSuspend)}
        title="Suspend Agency Brokerage"
        message={`Suspend ${agentToSuspend?.company_name}? All associated active properties will be temporarily deactivated from live search.`}
        confirmLabel="Confirm Suspension"
        confirmVariant="danger"
        requireReason={true}
        reasonPlaceholder="State the compliance violation or legal breach..."
        onConfirm={handleSuspendConfirm}
        onClose={() => setAgentToSuspend(null)}
      />

      {/* REJECT MODAL */}
      <ConfirmModal
        isOpen={Boolean(agentToReject)}
        title="Reject Agency Application"
        message={`Reject accreditation for ${agentToReject?.company_name}?`}
        confirmLabel="Reject Agency"
        confirmVariant="danger"
        requireReason={true}
        reasonPlaceholder="Specify invalid RERA registration or license mismatch..."
        onConfirm={handleRejectConfirm}
        onClose={() => setAgentToReject(null)}
      />
    </div>
  );
};
