import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { ConfirmModal } from '../common/ConfirmModal';
import {
  MessageSquare,
  Search,
  Eye,
  Check,
  X,
  Phone,
  Mail,
  User,
  Building2,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Lock,
  Unlock,
  ExternalLink,
  Briefcase,
} from 'lucide-react';
import {
  adminInquiriesService,
  adminAgentsService,
  adminBuildersService,
  tokenStorage,
  InquiryResponse,
  AgentResponse,
  BuilderResponse,
  ApiError,
} from '../../api';

interface AdminInquiriesViewProps {
  onNavigateRoute: (route: string) => void;
  globalSearch?: string;
}

const CRM_STATUSES = [
  'NEW',
  'CONTACTED',
  'INTERESTED',
  'VISITED',
  'CONVERTED',
  'APPROVED',
  'REJECTED',
  'CLOSED',
] as const;

export const AdminInquiriesView: React.FC<AdminInquiriesViewProps> = ({
  onNavigateRoute,
  globalSearch = '',
}) => {
  const [inquiries, setInquiries] = useState<InquiryResponse[]>([]);
  const [agentsById, setAgentsById] = useState<Map<number, AgentResponse>>(new Map());
  const [buildersById, setBuildersById] = useState<Map<number, BuilderResponse>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState(globalSearch);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [approvalFilter, setApprovalFilter] = useState<'ALL' | 'PENDING' | 'APPROVED'>('ALL');
  const [selectedInquiry, setSelectedInquiry] = useState<InquiryResponse | null>(null);
  const [inquiryToReject, setInquiryToReject] = useState<InquiryResponse | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  useEffect(() => {
    if (globalSearch) setSearchQuery(globalSearch);
  }, [globalSearch]);

  const fetchData = useCallback(async () => {
    if (!tokenStorage.getAccess()) return;
    setLoading(true);
    setError(null);
    try {
      const [inqRes, agentsRes, buildersRes] = await Promise.allSettled([
        adminInquiriesService.listAll(),
        adminAgentsService.listAll(),
        adminBuildersService.listAll(),
      ]);

      if (inqRes.status === 'fulfilled') {
        setInquiries(inqRes.value);
      } else {
        setError(
          inqRes.reason instanceof ApiError
            ? inqRes.reason.message
            : 'Failed to load inquiries from backend.'
        );
      }

      if (agentsRes.status === 'fulfilled') {
        setAgentsById(new Map(agentsRes.value.map((a) => [a.id, a])));
      }
      if (buildersRes.status === 'fulfilled') {
        setBuildersById(new Map(buildersRes.value.map((b) => [b.id, b])));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const getAssigneeLabel = (inq: InquiryResponse) => {
    if (inq.agent) {
      return inq.agent.agency_name || inq.agent.company_name || `Agent #${inq.agent.id}`;
    }
    if (inq.agent_id && agentsById.has(inq.agent_id)) {
      const ag = agentsById.get(inq.agent_id)!;
      return ag.agency_name || ag.company_name || `Agent #${ag.id}`;
    }
    if (inq.builder_id && buildersById.has(inq.builder_id)) {
      return buildersById.get(inq.builder_id)!.company_name;
    }
    return '99 Hectare Inquiry Desk';
  };

  const getInquiryTypeLabel = (inq: InquiryResponse) => {
    if (inq.project_id) return 'Project Enquiry';
    if (inq.property_id) return 'Property Enquiry';
    if (inq.builder_id) return 'Builder Enquiry';
    return inq.source || 'General Enquiry';
  };

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inquiries.filter((inq) => {
      const matchesSearch =
        !q ||
        `99h-inq-${inq.id}`.includes(q) ||
        String(inq.id) === q ||
        (inq.name || '').toLowerCase().includes(q) ||
        (inq.email || '').toLowerCase().includes(q) ||
        (inq.phone || '').toLowerCase().includes(q) ||
        (inq.property?.title || '').toLowerCase().includes(q) ||
        (inq.message || '').toLowerCase().includes(q);

      if (!matchesSearch) return false;
      if (statusFilter !== 'ALL' && inq.status.toUpperCase() !== statusFilter) return false;
      if (approvalFilter === 'PENDING' && inq.is_admin_approved) return false;
      if (approvalFilter === 'APPROVED' && !inq.is_admin_approved) return false;
      return true;
    });
  }, [inquiries, searchQuery, statusFilter, approvalFilter]);

  const handleStatusChange = async (inq: InquiryResponse, nextStatus: string) => {
    setUpdatingId(inq.id);
    setError(null);
    setNotice(null);
    try {
      await adminInquiriesService.updateStatus(inq.id, { status: nextStatus });
      setNotice(`Inquiry #99H-INQ-${inq.id} status updated to ${nextStatus}.`);
      await fetchData();
      if (selectedInquiry?.id === inq.id) {
        setSelectedInquiry((prev) => (prev ? { ...prev, status: nextStatus } : null));
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to update inquiry status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleApprove = async (inq: InquiryResponse) => {
    setUpdatingId(inq.id);
    setError(null);
    setNotice(null);
    try {
      await adminInquiriesService.approve(inq.id, { admin_notes: 'Approved via Admin Inquiries' });
      setNotice(`Inquiry #99H-INQ-${inq.id} approved.`);
      await fetchData();
      if (selectedInquiry?.id === inq.id) setSelectedInquiry(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to approve inquiry.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRejectConfirm = async (reason?: string) => {
    if (!inquiryToReject) return;
    setError(null);
    setNotice(null);
    try {
      await adminInquiriesService.reject(inquiryToReject.id, {
        admin_notes: reason || 'Rejected by Admin',
      });
      setNotice(`Inquiry #99H-INQ-${inquiryToReject.id} rejected.`);
      setInquiryToReject(null);
      setSelectedInquiry(null);
      await fetchData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to reject inquiry.');
      setInquiryToReject(null);
    }
  };

  const pendingCount = inquiries.filter((i) => !i.is_admin_approved).length;
  const approvedCount = inquiries.filter((i) => i.is_admin_approved).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-blue-600" />
            <span>Inquiries &amp; Leads Management ({inquiries.length})</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Unified view of all customer inquiries submitted on the website (synchronized with Lead Gatekeeper without duplication).
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-semibold">
          {(
            [
              { id: 'ALL', label: `All (${inquiries.length})` },
              { id: 'PENDING', label: `Pending (${pendingCount})` },
              { id: 'APPROVED', label: `Approved (${approvedCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setApprovalFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                approvalFilter === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Search & Status Filter */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center gap-3 text-xs">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Ref ID, customer name, phone, email, property..."
            className="w-full border border-slate-300 rounded-lg pl-8 pr-3 py-1.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-slate-300 rounded-lg p-1.5 bg-white text-slate-900 sm:w-48"
        >
          <option value="ALL">All CRM Statuses</option>
          {CRM_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="p-6 rounded-2xl bg-white border border-slate-200 text-xs text-slate-500 text-center">
          Loading inquiries from backend...
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No Matching Inquiries"
          description="No inquiries match your current search or filters."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-4 py-3">Ref ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Property / Type</th>
                  <th className="px-4 py-3">Submitted</th>
                  <th className="px-4 py-3">Assigned To</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((inq) => (
                  <tr key={inq.id} className="hover:bg-slate-50/60 transition">
                    <td className="px-4 py-3.5 font-mono font-bold text-blue-600 whitespace-nowrap">
                      #99H-INQ-{inq.id}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-slate-900">{inq.name || `User #${inq.user_id}`}</p>
                      <p className="text-[11px] text-slate-500">{inq.phone || 'No phone'}</p>
                      {inq.email && <p className="text-[10px] text-slate-400">{inq.email}</p>}
                    </td>
                    <td className="px-4 py-3.5 max-w-xs">
                      <p className="font-semibold text-slate-800 line-clamp-1">
                        {inq.property?.title ||
                          (inq.property_id ? `Property #${inq.property_id}` : `Project #${inq.project_id || 'General'}`)}
                      </p>
                      <span className="text-[10px] font-medium text-slate-500">
                        {getInquiryTypeLabel(inq)} · Source: {inq.source || 'web'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-500 whitespace-nowrap">
                      {new Date(inq.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">
                      <span className="inline-flex items-center gap-1 font-medium">
                        <Briefcase className="w-3 h-3 text-slate-400" />
                        {getAssigneeLabel(inq)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-col gap-1 items-start">
                        <select
                          disabled={updatingId === inq.id}
                          value={inq.status}
                          onChange={(e) => handleStatusChange(inq, e.target.value)}
                          className="border border-slate-200 rounded-lg px-2 py-1 text-[11px] font-semibold bg-white text-slate-800"
                        >
                          {CRM_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            inq.is_admin_approved
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {inq.is_admin_approved ? (
                            <>
                              <Unlock className="w-2.5 h-2.5" /> Approved
                            </>
                          ) : (
                            <>
                              <Lock className="w-2.5 h-2.5" /> Gatekeeper Pending
                            </>
                          )}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => setSelectedInquiry(inq)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>View</span>
                        </button>
                        {!inq.is_admin_approved && (
                          <button
                            disabled={updatingId === inq.id}
                            onClick={() => handleApprove(inq)}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3 h-3" />
                            <span>Approve</span>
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

      {/* Full Customer & Inquiry Detail Modal */}
      {selectedInquiry && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelectedInquiry(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden border border-slate-200 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-slate-900 p-6 text-white flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider">
                  Inquiry Reference #99H-INQ-{selectedInquiry.id}
                </span>
                <h3 className="text-lg font-bold mt-0.5">
                  {selectedInquiry.property?.title ||
                    `Property #${selectedInquiry.property_id || selectedInquiry.project_id || 'General'}`}
                </h3>
                <p className="text-xs text-slate-300 mt-0.5 flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Submitted {new Date(selectedInquiry.created_at).toLocaleString()}</span>
                </p>
              </div>
              <button
                onClick={() => setSelectedInquiry(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs max-h-[75vh] overflow-y-auto">
              {/* Customer Details (Admin Only) */}
              <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-100 space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800 block">
                  Customer Contact Information (Admin Confidential)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-blue-600 shrink-0" />
                    <div>
                      <span className="text-[10px] text-slate-400 block">Full Name</span>
                      <strong className="text-slate-900">
                        {selectedInquiry.name || `User #${selectedInquiry.user_id}`}
                      </strong>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <span className="text-[10px] text-slate-400 block">Phone</span>
                      <strong className="text-slate-900">{selectedInquiry.phone || 'N/A'}</strong>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-slate-600 shrink-0" />
                    <div className="min-w-0">
                      <span className="text-[10px] text-slate-400 block">Email</span>
                      <strong className="text-slate-900 truncate block">
                        {selectedInquiry.email || 'N/A'}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Inquiry Metadata */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Type / Source</span>
                  <span className="font-semibold text-slate-900">
                    {getInquiryTypeLabel(selectedInquiry)} ({selectedInquiry.source || 'web'})
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Assigned To</span>
                  <span className="font-semibold text-slate-900">{getAssigneeLabel(selectedInquiry)}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">CRM Status</span>
                  <StatusBadge status={selectedInquiry.status} type="inquiry" size="sm" />
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 mb-1">Customer Message</h4>
                <p className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 leading-relaxed">
                  {selectedInquiry.message || 'No additional message provided.'}
                </p>
              </div>

              {selectedInquiry.admin_notes && (
                <div>
                  <h4 className="font-bold text-slate-900 mb-1">Admin Moderation Notes</h4>
                  <p className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
                    {selectedInquiry.admin_notes}
                  </p>
                </div>
              )}

              {/* Actions Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
                {selectedInquiry.property?.slug ? (
                  <button
                    onClick={() => {
                      const slug = selectedInquiry.property!.slug;
                      setSelectedInquiry(null);
                      onNavigateRoute(`/property/${slug}`);
                    }}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>View Target Property</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                ) : (
                  <div />
                )}

                <div className="flex items-center gap-2">
                  {!selectedInquiry.is_admin_approved && (
                    <button
                      onClick={() => handleApprove(selectedInquiry)}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve Lead</span>
                    </button>
                  )}
                  <button
                    onClick={() => setInquiryToReject(selectedInquiry)}
                    className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(inquiryToReject)}
        title="Reject Buyer Inquiry"
        message={`Reject inquiry #99H-INQ-${inquiryToReject?.id} from "${inquiryToReject?.name || 'Customer'}"?`}
        confirmLabel="Confirm Rejection"
        confirmVariant="danger"
        requireReason={true}
        reasonPlaceholder="Specify rejection note (e.g. duplicate, spam, invalid contact)..."
        onConfirm={handleRejectConfirm}
        onClose={() => setInquiryToReject(null)}
      />
    </div>
  );
};
