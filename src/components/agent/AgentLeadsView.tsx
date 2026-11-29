import React, { useState, useEffect } from 'react';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { 
  Users, 
  ShieldAlert, 
  ShieldCheck, 
  Lock, 
  Phone, 
  Mail, 
  MessageSquare, 
  Calendar, 
  Filter, 
  CheckCircle2, 
  X,
  ExternalLink,
  ChevronDown,
  AlertCircle
} from 'lucide-react';
import { Inquiry, InquiryStatus } from '../../types/models';
import { inquiriesService, tokenStorage, ApiError } from '../../api';

interface AgentLeadsViewProps {
  onNavigateRoute: (route: string) => void;
}

export const AgentLeadsView: React.FC<AgentLeadsViewProps> = ({ onNavigateRoute }) => {
  const [agentInquiries, setAgentInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (!tokenStorage.getAccess()) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    inquiriesService
      .listReceived()
      .then((res) => {
        const rows = Array.isArray(res?.data) ? res.data : [];
        const mapped: Inquiry[] = rows.map((item) => ({
          id: item.id,
          user_id: item.user_id,
          user_name: item.name || 'Buyer',
          user_email: item.email || '',
          user_phone: item.phone || '',
          property_id: item.property_id || undefined,
          property_title: item.property?.title,
          agent_id: item.agent_id || undefined,
          message: item.message || '',
          status: (item.status as InquiryStatus) || 'NEW',
          source: item.source || 'portal',
          is_admin_approved: item.is_admin_approved,
          admin_notes: item.admin_notes || undefined,
          created_at: item.created_at,
        }));
        setAgentInquiries(mapped);
      })
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : 'Failed to load leads.');
      })
      .finally(() => setLoading(false));
  }, []);

  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);

  const filteredInquiries = agentInquiries.filter((inq) => {
    if (filterStatus === 'ALL') return true;
    if (filterStatus === 'APPROVED') return inq.is_admin_approved;
    if (filterStatus === 'PENDING_APPROVAL') return !inq.is_admin_approved;
    return inq.status === filterStatus;
  });

  const handleStatusUpdate = async (id: number, nextStatus: InquiryStatus) => {
    setActionError(null);
    try {
      await inquiriesService.update(id, { status: nextStatus });
      setAgentInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status: nextStatus } : i)));
      if (selectedInquiry && selectedInquiry.id === id) {
        setSelectedInquiry((prev) => (prev ? { ...prev, status: nextStatus } : null));
      }
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Failed to update lead status.');
    }
  };

  return (
    <div className="space-y-6">
      {(error || actionError) && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error || actionError}</span>
        </div>
      )}
      {loading && (
        <div className="p-4 rounded-xl bg-white border border-slate-200 text-xs text-slate-500">
          Loading received leads...
        </div>
      )}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            <span>Lead Gatekeeper & CRM Pipeline ({agentInquiries.length})</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Admin-verified buyer inquiries. Strictly protected by Lead Gatekeeper masking protocols.
          </p>
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="text-xs border border-slate-300 rounded-lg px-3 py-1.5 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">All Leads ({agentInquiries.length})</option>
            <option value="APPROVED">Admin Approved ({agentInquiries.filter(i => i.is_admin_approved).length})</option>
            <option value="PENDING_APPROVAL">Pending Verification ({agentInquiries.filter(i => !i.is_admin_approved).length})</option>
            <option value="NEW">New</option>
            <option value="CONTACTED">Contacted</option>
            <option value="INTERESTED">Interested</option>
            <option value="CONVERTED">Converted</option>
          </select>
        </div>
      </div>

      {/* Security Gatekeeper Policy Banner */}
      <div className="p-4 rounded-xl bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-blue-300">Lead Gatekeeper Protocol Active</h4>
            <p className="text-xs text-slate-300 mt-0.5">
              Unverified buyer identities remain encrypted until platform compliance verifies genuine purchasing intent.
            </p>
          </div>
        </div>
        <span className="text-[11px] px-3 py-1 rounded-full bg-slate-800 text-slate-300 font-medium whitespace-nowrap">
          Spam Prevention & Data Privacy
        </span>
      </div>

      {filteredInquiries.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No Leads Found"
          description="No buyer inquiries match your current filter criteria."
        />
      ) : (
        <div className="space-y-4">
          {filteredInquiries.map((inquiry) => {
            const isApproved = inquiry.is_admin_approved;

            return (
              <div
                key={inquiry.id}
                className={`bg-white rounded-2xl border p-5 shadow-xs transition ${
                  isApproved ? 'border-slate-200/80 hover:shadow-md' : 'border-amber-200 bg-amber-50/10'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  {/* Lead Info & Property */}
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {isApproved ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <ShieldCheck className="w-3 h-3" />
                          <span>Admin Approved Lead</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300 animate-pulse">
                          <Lock className="w-3 h-3 text-amber-600" />
                          <span>Pending Admin Approval (Identity Masked)</span>
                        </span>
                      )}

                      <StatusBadge status={inquiry.status} type="inquiry" size="sm" />
                      <span className="text-[11px] text-slate-400">
                        {new Date(inquiry.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="pt-1">
                      {/* Name display: Masked vs Unmasked */}
                      <div className="flex items-center gap-3">
                        <span className="text-base font-bold text-slate-900">
                          {isApproved ? inquiry.name : '•••••••• ••••••••'}
                        </span>
                        {!isApproved && (
                          <span className="text-[10px] font-medium text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
                            Masked Buyer
                          </span>
                        )}
                      </div>

                      {/* Property or Project context */}
                      <p className="text-xs text-slate-600 mt-1 font-medium">
                        Interest in: <span className="text-slate-900 font-bold">{inquiry.property_title || inquiry.project_name || 'General Inventory'}</span>
                      </p>

                      {/* Message preview */}
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2 italic">
                        {isApproved
                          ? `"${inquiry.message}"`
                          : '[Confidential buyer inquiry text is locked until admin approval]'}
                      </p>
                    </div>

                    {/* Contact Details Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
                      <div className="flex items-center gap-2 text-slate-600">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        <span>{isApproved ? inquiry.phone : '+91 ••••• •••••'}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-600">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        <span>{isApproved ? inquiry.email : '••••••••••••@••••.com'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions & CRM Pipeline Stage */}
                  <div className="flex flex-col sm:flex-row md:flex-col items-end justify-between gap-3 border-t md:border-t-0 pt-3 md:pt-0 shrink-0">
                    {isApproved ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={`tel:${inquiry.phone}`}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>Direct Call</span>
                        </a>
                        <a
                          href={`mailto:${inquiry.email}`}
                          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1.5 transition"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>Email</span>
                        </a>
                      </div>
                    ) : (
                      <button
                        disabled
                        title="Contact locked until admin approval"
                        className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-400 text-xs font-medium flex items-center gap-1.5 cursor-not-allowed border border-slate-200"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Contact Info Locked</span>
                      </button>
                    )}

                    {/* Stage Selector */}
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-slate-400 text-[11px]">Pipeline Stage:</span>
                      <select
                        value={inquiry.status}
                        onChange={(e) => handleStatusUpdate(inquiry.id, e.target.value as InquiryStatus)}
                        className="text-xs font-semibold border border-slate-300 rounded-lg px-2 py-1 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="NEW">New Lead</option>
                        <option value="CONTACTED">Contacted</option>
                        <option value="INTERESTED">Interested</option>
                        <option value="VISITED">Visited</option>
                        <option value="CONVERTED">Converted / Deal Done</option>
                        <option value="CLOSED">Closed</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
