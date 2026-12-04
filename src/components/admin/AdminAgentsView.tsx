import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ShieldCheck,
  Search,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Ban,
  Eye,
  Clock,
  FileText,
  BadgeCheck,
  Building2,
  Phone,
  Mail,
  MapPin,
  X,
  AlertTriangle,
  History,
  ExternalLink,
  Loader2,
} from 'lucide-react';
import { adminAgentsService, AgentResponse, ApiError } from '../../api';
import {
  getAgentVerificationMeta,
  saveAgentVerificationMeta,
  appendAgentVerificationHistory,
  getAgentProfileCompletionPct,
  resolveVerificationStage,
} from '../../utils/agentVerification';

type FilterTab = 'ALL' | 'PENDING' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED';

interface AdminAgentsViewProps {
  initialFilter?: FilterTab;
}

export const AdminAgentsView: React.FC<AdminAgentsViewProps> = ({
  initialFilter = 'ALL',
}) => {
  const [agents, setAgents] = useState<AgentResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<FilterTab>(initialFilter);
  const [searchQuery, setSearchQuery] = useState('');
  const [processingId, setProcessingId] = useState<number | null>(null);

  // Inspection / Review modal state
  const [inspectedAgent, setInspectedAgent] = useState<AgentResponse | null>(null);
  const [reviewRemarks, setReviewRemarks] = useState('');
  const [correctionText, setCorrectionText] = useState('');
  const [modalActionMode, setModalActionMode] = useState<
    'none' | 'reject' | 'corrections' | 'suspend'
  >('none');

  useEffect(() => {
    setFilterStatus(initialFilter);
  }, [initialFilter]);

  const fetchAgents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await adminAgentsService.listAll();
      setAgents(list);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to load agents list.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAgents();
  }, [fetchAgents]);

  const counts = useMemo(() => {
    const acc = { ALL: agents.length, PENDING: 0, VERIFIED: 0, REJECTED: 0, SUSPENDED: 0 };
    for (const ag of agents) {
      const st = (ag.verification_status || 'PENDING').toUpperCase();
      if (st === 'VERIFIED') acc.VERIFIED += 1;
      else if (st === 'REJECTED') acc.REJECTED += 1;
      else if (st === 'SUSPENDED') acc.SUSPENDED += 1;
      else acc.PENDING += 1;
    }
    return acc;
  }, [agents]);

  const filteredAgents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return agents.filter((ag) => {
      const st = (ag.verification_status || 'PENDING').toUpperCase();
      if (filterStatus !== 'ALL') {
        if (filterStatus === 'PENDING') {
          if (st !== 'PENDING' && st !== 'UNDER_REVIEW') return false;
        } else if (st !== filterStatus) {
          return false;
        }
      }
      if (!q) return true;
      const hay = [
        ag.user?.full_name,
        ag.agency_name,
        ag.company_name,
        ag.email,
        ag.user?.email,
        ag.phone,
        ag.rera_registration_number,
        ag.license_number,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [agents, filterStatus, searchQuery]);

  const openInspectModal = (ag: AgentResponse) => {
    const meta = getAgentVerificationMeta(ag.id);
    setInspectedAgent(ag);
    setReviewRemarks(meta.adminRemarks || meta.rejectionReason || '');
    setCorrectionText(meta.requiredCorrections || '');
    setModalActionMode('none');
  };

  const applyVerificationDecision = async (
    ag: AgentResponse,
    nextStatus: 'VERIFIED' | 'REJECTED' | 'SUSPENDED' | 'PENDING',
    options?: {
      rejectionReason?: string;
      requiredCorrections?: string;
      adminRemarks?: string;
      historyLabel?: string;
    }
  ) => {
    setProcessingId(ag.id);
    setError(null);
    setFeedback(null);
    try {
      const res = await adminAgentsService.verify(ag.id, {
        verification_status: nextStatus,
      });
      const updated = res.data || { ...ag, verification_status: nextStatus };

      saveAgentVerificationMeta(ag.id, {
        adminRemarks: options?.adminRemarks?.trim() || undefined,
        rejectionReason:
          nextStatus === 'VERIFIED'
            ? undefined
            : options?.rejectionReason?.trim() || undefined,
        requiredCorrections:
          nextStatus === 'VERIFIED'
            ? undefined
            : options?.requiredCorrections?.trim() || undefined,
        resubmitted: nextStatus === 'VERIFIED' ? false : undefined,
      });

      const note =
        options?.rejectionReason ||
        options?.requiredCorrections ||
        options?.adminRemarks ||
        `Status updated to ${nextStatus} by Admin`;
      appendAgentVerificationHistory(
        ag.id,
        options?.historyLabel || nextStatus,
        note
      );

      setAgents((prev) => prev.map((item) => (item.id === ag.id ? updated : item)));
      if (inspectedAgent?.id === ag.id) {
        setInspectedAgent(updated);
      }
      setModalActionMode('none');
      setFeedback(
        `Agent "${ag.user?.full_name || ag.agency_name || `#${ag.id}`}" updated to ${nextStatus}.`
      );
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Failed to update agent verification status.'
      );
    } finally {
      setProcessingId(null);
    }
  };

  const renderStatusPill = (statusRaw?: string | null) => {
    const status = (statusRaw || 'PENDING').toUpperCase();
    if (status === 'VERIFIED') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
          <CheckCircle2 className="w-3 h-3" />
          VERIFIED
        </span>
      );
    }
    if (status === 'REJECTED') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
          <XCircle className="w-3 h-3" />
          REJECTED
        </span>
      );
    }
    if (status === 'SUSPENDED') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-200 text-slate-800 border border-slate-300">
          <Ban className="w-3 h-3" />
          SUSPENDED
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
        <Clock className="w-3 h-3" />
        PENDING
      </span>
    );
  };

  const inspectedMeta = inspectedAgent
    ? getAgentVerificationMeta(inspectedAgent.id)
    : null;
  const inspectedPct = inspectedAgent
    ? getAgentProfileCompletionPct(
        inspectedAgent,
        inspectedAgent.user || null,
        inspectedMeta || undefined
      )
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600" />
            Agent Partners &amp; Verification Queue
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Inspect submitted RERA licenses, identity documents, and approve or reject Agent Portal access.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchAgents}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Queue
        </button>
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'PENDING', 'VERIFIED', 'REJECTED', 'SUSPENDED'] as FilterTab[]).map(
            (tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilterStatus(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  filterStatus === tab
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab} ({counts[tab]})
              </button>
            )
          )}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search agent, agency, RERA #, email..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {feedback && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-medium flex items-center justify-between">
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="underline font-semibold cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-xs font-medium">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <Loader2 className="w-7 h-7 animate-spin text-blue-600 mx-auto mb-2" />
            <p className="text-xs text-slate-500">Loading registered agents...</p>
          </div>
        ) : filteredAgents.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500">
            No agents found matching your current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4">Agent / Agency</th>
                  <th className="py-3.5 px-4">RERA &amp; License</th>
                  <th className="py-3.5 px-4">Completion</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Review &amp; Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredAgents.map((ag) => {
                  const meta = getAgentVerificationMeta(ag.id);
                  const pct = getAgentProfileCompletionPct(
                    ag,
                    ag.user || null,
                    meta
                  );
                  const stage = resolveVerificationStage(ag, ag.user || null, meta);
                  const st = (ag.verification_status || 'PENDING').toUpperCase();
                  const busy = processingId === ag.id;

                  return (
                    <tr key={ag.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center overflow-hidden shrink-0">
                            {ag.profile_image ? (
                              <img
                                src={ag.profile_image}
                                alt={ag.agency_name || 'Agent'}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              (ag.user?.full_name || ag.agency_name || 'AG')
                                .slice(0, 2)
                                .toUpperCase()
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">
                              {ag.user?.full_name || ag.agency_name || `Agent #${ag.id}`}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {ag.agency_name || ag.company_name || 'Agency not set'} ·{' '}
                              {ag.email || ag.user?.email || 'No email'}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="font-mono font-semibold text-slate-800">
                          {ag.rera_registration_number || 'RERA Missing'}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          License: {ag.license_number || '—'} · Exp: {ag.experience_years ?? 0} yrs
                        </p>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="w-28">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 mb-1">
                            <span>{pct}%</span>
                            <span className="text-[10px] text-slate-400">{stage}</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                            <div
                              className="h-full bg-blue-600 rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          {renderStatusPill(ag.verification_status)}
                          {meta.submittedAt && (
                            <p className="text-[10px] text-slate-400">
                              Submitted {new Date(meta.submittedAt).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openInspectModal(ag)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold transition cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Inspect
                          </button>

                          {st !== 'VERIFIED' && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                applyVerificationDecision(ag, 'VERIFIED', {
                                  adminRemarks: 'Approved after Admin credential review.',
                                  historyLabel: 'Verified & Approved',
                                })
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 font-semibold transition disabled:opacity-50 cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Approve
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detailed Profile & Document Inspection Modal */}
      {inspectedAgent && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between shrink-0 bg-slate-50">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-blue-600" />
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Inspect Agent Verification #{inspectedAgent.id}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Profile completeness: {inspectedPct}% · Updated{' '}
                    {new Date(inspectedAgent.updated_at).toLocaleString()}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectedAgent(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center overflow-hidden">
                    {inspectedAgent.profile_image ? (
                      <img
                        src={inspectedAgent.profile_image}
                        alt={inspectedAgent.agency_name || 'Agent'}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      (inspectedAgent.user?.full_name || 'AG').slice(0, 2).toUpperCase()
                    )}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      {inspectedAgent.user?.full_name ||
                        inspectedAgent.agency_name ||
                        `Agent #${inspectedAgent.id}`}
                    </h4>
                    <p className="text-slate-500">
                      {inspectedAgent.agency_name || inspectedAgent.company_name || 'Agency not provided'}
                    </p>
                  </div>
                </div>
                {renderStatusPill(inspectedAgent.verification_status)}
              </div>

              {/* Credential Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
                <div className="flex items-start gap-2">
                  <BadgeCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-bold uppercase text-slate-400">
                      RERA Registration
                    </p>
                    <p className="font-mono font-semibold text-slate-900">
                      {inspectedAgent.rera_registration_number || 'Not provided'}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Building2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-bold uppercase text-slate-400">
                      Trade License / Experience
                    </p>
                    <p className="font-semibold text-slate-900">
                      {inspectedAgent.license_number || '—'} ({inspectedAgent.experience_years ?? 0} yrs)
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Mail className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-bold uppercase text-slate-400">Email</p>
                    <p className="font-medium text-slate-900">
                      {inspectedAgent.email || inspectedAgent.user?.email || 'Not provided'}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Phone className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-bold uppercase text-slate-400">Phone</p>
                    <p className="font-medium text-slate-900">
                      {inspectedAgent.phone || inspectedAgent.user?.phone || 'Not provided'}
                    </p>
                  </div>
                </div>
                <div className="sm:col-span-2 flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-bold uppercase text-slate-400">
                      Office Address &amp; City
                    </p>
                    <p className="font-medium text-slate-900">
                      {[inspectedMeta?.officeAddress, inspectedMeta?.city, inspectedMeta?.state]
                        .filter(Boolean)
                        .join(', ') || 'Not captured yet'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Bio */}
              <div>
                <p className="text-[11px] font-bold uppercase text-slate-500 mb-1 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  Professional Bio
                </p>
                <p className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 leading-relaxed">
                  {inspectedAgent.description || 'No description submitted.'}
                </p>
              </div>

              {/* Submitted Documents */}
              <div>
                <p className="text-[11px] font-bold uppercase text-slate-500 mb-2">
                  Submitted Verification Documents
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-xl border border-slate-200 bg-white">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">
                      RERA Document
                    </p>
                    <p className="font-semibold text-slate-800 mt-0.5 truncate">
                      {inspectedMeta?.reraDocumentName ||
                        (inspectedAgent.verification_document ? 'Attached on server' : 'Not uploaded')}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 bg-white">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">
                      Identity Document
                    </p>
                    <p className="font-semibold text-slate-800 mt-0.5 truncate">
                      {inspectedMeta?.idDocumentName || 'Not uploaded'}
                    </p>
                  </div>
                </div>
                {inspectedAgent.verification_document &&
                  inspectedAgent.verification_document.startsWith('http') && (
                    <a
                      href={inspectedAgent.verification_document}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-blue-600 font-semibold mt-2 hover:underline"
                    >
                      Open Backend Verification File
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
              </div>

              {/* Review History */}
              {inspectedMeta?.history && inspectedMeta.history.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold uppercase text-slate-500 mb-2 flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5" />
                    Verification Activity History
                  </p>
                  <div className="space-y-1.5 max-h-32 overflow-y-auto">
                    {inspectedMeta.history.map((entry, idx) => (
                      <div
                        key={`${entry.at}-${idx}`}
                        className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100"
                      >
                        <div>
                          <span className="font-bold text-slate-800">{entry.status}: </span>
                          <span className="text-slate-600">{entry.note}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 shrink-0 ml-2">
                          {new Date(entry.at).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Decision Controls */}
              <div className="border-t border-slate-200 pt-4 space-y-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Admin Review Remarks / Rejection Reason
                  </label>
                  <textarea
                    rows={2}
                    value={reviewRemarks}
                    onChange={(e) => setReviewRemarks(e.target.value)}
                    placeholder="Add verification feedback, RERA discrepancy notes, or rejection reason..."
                    className="w-full p-2.5 border border-slate-300 rounded-xl text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>

                {modalActionMode === 'corrections' && (
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-rose-700 mb-1">
                      Specific Corrections Required Before Approval
                    </label>
                    <input
                      type="text"
                      value={correctionText}
                      onChange={(e) => setCorrectionText(e.target.value)}
                      placeholder="e.g. Upload legible RERA certificate & update brokerage address"
                      className="w-full p-2.5 border border-rose-300 rounded-xl text-xs focus:outline-none focus:border-rose-500"
                    />
                  </div>
                )}

                {modalActionMode === 'none' ? (
                  <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setModalActionMode('corrections')}
                      className="px-3.5 py-2 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 font-semibold cursor-pointer"
                    >
                      Request Corrections
                    </button>
                    <button
                      type="button"
                      onClick={() => setModalActionMode('reject')}
                      className="px-3.5 py-2 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold cursor-pointer"
                    >
                      Reject
                    </button>
                    {(inspectedAgent.verification_status || '').toUpperCase() === 'VERIFIED' && (
                      <button
                        type="button"
                        onClick={() => setModalActionMode('suspend')}
                        className="px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold cursor-pointer"
                      >
                        Suspend
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={processingId === inspectedAgent.id}
                      onClick={() =>
                        applyVerificationDecision(inspectedAgent, 'VERIFIED', {
                          adminRemarks:
                            reviewRemarks.trim() ||
                            'RERA & identity documents verified by Admin.',
                          historyLabel: 'Verified & Approved',
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-60 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Approve Verification
                    </button>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-rose-800 font-medium">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>
                        Confirm updating status to{' '}
                        <strong>
                          {modalActionMode === 'suspend' ? 'SUSPENDED' : 'REJECTED'}
                        </strong>
                        ?
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setModalActionMode('none')}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={processingId === inspectedAgent.id}
                        onClick={() => {
                          const targetStatus =
                            modalActionMode === 'suspend' ? 'SUSPENDED' : 'REJECTED';
                          applyVerificationDecision(inspectedAgent, targetStatus, {
                            rejectionReason:
                              reviewRemarks.trim() ||
                              (modalActionMode === 'suspend'
                                ? 'Agent privileges suspended by Admin.'
                                : 'Verification declined during Admin review.'),
                            requiredCorrections:
                              modalActionMode === 'corrections'
                                ? correctionText.trim() ||
                                  reviewRemarks.trim() ||
                                  'Update RERA details & re-upload verification documents.'
                                : undefined,
                            adminRemarks: reviewRemarks.trim() || undefined,
                            historyLabel:
                              modalActionMode === 'corrections'
                                ? 'Resubmission Required'
                                : targetStatus,
                          });
                        }}
                        className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold disabled:opacity-60 cursor-pointer"
                      >
                        Confirm {modalActionMode === 'suspend' ? 'Suspend' : 'Reject'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
