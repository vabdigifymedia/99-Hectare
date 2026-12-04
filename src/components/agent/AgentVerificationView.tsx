import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  Clock,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  RefreshCw,
  FileText,
  ArrowRight,
  UserCheck,
  History,
} from 'lucide-react';
import {
  agentsService,
  authService,
  tokenStorage,
  AgentResponse,
  UserResponse,
  ApiError,
} from '../../api';
import {
  getAgentVerificationMeta,
  saveAgentVerificationMeta,
  appendAgentVerificationHistory,
  getAgentProfileCompletionPct,
  isAgentProfileComplete,
  resolveVerificationStage,
} from '../../utils/agentVerification';

interface AgentVerificationViewProps {
  onNavigateRoute: (route: string) => void;
  onAgentStatusChange?: (agent: AgentResponse) => void;
}

export const AgentVerificationView: React.FC<AgentVerificationViewProps> = ({
  onNavigateRoute,
  onAgentStatusChange,
}) => {
  const [agent, setAgent] = useState<AgentResponse | null>(null);
  const [meUser, setMeUser] = useState<UserResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [resubmitting, setResubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadVerificationState = useCallback(async () => {
    if (!tokenStorage.getAccess()) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [meRes, agRes] = await Promise.allSettled([
        authService.me(),
        agentsService.getMe(),
      ]);
      if (meRes.status === 'fulfilled' && meRes.value.data) {
        setMeUser(meRes.value.data);
      }
      if (agRes.status === 'fulfilled' && agRes.value.data) {
        setAgent(agRes.value.data);
        if (onAgentStatusChange) onAgentStatusChange(agRes.value.data);
      } else if (
        agRes.status === 'rejected' &&
        !(agRes.reason instanceof ApiError && agRes.reason.status === 404)
      ) {
        setError(
          agRes.reason instanceof ApiError
            ? agRes.reason.message
            : 'Unable to fetch verification status.'
        );
      }
    } finally {
      setLoading(false);
    }
  }, [onAgentStatusChange]);

  useEffect(() => {
    loadVerificationState();
  }, [loadVerificationState]);

  const meta = getAgentVerificationMeta(agent?.id || meUser?.id);
  const stage = resolveVerificationStage(agent, meUser, meta);
  const completionPct = getAgentProfileCompletionPct(agent, meUser, meta);
  const profileReady = isAgentProfileComplete(agent, meUser);
  const backendStatus = (agent?.verification_status || 'PENDING').toUpperCase();
  const isVerified = backendStatus === 'VERIFIED';
  const isRejected = backendStatus === 'REJECTED' || backendStatus === 'SUSPENDED';

  const handleResubmit = async () => {
    if (!profileReady) {
      onNavigateRoute('/agent/profile');
      return;
    }
    setResubmitting(true);
    setError(null);
    setNotice(null);
    try {
      const res = await agentsService.updateMe({
        agency_name: agent?.agency_name || undefined,
        rera_registration_number: agent?.rera_registration_number || undefined,
        license_number: agent?.license_number || undefined,
        description: agent?.description || undefined,
        experience_years: agent?.experience_years ?? 0,
        phone: agent?.phone || meUser?.phone || undefined,
        email: agent?.email || meUser?.email || undefined,
      });
      if (res?.data) {
        setAgent(res.data);
        if (onAgentStatusChange) onAgentStatusChange(res.data);
      }
      saveAgentVerificationMeta(agent?.id || meUser?.id, {
        submittedAt: new Date().toISOString(),
        resubmitted: true,
        rejectionReason: undefined,
        requiredCorrections: undefined,
      });
      appendAgentVerificationHistory(
        agent?.id || meUser?.id,
        'PENDING',
        'Profile & documents resubmitted for Admin review.'
      );
      setNotice(
        'Your updated profile has been resubmitted for verification. Our Admin team will review your updates.'
      );
      await loadVerificationState();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Unable to resubmit verification request.'
      );
    } finally {
      setResubmitting(false);
    }
  };

  const badgeTone = isVerified
    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
    : isRejected
    ? 'bg-rose-50 text-rose-700 border-rose-200'
    : stage === 'Profile Incomplete'
    ? 'bg-slate-100 text-slate-700 border-slate-300'
    : 'bg-amber-50 text-amber-800 border-amber-200';

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600" />
            <span>Agent Verification Status</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track RERA compliance, document checks, and Administrator approval for your brokerage account.
          </p>
        </div>

        <button
          type="button"
          onClick={loadVerificationState}
          disabled={loading}
          className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Status</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{notice}</span>
        </div>
      )}

      {/* Main Status Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                isVerified
                  ? 'bg-emerald-100 text-emerald-700'
                  : isRejected
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-amber-100 text-amber-700'
              }`}
            >
              {isVerified ? (
                <UserCheck className="w-6 h-6" />
              ) : isRejected ? (
                <XCircle className="w-6 h-6" />
              ) : (
                <Clock className="w-6 h-6" />
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-slate-900">Verification Status: {stage}</h3>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badgeTone}`}>
                  Backend: {backendStatus}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed max-w-xl">
                {isVerified
                  ? 'Your Agent Partner account is verified. All Agent Portal tools, property listings, leads, and visits are unlocked.'
                  : isRejected
                  ? 'Your verification submission requires attention. Review the feedback below, update your profile/documents, and resubmit.'
                  : stage === 'Profile Incomplete'
                  ? 'Please complete your mandatory profile fields and upload verification documents to submit your application.'
                  : 'Your profile has been submitted and is currently under Administrator review.'}
              </p>
            </div>
          </div>

          {isVerified ? (
            <button
              onClick={() => onNavigateRoute('/agent/dashboard')}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <span>Open Agent Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              onClick={() => onNavigateRoute('/agent/profile')}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{profileReady ? 'Review My Profile' : 'Complete My Profile'}</span>
            </button>
          )}
        </div>

        {/* Metrics & Timestamps Grid */}
        <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50/70 border-b border-slate-100 text-xs">
          <div className="bg-white p-4 rounded-xl border border-slate-200/80">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              Profile Completion
            </span>
            <p className="text-lg font-bold text-slate-900 mt-1">{completionPct}%</p>
            <div className="w-full h-1.5 rounded-full bg-slate-100 mt-2 overflow-hidden">
              <div
                className={`h-full rounded-full ${completionPct === 100 ? 'bg-emerald-500' : 'bg-blue-600'}`}
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/80">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              Submission Date
            </span>
            <p className="font-bold text-slate-900 mt-1">
              {meta.submittedAt
                ? new Date(meta.submittedAt).toLocaleString()
                : agent?.created_at
                ? new Date(agent.created_at).toLocaleString()
                : 'Not submitted yet'}
            </p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/80">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              Last Updated
            </span>
            <p className="font-bold text-slate-900 mt-1">
              {agent?.updated_at ? new Date(agent.updated_at).toLocaleString() : '—'}
            </p>
          </div>
        </div>

        {/* Admin Remarks / Rejection Feedback */}
        {(meta.rejectionReason || meta.requiredCorrections || meta.adminRemarks || isRejected) && (
          <div className="p-6 border-b border-slate-100 space-y-3 text-xs">
            <div
              className={`p-4 rounded-xl border ${
                isRejected
                  ? 'bg-rose-50 border-rose-200 text-rose-900'
                  : 'bg-blue-50 border-blue-200 text-blue-900'
              }`}
            >
              <p className="font-bold text-xs uppercase tracking-wider mb-1">
                {isRejected ? 'Rejection Reason / Required Corrections' : 'Administrator Remarks'}
              </p>
              <p className="leading-relaxed">
                {meta.rejectionReason ||
                  meta.requiredCorrections ||
                  meta.adminRemarks ||
                  'Your application was rejected or suspended during verification. Please verify your RERA number, agency contact details, and documents before resubmitting.'}
              </p>
            </div>

            {isRejected && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  onClick={() => onNavigateRoute('/agent/profile')}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer"
                >
                  Edit Profile &amp; Documents
                </button>
                <button
                  type="button"
                  disabled={resubmitting}
                  onClick={handleResubmit}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold cursor-pointer"
                >
                  {resubmitting ? 'Resubmitting...' : 'Resubmit for Verification'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Verification Timeline / History */}
        <div className="p-6 space-y-3 text-xs">
          <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
            <History className="w-4 h-4 text-slate-400" />
            <span>Verification History</span>
          </h4>
          {meta.history && meta.history.length > 0 ? (
            <div className="space-y-2 divide-y divide-slate-100">
              {meta.history.map((item, idx) => (
                <div key={idx} className="pt-2 first:pt-0 flex items-center justify-between gap-3">
                  <div>
                    <span className="font-bold text-slate-800">{item.status}</span>
                    <span className="text-slate-500 ml-2">{item.note}</span>
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0">
                    {new Date(item.at).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-500">
              Account created{' '}
              {agent?.created_at ? `on ${new Date(agent.created_at).toLocaleDateString()}` : ''}.
              Current status: <strong>{backendStatus}</strong>.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
