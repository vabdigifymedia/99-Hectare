import React, { useEffect, useState } from 'react';
import {
  FileClock,
  ShieldCheck,
  Building2,
  Lock,
  History,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { EmptyState } from '../common/EmptyState';
import {
  adminPropertiesService,
  adminAgentsService,
  adminBuildersService,
  adminInquiriesService,
  adminReportsService,
  tokenStorage,
  ApiError,
} from '../../api';

interface LiveAuditItem {
  id: string;
  action: string;
  entityType: string;
  entityId: number;
  details: string;
  timestamp: string;
}

export const AdminActionLogsView: React.FC = () => {
  const [logs, setLogs] = useState<LiveAuditItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!tokenStorage.getAccess()) {
      setLoading(false);
      return;
    }

    let active = true;
    const loadAuditTrail = async () => {
      setLoading(true);
      setError(null);
      try {
        const [propsRes, agentsRes, buildersRes, inqRes, repRes] = await Promise.allSettled([
          adminPropertiesService.list({ page: 1, page_size: 20 }),
          adminAgentsService.list({ page: 1, page_size: 20 }),
          adminBuildersService.listAll(),
          adminInquiriesService.list({ page: 1, page_size: 20 }),
          adminReportsService.list({ page: 1, page_size: 20 }),
        ]);

        if (!active) return;
        const collected: LiveAuditItem[] = [];

        if (propsRes.status === 'fulfilled' && Array.isArray(propsRes.value.data)) {
          for (const p of propsRes.value.data.slice(0, 8)) {
            collected.push({
              id: `prop-${p.id}`,
              action: `PROPERTY_${p.status.toUpperCase()}`,
              entityType: 'Property',
              entityId: p.id,
              details: `${p.title} (${p.city?.name || 'India'})`,
              timestamp: p.updated_at || p.created_at,
            });
          }
        }

        if (buildersRes.status === 'fulfilled') {
          for (const b of buildersRes.value.slice(0, 6)) {
            collected.push({
              id: `builder-${b.id}`,
              action: `BUILDER_${b.verification_status.toUpperCase()}`,
              entityType: 'Builder',
              entityId: b.id,
              details: `${b.company_name} (${b.rera_registration_number || 'RERA'})`,
              timestamp: b.updated_at || b.created_at,
            });
          }
        }

        if (agentsRes.status === 'fulfilled' && Array.isArray(agentsRes.value.data)) {
          for (const ag of agentsRes.value.data.slice(0, 6)) {
            collected.push({
              id: `agent-${ag.id}`,
              action: `AGENT_${ag.verification_status.toUpperCase()}`,
              entityType: 'Agent',
              entityId: ag.id,
              details: ag.agency_name || ag.company_name || `Agent #${ag.id}`,
              timestamp: ag.updated_at || ag.created_at,
            });
          }
        }

        if (inqRes.status === 'fulfilled' && Array.isArray(inqRes.value.data)) {
          for (const inq of inqRes.value.data.slice(0, 6)) {
            collected.push({
              id: `inq-${inq.id}`,
              action: inq.is_admin_approved ? 'INQUIRY_APPROVED' : 'INQUIRY_RECEIVED',
              entityType: 'Inquiry',
              entityId: inq.id,
              details: `${inq.property?.title || `Property #${inq.property_id || ''}`} — Status: ${inq.status}`,
              timestamp: inq.updated_at || inq.created_at,
            });
          }
        }

        if (repRes.status === 'fulfilled' && Array.isArray(repRes.value.data)) {
          for (const rep of repRes.value.data.slice(0, 5)) {
            collected.push({
              id: `rep-${rep.id}`,
              action: `REPORT_${rep.status.toUpperCase()}`,
              entityType: 'Report',
              entityId: rep.id,
              details: `${rep.reason}: ${rep.description}`,
              timestamp: rep.updated_at || rep.created_at,
            });
          }
        }

        collected.sort(
          (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
        setLogs(collected.slice(0, 30));
      } catch (err) {
        if (active) setError(err instanceof ApiError ? err.message : 'Failed to load recent platform activity.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadAuditTrail();
    return () => {
      active = false;
    };
  }, []);

  const getLogIcon = (action: string) => {
    if (action.includes('PROPERTY')) return Building2;
    if (action.includes('AGENT') || action.includes('BUILDER')) return ShieldCheck;
    if (action.includes('INQUIRY')) return Lock;
    return History;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <History className="w-5 h-5 text-blue-600" />
          <span>Live Platform Activity &amp; Status Feed ({logs.length})</span>
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Chronological record derived from live Property, Builder, Agent, Inquiry, and Report database timestamps.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="p-6 rounded-2xl bg-white border border-slate-200 text-xs text-slate-500 text-center">
          Loading latest platform activity...
        </div>
      ) : logs.length === 0 ? (
        <EmptyState
          icon={FileClock}
          title="No Activity Recorded"
          description="Database updates on listings, verifications, inquiries, and reports will appear here."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3.5">Event State</th>
                  <th className="px-5 py-3.5">Entity</th>
                  <th className="px-5 py-3.5">Details</th>
                  <th className="px-5 py-3.5">Updated Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {logs.map((log) => {
                  const Icon = getLogIcon(log.action);
                  return (
                    <tr key={log.id} className="hover:bg-slate-50/60 transition">
                      <td className="px-5 py-3.5 font-bold text-slate-900 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Icon className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span>{log.action}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span className="font-semibold text-slate-800">{log.entityType}</span>
                        <span className="text-[10px] text-slate-400 ml-1.5 font-mono">
                          #{log.entityId}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 max-w-md">
                        <p className="text-slate-600 line-clamp-2">{log.details}</p>
                      </td>
                      <td className="px-5 py-3.5 text-slate-400 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3 h-3 text-slate-300" />
                          <span>{new Date(log.timestamp).toLocaleString()}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
