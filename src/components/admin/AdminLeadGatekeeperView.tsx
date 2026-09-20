import React, { useState } from 'react';
import { usePlatformStore } from '../../hooks/usePlatformStore';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { ConfirmModal } from '../common/ConfirmModal';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Lock, 
  Unlock, 
  Check, 
  X, 
  User, 
  Phone, 
  Mail, 
  MessageSquare, 
  Building2, 
  Calendar,
  Filter,
  Eye
} from 'lucide-react';
import { Inquiry } from '../../types/models';

export const AdminLeadGatekeeperView: React.FC = () => {
  const { state, store } = usePlatformStore();
  const [filter, setFilter] = useState<'PENDING' | 'APPROVED' | 'ALL'>('PENDING');
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const [inquiryToReject, setInquiryToReject] = useState<Inquiry | null>(null);

  const filteredInquiries = state.inquiries.filter((inq) => {
    if (filter === 'PENDING') return !inq.is_admin_approved;
    if (filter === 'APPROVED') return inq.is_admin_approved;
    return true;
  });

  const handleApprove = (inquiry: Inquiry) => {
    store.approveInquiry(inquiry.id);
  };

  const handleRejectConfirm = (reason?: string) => {
    if (inquiryToReject) {
      store.rejectInquiry(inquiryToReject.id, reason);
      setInquiryToReject(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Lock className="w-5 h-5 text-amber-600" />
            <span>Lead Gatekeeper Moderation Queue ({state.inquiries.length})</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit buyer leads. Once approved, contact coordinates are unmasked and transmitted to the broker CRM.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {[
            { id: 'PENDING', label: 'Pending Review', count: state.inquiries.filter(i => !i.is_admin_approved).length },
            { id: 'APPROVED', label: 'Approved Leads', count: state.inquiries.filter(i => i.is_admin_approved).length },
            { id: 'ALL', label: 'All Inquiries', count: state.inquiries.length },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
                filter === tab.id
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

      {filteredInquiries.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="Queue Empty"
          description="There are no buyer leads requiring compliance auditing in this view."
        />
      ) : (
        <div className="space-y-4">
          {filteredInquiries.map((inquiry) => (
            <div
              key={inquiry.id}
              className={`bg-white rounded-2xl border p-5 shadow-xs transition flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                !inquiry.is_admin_approved ? 'border-amber-200 bg-amber-50/10' : 'border-slate-200/80'
              }`}
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-900">Lead #{inquiry.id}</span>
                  {inquiry.is_admin_approved ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <Unlock className="w-3 h-3" />
                      <span>Approved (Unmasked to Agent)</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300">
                      <Lock className="w-3 h-3 text-amber-600" />
                      <span>Pending Gatekeeper Approval (Masked)</span>
                    </span>
                  )}
                  <StatusBadge status={inquiry.status} type="inquiry" size="sm" />
                </div>

                {/* Buyer Credentials */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400 block uppercase">BUYER FULL NAME</span>
                    <span className="font-bold text-slate-900">{inquiry.name}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400 block uppercase">BUYER PHONE</span>
                    <span className="font-bold text-slate-900">{inquiry.phone}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400 block uppercase">BUYER EMAIL</span>
                    <span className="font-bold text-slate-900">{inquiry.email}</span>
                  </div>
                </div>

                {/* Property & Message */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                  <p className="font-semibold text-slate-800">
                    Target Property: <span className="text-blue-600">{inquiry.property_title || inquiry.project_name || 'Marketplace Property'}</span>
                  </p>
                  <p className="text-slate-600 italic">"{inquiry.message}"</p>
                  <div className="flex items-center gap-3 text-[10px] text-slate-400 pt-1">
                    <span>Target Broker: {inquiry.agent_name || 'Horizon Luxury Realty'}</span>
                    <span>•</span>
                    <span>Originated: {new Date(inquiry.created_at).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                {!inquiry.is_admin_approved ? (
                  <>
                    <button
                      onClick={() => handleApprove(inquiry)}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5"
                    >
                      <Check className="w-4 h-4" />
                      <span>Approve & Unmask</span>
                    </button>
                    <button
                      onClick={() => setInquiryToReject(inquiry)}
                      className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold text-xs border border-rose-200 transition flex items-center gap-1.5"
                    >
                      <X className="w-4 h-4" />
                      <span>Reject / Spam</span>
                    </button>
                  </>
                ) : (
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                    ✓ Transmitted to Broker CRM
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* REJECT LEAD MODAL */}
      <ConfirmModal
        isOpen={Boolean(inquiryToReject)}
        title="Reject Buyer Lead"
        message={`Confirm rejection of Lead #${inquiryToReject?.id} from buyer "${inquiryToReject?.name}"? The inquiry will be marked as rejected and kept permanently masked.`}
        confirmLabel="Reject Lead"
        confirmVariant="danger"
        requireReason={true}
        reasonPlaceholder="Specify rejection reason (e.g., fraudulent phone, test inquiry, bot spam)..."
        onConfirm={handleRejectConfirm}
        onClose={() => setInquiryToReject(null)}
      />
    </div>
  );
};
