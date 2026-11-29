import React, { useState } from 'react';
import { usePlatformStore } from '../../hooks/usePlatformStore';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { AlertCircle, Plus, X, ShieldAlert } from 'lucide-react';
import { Report } from '../../types/models';
import { reportsService, propertiesService, tokenStorage, ApiError } from '../../api';

interface UserReportsViewProps {
  onNavigateRoute?: (route: string) => void;
}

export const UserReportsView: React.FC<UserReportsViewProps> = () => {
  const { state, store } = usePlatformStore();
  const [apiReports, setApiReports] = useState<Report[]>([]);
  const [propertyOptions, setPropertyOptions] = useState<{ id: number; title: string }[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchMyReports = React.useCallback(() => {
    if (!tokenStorage.getAccess()) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError('');
    reportsService
      .listMine()
      .then((res) => {
        if (res && Array.isArray(res.data)) {
          const mapped: Report[] = res.data.map((r) => ({
            id: r.id,
            reporter_id: r.reporter_id,
            reporter_name: state.currentUser?.full_name || 'Me',
            property_id: r.property_id || undefined,
            reported_property_title: r.property_id ? `Property #${r.property_id}` : 'Reported Listing',
            agent_id: r.agent_id || undefined,
            builder_id: r.builder_id || undefined,
            reported_user_id: r.reported_user_id || undefined,
            reason: (r.reason as any) || 'MISLEADING_INFORMATION',
            description: r.description || '',
            status: (r.status as any) || 'OPEN',
            resolution_notes: r.admin_notes || undefined,
            resolved_by: r.resolved_by || undefined,
            resolved_at: r.resolved_at || undefined,
            created_at: r.created_at,
            updated_at: r.updated_at,
          }));
          setApiReports(mapped);
        }
      })
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : 'Unable to load reports.');
      })
      .finally(() => setIsLoading(false));
  }, [state.currentUser?.full_name]);

  React.useEffect(() => {
    fetchMyReports();
    propertiesService
      .list({ page: 1, page_size: 50 })
      .then((res) => {
        if (res?.data && res.data.length > 0) {
          setPropertyOptions(res.data.map((p) => ({ id: p.id, title: p.title })));
          setPropertyId(res.data[0].id);
        }
      })
      .catch(() => {});
  }, [fetchMyReports]);

  const userReports = apiReports;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [reason, setReason] = useState('MISLEADING_INFORMATION');
  const [description, setDescription] = useState('');
  const [propertyId, setPropertyId] = useState<number>(1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      await reportsService.create({
        property_id: propertyId,
        reason,
        description,
      });
      store.addReport({
        property_id: propertyId,
        reported_property_title: propertyOptions.find((p) => p.id === propertyId)?.title || `Property #${propertyId}`,
        reason,
        description,
      });
      await fetchMyReports();
      setIsModalOpen(false);
      setDescription('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to submit report.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-rose-500" />
            <span>My Reports & Trust Tickets ({userReports.length})</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Reports submitted for fraudulent listings, price mismatches, or broker misconduct.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-rose-600 hover:bg-rose-700 text-white shadow-xs transition"
        >
          <Plus className="w-4 h-4" />
          <span>Report an Issue</span>
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
          Loading reports...
        </div>
      ) : userReports.length === 0 ? (
        <EmptyState
          icon={ShieldAlert}
          title="No Active Reports"
          description="If you ever encounter suspicious pricing, unauthorized broker listings, or inaccurate photos, submit a report here."
          actionText="File New Report"
          onAction={() => setIsModalOpen(true)}
        />
      ) : (
        <div className="space-y-4">
          {userReports.map((rep) => (
            <div
              key={rep.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 uppercase">
                    {rep.reason.replace(/_/g, ' ')}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900">
                    {rep.reported_property_title || 'Reported Entity'}
                  </h3>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">{rep.description}</p>

                {rep.resolution_notes && (
                  <div className="text-xs text-emerald-800 bg-emerald-50 p-3 rounded-lg border border-emerald-200">
                    <span className="font-semibold block text-[10px] uppercase">Admin Resolution:</span>
                    <p className="mt-0.5">{rep.resolution_notes}</p>
                  </div>
                )}

                <div className="flex items-center gap-3 text-[11px] text-slate-400 pt-1">
                  <span>Ticket #{rep.id}</span>
                  <span>•</span>
                  <span>Filed {new Date(rep.created_at).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="shrink-0">
                <StatusBadge status={rep.status} type="report" size="sm" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUBMIT REPORT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rose-600" />
                <span>File Trust & Safety Report</span>
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Target Property</label>
                <select
                  value={propertyId}
                  onChange={(e) => setPropertyId(Number(e.target.value))}
                  className="w-full text-sm border border-slate-300 rounded-lg p-2.5 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {propertyOptions.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Reason Category</label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full text-sm border border-slate-300 rounded-lg p-2.5 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="MISLEADING_INFORMATION">Inaccurate / Misleading Information</option>
                  <option value="FAKE_LISTING">Fake or Already Sold Listing</option>
                  <option value="PRICE_DISCREPANCY">Price Discrepancy / Demanding Higher Cash</option>
                  <option value="SPAM">Spam / Duplicate Posting</option>
                  <option value="UNAUTHORIZED_BROKER">Unauthorized Agent / No Seller Mandate</option>
                  <option value="OTHER">Other Compliance Concern</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Detailed Description</label>
                <textarea
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide exact details or evidence to assist our audit team..."
                  className="w-full text-sm border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold rounded-lg bg-rose-600 hover:bg-rose-700 text-white"
                >
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
