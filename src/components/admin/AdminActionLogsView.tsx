import React from 'react';
import { usePlatformStore } from '../../hooks/usePlatformStore';
import { EmptyState } from '../common/EmptyState';
import { 
  FileClock, 
  ShieldCheck, 
  UserCheck, 
  Building2, 
  CreditCard, 
  AlertTriangle,
  History,
  Clock
} from 'lucide-react';

export const AdminActionLogsView: React.FC = () => {
  const { state } = usePlatformStore();

  const getLogIcon = (action: string) => {
    if (action.includes('PROPERTY')) return Building2;
    if (action.includes('USER') || action.includes('ROLE')) return UserCheck;
    if (action.includes('AGENT')) return ShieldCheck;
    if (action.includes('PAYMENT') || action.includes('SUBSCRIPTION')) return CreditCard;
    return History;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <History className="w-5 h-5 text-blue-600" />
            <span>Immutable Platform Audit Trails ({state.actionLogs.length})</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Cryptographically timestamped record of administrative interventions, approvals, suspensions, and role changes.
          </p>
        </div>
      </div>

      {state.actionLogs.length === 0 ? (
        <EmptyState
          icon={FileClock}
          title="No Logs Recorded"
          description="Administrative actions taken will automatically appear here with full metadata."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3.5">Action Code</th>
                  <th className="px-5 py-3.5">Target Entity</th>
                  <th className="px-5 py-3.5">Administrator</th>
                  <th className="px-5 py-3.5">Details & Reason</th>
                  <th className="px-5 py-3.5">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {state.actionLogs.map((log) => {
                  const Icon = getLogIcon(log.action);
                  return (
                    <tr key={log.id} className="hover:bg-slate-50/60 transition">
                      <td className="px-5 py-3.5 font-bold text-slate-900">
                        <div className="flex items-center gap-2">
                          <Icon className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span>{log.action}</span>
                        </div>
                      </td>

                      <td className="px-5 py-3.5">
                        <span className="font-semibold text-slate-800">{log.entity_type}</span>
                        <span className="text-[10px] text-slate-400 block">ID #{log.entity_id}</span>
                      </td>

                      <td className="px-5 py-3.5">
                        <span className="text-slate-800 font-medium">Administrator (UID #{log.admin_id})</span>
                      </td>

                      <td className="px-5 py-3.5 max-w-md">
                        <p className="text-slate-600 line-clamp-2">{log.details}</p>
                      </td>

                      <td className="px-5 py-3.5 text-slate-400 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3 h-3 text-slate-300" />
                          <span>{new Date(log.created_at).toLocaleString()}</span>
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
