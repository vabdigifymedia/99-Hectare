import React, { useState } from 'react';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { ConfirmModal } from '../common/ConfirmModal';
import { 
  ShieldAlert, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  MessageSquare, 
  FileText, 
  ExternalLink,
  ShieldCheck,
  Check
} from 'lucide-react';
import { Report, ReportStatus } from '../../types/models';
import { adminReportsService, tokenStorage, ApiError } from '../../api';

export const AdminReportsView: React.FC = () => {
  const [filter, setFilter] = useState<string>('ALL');
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [resolutionText, setResolutionText] = useState('');
  const [apiReports, setApiReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAdminReports = React.useCallback(async () => {
    if (!tokenStorage.getAccess()) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await adminReportsService.list({ page_size: 100 });
      if (res && Array.isArray(res.data)) {
        const mapped: Report[] = res.data.map((r) => ({
          id: r.id,
          reporter_id: r.reporter_id,
          reporter_name: `User #${r.reporter_id}`,
          property_id: r.property_id || undefined,
          reported_property_title: r.property_id ? `Property #${r.property_id}` : r.agent_id ? `Agent #${r.agent_id}` : 'Reported Entity',
          agent_id: r.agent_id || undefined,
          builder_id: r.builder_id || undefined,
          reported_user_id: r.reported_user_id || undefined,
          reason: (r.reason as any) || 'MISLEADING_INFORMATION',
          description: r.description || '',
          status: (r.status as ReportStatus) || 'OPEN',
          resolution_notes: r.admin_notes || undefined,
          resolved_by: r.resolved_by || undefined,
          resolved_at: r.resolved_at || undefined,
          created_at: r.created_at,
          updated_at: r.updated_at,
        }));
        setApiReports(mapped);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load reports.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchAdminReports();
  }, [fetchAdminReports]);

  const filteredReports = apiReports.filter((r) => {
    if (filter === 'ALL') return true;
    return r.status === filter;
  });

  const handleOpenResolveModal = (rep: Report) => {
    setSelectedReport(rep);
    setResolutionText(rep.resolution_notes || 'Investigated property documents and verified seller compliance.');
  };

  const handleResolveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReport) return;
    setError(null);
    try {
      await adminReportsService.resolve(selectedReport.id, { admin_notes: resolutionText });
      await fetchAdminReports();
      setSelectedReport(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to resolve report.');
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
          Loading safety reports...
        </div>
      )}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-600" />
            <span>Trust, Safety & Fraud Complaint Moderation ({apiReports.length})</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Resolve buyer grievances, duplicate listing complaints, and unauthorized broker reports.
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-semibold">
          {[
            { id: 'ALL', label: 'All Reports', count: apiReports.length },
            { id: 'OPEN', label: 'Open / Pending', count: apiReports.filter(r => r.status === 'OPEN').length },
            { id: 'UNDER_REVIEW', label: 'Under Review', count: apiReports.filter(r => r.status === 'UNDER_REVIEW').length },
            { id: 'RESOLVED', label: 'Resolved', count: apiReports.filter(r => r.status === 'RESOLVED').length },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition flex items-center gap-1.5 ${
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

      {filteredReports.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="Zero Compliance Issues"
          description="There are currently no open buyer complaints or fraud tickets in this category."
        />
      ) : (
        <div className="space-y-4">
          {filteredReports.map((rep) => (
            <div
              key={rep.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col md:flex-row md:items-start justify-between gap-4"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-900">Case #{rep.id}</span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 uppercase">
                    {rep.reason.replace(/_/g, ' ')}
                  </span>
                  <StatusBadge status={rep.status} type="report" size="sm" />
                  <span className="text-[11px] text-slate-400">
                    Logged {new Date(rep.created_at).toLocaleDateString()}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900">
                  Listing Under Scrutiny: {rep.reported_property_title || 'Marketplace Entity'}
                </h3>

                <p className="text-xs text-slate-600 leading-relaxed max-w-3xl bg-slate-50 p-3 rounded-xl border border-slate-100">
                  "{rep.description}"
                </p>

                {rep.resolution_notes && (
                  <div className="text-xs text-emerald-800 bg-emerald-50 p-3 rounded-xl border border-emerald-200">
                    <strong className="block text-[10px] uppercase font-bold text-emerald-900">Resolution Logged:</strong>
                    <p className="mt-0.5">{rep.resolution_notes}</p>
                  </div>
                )}
              </div>

              <div className="shrink-0 flex items-center gap-2 self-end md:self-start">
                {rep.status !== 'RESOLVED' ? (
                  <button
                    onClick={() => handleOpenResolveModal(rep)}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>Resolve Case</span>
                  </button>
                ) : (
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                    Case Resolved
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* RESOLVE MODAL */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 p-6">
            <h3 className="text-base font-bold text-slate-900 mb-1">Resolve Safety Ticket #{selectedReport.id}</h3>
            <p className="text-xs text-slate-500 mb-4">
              Enter official findings, penalties applied, or corrective actions taken.
            </p>

            <form onSubmit={handleResolveSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Resolution Summary</label>
                <textarea
                  rows={4}
                  required
                  value={resolutionText}
                  onChange={(e) => setResolutionText(e.target.value)}
                  placeholder="e.g. Warning issued to broker; listing price corrected from ₹2.4 Cr to ₹2.1 Cr..."
                  className="w-full text-xs border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedReport(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  Mark as Resolved
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
