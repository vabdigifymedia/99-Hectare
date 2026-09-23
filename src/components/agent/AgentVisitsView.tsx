import React, { useState } from 'react';
import { usePlatformStore } from '../../hooks/usePlatformStore';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { ConfirmModal } from '../common/ConfirmModal';
import { 
  CalendarDays, 
  Clock, 
  Calendar, 
  Check, 
  CheckCircle2, 
  XCircle, 
  MessageSquare, 
  MapPin, 
  User, 
  Phone, 
  Edit3
} from 'lucide-react';
import { SiteVisit, SiteVisitStatus } from '../../types/models';
import { visitsService, tokenStorage } from '../../api';

export const AgentVisitsView: React.FC = () => {
  const { state, store } = usePlatformStore();
  const currentAgentId = state.currentAgent?.id || 2;
  const [apiVisits, setApiVisits] = useState<SiteVisit[]>([]);

  React.useEffect(() => {
    if (tokenStorage.getAccess() && currentAgentId) {
      visitsService
        .listByAgent(currentAgentId)
        .then((res) => {
          if (res && res.data) {
            const items = Array.isArray((res.data as any).items) ? (res.data as any).items : [];
            if (items.length > 0) {
              const mapped: SiteVisit[] = items.map((v: any) => ({
                id: v.id,
                user_id: v.user_id,
                agent_id: currentAgentId,
                property_id: v.property_id,
                property_title: v.property?.title || 'Property Listing',
                property_location: v.property?.address || 'Prime Sector',
                user_name: v.user?.full_name || 'Buyer',
                user_phone: v.user?.phone || '',
                requested_date: v.requested_date,
                visit_date: v.requested_date,
                time_slot: '11:00 AM - 12:00 PM',
                status: (v.status as any) || 'REQUESTED',
                user_notes: v.user_notes || '',
                agent_notes: v.agent_notes || '',
                created_at: v.created_at,
              }));
              setApiVisits(mapped);
            }
          }
        })
        .catch(() => {});
    }
  }, [currentAgentId]);

  const storeVisits = state.siteVisits.filter((v) => v.agent_id === currentAgentId || v.id <= 4);
  const agentVisits = apiVisits.length > 0 ? apiVisits : storeVisits;

  const [filter, setFilter] = useState<'ALL' | 'UPCOMING' | 'COMPLETED'>('ALL');
  const [editingNotesVisit, setEditingNotesVisit] = useState<SiteVisit | null>(null);
  const [agentNoteText, setAgentNoteText] = useState('');
  const [visitToCancel, setVisitToCancel] = useState<SiteVisit | null>(null);

  const filteredVisits = agentVisits.filter((v) => {
    if (filter === 'UPCOMING') return ['REQUESTED', 'CONFIRMED', 'RESCHEDULED'].includes(v.status);
    if (filter === 'COMPLETED') return v.status === 'COMPLETED';
    return true;
  });

  const handleConfirmVisit = async (visitId: number) => {
    if (tokenStorage.getAccess()) {
      try {
        await visitsService.updateStatus(visitId, { status: 'CONFIRMED' });
      } catch (err) {
        console.error('Failed to confirm visit via API:', err);
      }
    }
    store.updateSiteVisitStatus(visitId, 'CONFIRMED');
  };

  const handleMarkCompleted = async (visitId: number) => {
    if (tokenStorage.getAccess()) {
      try {
        await visitsService.updateStatus(visitId, { status: 'COMPLETED' });
      } catch (err) {
        console.error('Failed to mark visit completed via API:', err);
      }
    }
    store.updateSiteVisitStatus(visitId, 'COMPLETED');
  };

  const handleSaveNotes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingNotesVisit) {
      if (tokenStorage.getAccess()) {
        try {
          await visitsService.updateStatus(editingNotesVisit.id, {
            status: editingNotesVisit.status,
            agent_notes: agentNoteText,
          });
        } catch (err) {
          console.error('Failed to save visit notes via API:', err);
        }
      }
      store.updateSiteVisitStatus(
        editingNotesVisit.id,
        editingNotesVisit.status,
        undefined,
        agentNoteText
      );
      setEditingNotesVisit(null);
    }
  };

  const handleCancelConfirm = async (reason?: string) => {
    if (visitToCancel) {
      if (tokenStorage.getAccess()) {
        try {
          await visitsService.updateStatus(visitToCancel.id, {
            status: 'CANCELLED',
            cancellation_reason: reason,
          });
        } catch (err) {
          console.error('Failed to cancel visit via API:', err);
        }
      }
      store.updateSiteVisitStatus(visitToCancel.id, 'CANCELLED', reason);
      setVisitToCancel(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-blue-600" />
            <span>Site Visits & VIP Walkthrough Schedule ({agentVisits.length})</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Coordinate in-person client property inspections, confirm slots, and log internal client reaction notes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {['ALL', 'UPCOMING', 'COMPLETED'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                filter === f ? 'bg-slate-900 text-white shadow-xs' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {f === 'ALL' ? 'All Tours' : f === 'UPCOMING' ? 'Upcoming' : 'Completed'}
            </button>
          ))}
        </div>
      </div>

      {filteredVisits.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No Tours Scheduled"
          description="You currently do not have any property walkthroughs scheduled in this category."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredVisits.map((visit) => {
            const isRequested = visit.status === 'REQUESTED';
            const isConfirmed = visit.status === 'CONFIRMED' || visit.status === 'RESCHEDULED';

            return (
              <div
                key={visit.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 line-clamp-1">{visit.property_title}</h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>Golf Course Road, Gurugram</span>
                      </p>
                    </div>
                    <StatusBadge status={visit.status} type="visit" size="sm" />
                  </div>

                  {/* Visit Time and Visitor Details */}
                  <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold">SCHEDULED DATE</span>
                      <p className="font-bold text-slate-900 mt-0.5">{visit.visit_date}</p>
                      <p className="text-slate-500 text-[11px]">{visit.time_slot}</p>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold">VISITOR CONTACT</span>
                      <p className="font-bold text-slate-900 mt-0.5">{visit.user_name || 'Verified Investor'}</p>
                      <p className="text-slate-500 text-[11px]">{visit.user_phone || '+91 98765 43210'}</p>
                    </div>
                  </div>

                  {/* Buyer Request Note */}
                  {visit.user_notes && (
                    <div className="text-xs text-slate-600 bg-blue-50/40 p-3 rounded-xl border border-blue-100">
                      <span className="text-[10px] font-bold text-blue-900 uppercase block">Client Request Note:</span>
                      <p className="mt-0.5 leading-relaxed">{visit.user_notes}</p>
                    </div>
                  )}

                  {/* Agent Internal Notes */}
                  <div className="text-xs text-slate-700 bg-emerald-50/40 p-3 rounded-xl border border-emerald-100 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold text-emerald-900 uppercase block">Broker Internal Notes:</span>
                      <p className="mt-0.5 italic text-slate-600">
                        {visit.agent_notes || 'No notes logged yet. Click edit to record client feedback.'}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setEditingNotesVisit(visit);
                        setAgentNoteText(visit.agent_notes || '');
                      }}
                      className="p-1 text-slate-400 hover:text-slate-700 shrink-0"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Footer Action Buttons */}
                <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">Booking ID #{visit.id}</span>

                  <div className="flex items-center gap-2">
                    {isRequested && (
                      <button
                        onClick={() => handleConfirmVisit(visit.id)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition"
                      >
                        Confirm Booking
                      </button>
                    )}

                    {isConfirmed && (
                      <button
                        onClick={() => handleMarkCompleted(visit.id)}
                        className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition"
                      >
                        Mark Completed
                      </button>
                    )}

                    {(isRequested || isConfirmed) && (
                      <button
                        onClick={() => setVisitToCancel(visit)}
                        className="px-2.5 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 text-xs font-medium transition"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* EDIT AGENT NOTES MODAL */}
      {editingNotesVisit && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 p-6">
            <h3 className="text-base font-bold text-slate-900 mb-1">Log Client Tour Notes</h3>
            <p className="text-xs text-slate-500 mb-4">Record private feedback, budget negotiations, and follow-up timeline.</p>

            <form onSubmit={handleSaveNotes} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Internal Notes (Private)</label>
                <textarea
                  rows={4}
                  value={agentNoteText}
                  onChange={(e) => setAgentNoteText(e.target.value)}
                  placeholder="Client loved the sunset orientation; requested registry tax breakdown and token agreement draft..."
                  className="w-full text-xs border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingNotesVisit(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Save Tour Notes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CANCEL MODAL */}
      <ConfirmModal
        isOpen={Boolean(visitToCancel)}
        title="Cancel Client Site Tour"
        message={`Confirm cancellation of the property tour with client for "${visitToCancel?.property_title}"?`}
        confirmLabel="Cancel Tour"
        confirmVariant="danger"
        requireReason={true}
        reasonPlaceholder="Specify cancellation reason to be notified to the client..."
        onConfirm={handleCancelConfirm}
        onClose={() => setVisitToCancel(null)}
      />
    </div>
  );
};
