import { AgentResponse, UserResponse } from '../api';

export interface AgentVerificationMeta {
  submittedAt?: string;
  officeAddress?: string;
  city?: string;
  state?: string;
  idDocumentName?: string;
  reraDocumentName?: string;
  adminRemarks?: string;
  rejectionReason?: string;
  requiredCorrections?: string;
  resubmitted?: boolean;
  history?: Array<{
    status: string;
    note: string;
    at: string;
  }>;
}

const META_PREFIX = '99h_agent_ver_meta_';

export function getAgentVerificationMeta(agentOrUserId?: number | null): AgentVerificationMeta {
  if (!agentOrUserId) return {};
  try {
    const raw = localStorage.getItem(`${META_PREFIX}${agentOrUserId}`);
    return raw ? (JSON.parse(raw) as AgentVerificationMeta) : {};
  } catch {
    return {};
  }
}

export function saveAgentVerificationMeta(
  agentOrUserId: number | null | undefined,
  patch: Partial<AgentVerificationMeta>
): AgentVerificationMeta {
  if (!agentOrUserId) return {};
  const existing = getAgentVerificationMeta(agentOrUserId);
  const next: AgentVerificationMeta = {
    ...existing,
    ...patch,
    history: patch.history ?? existing.history ?? [],
  };
  try {
    localStorage.setItem(`${META_PREFIX}${agentOrUserId}`, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

export function appendAgentVerificationHistory(
  agentOrUserId: number | null | undefined,
  status: string,
  note: string
) {
  if (!agentOrUserId) return;
  const current = getAgentVerificationMeta(agentOrUserId);
  const history = Array.isArray(current.history) ? [...current.history] : [];
  history.unshift({
    status,
    note,
    at: new Date().toISOString(),
  });
  saveAgentVerificationMeta(agentOrUserId, { history: history.slice(0, 15) });
}

export function isAgentProfileComplete(
  agent: AgentResponse | null,
  meUser?: UserResponse | null
): boolean {
  if (!agent) return false;
  const hasName = Boolean((meUser?.full_name || agent.user?.full_name || '').trim());
  const hasAgency = Boolean((agent.agency_name || agent.company_name || '').trim());
  const hasPhone = Boolean((agent.phone || meUser?.phone || '').trim());
  const hasEmail = Boolean((agent.email || meUser?.email || '').trim());
  const hasRera = Boolean((agent.rera_registration_number || '').trim());
  const hasBio = Boolean((agent.description || '').trim());
  return hasName && hasAgency && hasPhone && hasEmail && hasRera && hasBio;
}

export function getAgentProfileCompletionPct(
  agent: AgentResponse | null,
  meUser?: UserResponse | null,
  meta?: AgentVerificationMeta
): number {
  const checks = [
    Boolean((meUser?.full_name || agent?.user?.full_name || '').trim()),
    Boolean((agent?.agency_name || agent?.company_name || '').trim()),
    Boolean((agent?.phone || meUser?.phone || '').trim()),
    Boolean((agent?.email || meUser?.email || '').trim()),
    Boolean((agent?.rera_registration_number || '').trim()),
    Boolean((agent?.description || '').trim()),
    Boolean(agent?.verification_document || meta?.reraDocumentName || meta?.idDocumentName),
  ];
  const passed = checks.filter(Boolean).length;
  return Math.round((passed / checks.length) * 100);
}

export type DisplayVerificationStage =
  | 'Profile Incomplete'
  | 'Submitted'
  | 'Pending Review'
  | 'Under Review'
  | 'Verified'
  | 'Rejected'
  | 'Resubmission Required';

export function resolveVerificationStage(
  agent: AgentResponse | null,
  meUser?: UserResponse | null,
  meta?: AgentVerificationMeta
): DisplayVerificationStage {
  const status = (agent?.verification_status || 'PENDING').toUpperCase();
  if (status === 'VERIFIED') return 'Verified';
  if (status === 'REJECTED' || status === 'SUSPENDED') {
    return meta?.requiredCorrections ? 'Resubmission Required' : 'Rejected';
  }
  if (!isAgentProfileComplete(agent, meUser) && !meta?.submittedAt) {
    return 'Profile Incomplete';
  }
  if (meta?.resubmitted || meta?.submittedAt) {
    return 'Pending Review';
  }
  return 'Under Review';
}
