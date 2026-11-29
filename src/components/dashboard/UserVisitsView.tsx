import React, { useState, useEffect } from 'react';
import { usePlatformStore } from '../../hooks/usePlatformStore';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { ConfirmModal } from '../common/ConfirmModal';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  XCircle, 
  CalendarDays, 
  User, 
  ExternalLink,
  MessageSquare
} from 'lucide-react';
import { SiteVisit } from '../../types/models';
import { authService, visitsService, tokenStorage, ApiError } from '../../api';

interface UserVisitsViewProps {
  onNavigateRoute: (route: string) => void;
  onExploreProperties?: () => void;
}

export const UserVisitsView: React.FC<UserVisitsViewProps> = ({ onNavigateRoute }) => {
  const { store } = usePlatformStore();
  const [apiVisits, setApiVisits] = useState<SiteVisit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchVisits = React.useCallback(async () => {
    if (!tokenStorage.getAccess()) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const meRes = await authService.me();
      const userId = meRes?.data?.id;
      if (!userId) {
        setIsLoading(false);
        return;
      }
      const res = await visitsService.listByUser(userId);
      if (res && Array.isArray(res.data)) {
        const mapped: SiteVisit[] = (res.data as any[]).map((v) => ({
          id: v.id,
          user_id: v.user_id,
          agent_id: v.agent_id,
          property_id: v.property_id,
          property_title: v.property?.title || `Property #${v.property_id}`,
          property_location: v.property?.address || 'Prime Sector',
          user_name: v.user?.full_name || meRes.data.full_name || 'User',
          user_phone: v.user?.phone || meRes.data.phone || '',
          requested_date: v.requested_date,
          visit_date: v.requested_date ? String(v.requested_date).split('T')[0] : '',
          time_slot: v.requested_date && String(v.requested_date).includes('T')
            ? new Date(v.requested_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : '11:00 AM - 12:00 PM',
          status: (v.status as any) || 'REQUESTED',
          user_notes: v.user_notes || '',
          agent_notes: v.agent_notes || '',
          created_at: v.created_at,
        }));
        setApiVisits(mapped);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to load site visits.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVisits();
  }, [fetchVisits]);

  const userVisits = apiVisits;

  const [visitToCancel, setVisitToCancel] = useState<SiteVisit | null>(null);
  const [reschedulingVisit, setReschedulingVisit] = useState<SiteVisit | null>(null);
  const [newDate, setNewDate] = useState('');
  const [newSlot, setNewSlot] = useState('11:00 AM - 12:00 PM');

  const handleCancelConfirm = async (reason?: string) => {
    if (visitToCancel) {
      try {
        await visitsService.updateStatus(visitToCancel.id, {
          status: 'CANCELLED',
          cancellation_reason: reason,
        });
        store.updateSiteVisitStatus(visitToCancel.id, 'CANCELLED', reason);
        await fetchVisits();
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Failed to cancel visit.');
      }
      setVisitToCancel(null);
    }
  };

  const handleRescheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reschedulingVisit && newDate) {
      try {
        await visitsService.updateStatus(reschedulingVisit.id, {
          status: 'RESCHEDULED',
          confirmed_date: `${newDate}T11:00:00`,
        });
        store.rescheduleSiteVisit(reschedulingVisit.id, newDate, newSlot);
        await fetchVisits();
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Failed to reschedule visit.');
      }
      setReschedulingVisit(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-blue-600" />
            <span>Site Visits & Property Tours ({userVisits.length})</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Coordinate in-person and guided VIP architectural walk-throughs with verified sales advisors.
          </p>
        </div>
        <button
          onClick={() => onNavigateRoute('/buy')}
          className="px-4 py-2 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition"
        >
          Schedule New Visit
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
          Loading scheduled visits...
        </div>
      ) : userVisits.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No Site Visits Booked"
          description="Schedule a private property tour from any listing page to experience the luxury residences in person."
          actionText="Browse Available Properties"
          onAction={() => onNavigateRoute('/buy')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {userVisits.map((visit) => {
            const isPendingOrConfirmed = ['REQUESTED', 'CONFIRMED', 'RESCHEDULED'].includes(visit.status);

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
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>Golf Course Road, Gurugram</span>
                      </p>
                    </div>
                    <StatusBadge status={visit.status} type="visit" size="sm" />
                  </div>

                  {/* Visit Date & Time Block */}
                  <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
                      <div>
                        <span className="text-slate-400 text-[10px] block">DATE</span>
                        <span className="font-semibold text-slate-800">{visit.visit_date}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-blue-600 shrink-0" />
                      <div>
                        <span className="text-slate-400 text-[10px] block">TIME SLOT</span>
                        <span className="font-semibold text-slate-800">{visit.time_slot}</span>
                      </div>
                    </div>
                  </div>

                  {/* Notes */}
                  {visit.user_notes && (
                    <div className="text-xs text-slate-600 bg-blue-50/50 p-3 rounded-lg border border-blue-100">
                      <span className="font-semibold text-blue-900 block text-[10px] uppercase">My Note:</span>
                      <p className="mt-0.5">{visit.user_notes}</p>
                    </div>
                  )}

                  {visit.agent_notes && (
                    <div className="text-xs text-slate-600 bg-emerald-50/50 p-3 rounded-lg border border-emerald-100">
                      <span className="font-semibold text-emerald-900 block text-[10px] uppercase">Advisor Note:</span>
                      <p className="mt-0.5">{visit.agent_notes}</p>
                    </div>
                  )}
                </div>

                {/* Card Footer Actions */}
                <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">Advisory: {visit.agent_name || 'Horizon Luxury Realty'}</span>

                  <div className="flex items-center gap-2">
                    {isPendingOrConfirmed && (
                      <>
                        <button
                          onClick={() => {
                            setReschedulingVisit(visit);
                            setNewDate(visit.visit_date);
                            setNewSlot(visit.time_slot);
                          }}
                          className="px-2.5 py-1 text-xs font-medium rounded-lg text-slate-700 hover:bg-slate-100 transition"
                        >
                          Reschedule
                        </button>
                        <button
                          onClick={() => setVisitToCancel(visit)}
                          className="px-2.5 py-1 text-xs font-medium rounded-lg text-rose-600 hover:bg-rose-50 transition"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CANCEL MODAL */}
      <ConfirmModal
        isOpen={Boolean(visitToCancel)}
        title="Cancel Scheduled Visit"
        message={`Are you sure you wish to cancel your scheduled property visit for "${visitToCancel?.property_title}"?`}
        confirmLabel="Confirm Cancellation"
        confirmVariant="danger"
        requireReason={true}
        reasonPlaceholder="Please state your reason for cancellation (e.g., timing clash, booked another property)..."
        onConfirm={handleCancelConfirm}
        onClose={() => setVisitToCancel(null)}
      />

      {/* RESCHEDULE MODAL */}
      {reschedulingVisit && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 p-6">
            <h3 className="text-base font-bold text-slate-900 mb-1">Reschedule Site Tour</h3>
            <p className="text-xs text-slate-500 mb-4">
              Select a new date and preferred inspection time window for {reschedulingVisit.property_title}.
            </p>

            <form onSubmit={handleRescheduleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">New Visit Date</label>
                <input
                  type="date"
                  required
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full text-sm border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">New Time Slot</label>
                <select
                  value={newSlot}
                  onChange={(e) => setNewSlot(e.target.value)}
                  className="w-full text-sm border border-slate-300 rounded-lg p-2.5 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="10:00 AM - 11:00 AM">10:00 AM - 11:00 AM (Morning)</option>
                  <option value="11:00 AM - 12:00 PM">11:00 AM - 12:00 PM</option>
                  <option value="02:00 PM - 03:00 PM">02:00 PM - 03:00 PM (Afternoon)</option>
                  <option value="04:00 PM - 05:00 PM">04:00 PM - 05:00 PM (Sunset / Evening)</option>
                  <option value="05:00 PM - 06:00 PM">05:00 PM - 06:00 PM</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setReschedulingVisit(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Confirm New Slot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
