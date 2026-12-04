import React, { useEffect, useState } from 'react';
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
  Edit3,
  AlertCircle
} from 'lucide-react';
import { SiteVisit, SiteVisitStatus } from '../../types/models';
import { visitsService, agentsService, tokenStorage, ApiError } from '../../api';

export const AgentVisitsView: React.FC = () => {
  const [agentVisits, setAgentVisits] = useState<SiteVisit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (!tokenStorage.getAccess()) {
      setLoading(false);
      return;
    }
    let active = true;
    const loadVisits = async () => {
      setLoading(true);
      setError(null);
      try {
        const agentRes = await agentsService.getMe();
        const myAgentId = agentRes?.data?.id;
        if (!myAgentId) {
          if (active) setAgentVisits([]);
          return;
        }
        const res = await visitsService.listByAgent(myAgentId);
        const items = Array.isArray(res?.data?.items) ? res.data.items : [];
        const mapped: SiteVisit[] = items.map((v) => ({
          id: v.id,
          user_id: v.user_id,
          agent_id: myAgentId,
          property_id: v.property_id,
          property_title: v.property?.title || `Property #${v.property_id}`,
          property_location: v.property?.address || v.property?.locality?.name || 'Site Visit',
          user_name: `Visitor Ref #VST-${v.id}`,
          user_phone: 'Protected · Coordinated via 99 Hectare Desk',
          requested_date: v.requested_date,
          visit_date: v.confirmed_date || v.requested_date,
          time_slot: new Date(v.confirmed_date || v.requested_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: (v.status as SiteVisitStatus) || 'REQUESTED',
          user_notes: v.user_notes || '',
          agent_notes: v.agent_notes || '',
          created_at: v.created_at,
        }));
        if (active) setAgentVisits(mapped);
      } catch (err) {
        if (active) setError(err instanceof ApiError ? err.message : 'Failed to load site visits.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadVisits();
    return () => { active = false; };
  }, []);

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
    setActionError(null);
    try {
      await visitsService.updateStatus(visitId, { status: 'CONFIRMED' });
      setAgentVisits((prev) => prev.map((v) => (v.id === visitId ? { ...v, status: 'CONFIRMED' } : v)));
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Failed to confirm visit.');
    }
  };

  const handleMarkCompleted = async (visitId: number) => {
    setActionError(null);
    try {
      await visitsService.updateStatus(visitId, { status: 'COMPLETED' });
      setAgentVisits((prev) => prev.map((v) => (v.id === visitId ? { ...v, status: 'COMPLETED' } : v)));
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Failed to mark visit completed.');
    }
  };

  const handleSaveNotes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNotesVisit) return;
    setActionError(null);
    try {
      await visitsService.updateStatus(editingNotesVisit.id, {
        status: editingNotesVisit.status,
        agent_notes: agentNoteText,
      });
      setAgentVisits((prev) =>
        prev.map((v) => (v.id === editingNotesVisit.id ? { ...v, agent_notes: agentNoteText } : v))
      );
      setEditingNotesVisit(null);
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Failed to save visit notes.');
    }
  };

  const handleCancelConfirm = async (reason?: string) => {
    if (!visitToCancel) return;
    setActionError(null);
    try {
      await visitsService.updateStatus(visitToCancel.id, {
        status: 'CANCELLED',
        cancellation_reason: reason,
      });
      setAgentVisits((prev) =>
        prev.map((v) => (v.id === visitToCancel.id ? { ...v, status: 'CANCELLED', cancellation_reason: reason } : v))
      );
      setVisitToCancel(null);
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Failed to cancel visit.');
      setVisitToCancel(null);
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
          Loading scheduled site visits...
        </div>
      )}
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
                      <p className="font-bold text-slate-900 mt-0.5">{visit.user_name || `Visitor Ref #VST-${visit.id}`}</p>
                      <p className="text-slate-500 text-[11px]">{visit.user_phone || 'Protected · Coordinated via 99 Hectare Desk'}</p>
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
