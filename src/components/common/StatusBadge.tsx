import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  XCircle, 
  ShieldCheck, 
  ShieldAlert, 
  Ban, 
  Check, 
  Sparkles 
} from 'lucide-react';

interface StatusBadgeProps {
  status: string;
  type?: 'property' | 'verification' | 'inquiry' | 'visit' | 'report' | 'payment';
  size?: 'sm' | 'md';
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ 
  status, 
  type = 'property', 
  size = 'md',
  className = '' 
}) => {
  const norm = (status || '').toUpperCase().replace(/\s+/g, '_');

  let bgClass = 'bg-slate-100 text-slate-700 border-slate-200';
  let Icon = Clock;
  let label = status;

  switch (norm) {
    // Property statuses
    case 'ACTIVE':
    case 'PUBLISHED':
    case 'APPROVED':
      bgClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
      Icon = CheckCircle2;
      label = norm === 'APPROVED' ? 'Approved' : norm === 'PUBLISHED' ? 'Published' : 'Active';
      break;
    case 'PENDING_VERIFICATION':
    case 'PENDING_APPROVAL':
    case 'PENDING':
      bgClass = 'bg-amber-50 text-amber-700 border-amber-200';
      Icon = Clock;
      label = norm === 'PENDING_VERIFICATION' ? 'Pending Review' : 'Pending Approval';
      break;
    case 'REJECTED':
      bgClass = 'bg-rose-50 text-rose-700 border-rose-200';
      Icon = XCircle;
      label = 'Rejected';
      break;
    case 'DRAFT':
      bgClass = 'bg-slate-100 text-slate-600 border-slate-200';
      Icon = Clock;
      label = 'Draft';
      break;
    case 'SOLD':
    case 'RENTED':
      bgClass = 'bg-blue-50 text-blue-700 border-blue-200';
      Icon = Check;
      label = norm === 'SOLD' ? 'Sold' : 'Rented';
      break;
    case 'ARCHIVED':
    case 'EXPIRED':
      bgClass = 'bg-slate-100 text-slate-500 border-slate-200';
      Icon = Ban;
      label = norm === 'EXPIRED' ? 'Expired' : 'Archived';
      break;

    // Verification
    case 'VERIFIED':
      bgClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
      Icon = ShieldCheck;
      label = 'Verified';
      break;
    case 'SUSPENDED':
      bgClass = 'bg-rose-50 text-rose-700 border-rose-200';
      Icon = ShieldAlert;
      label = 'Suspended';
      break;

    // Inquiry & Leads
    case 'NEW':
      bgClass = 'bg-indigo-50 text-indigo-700 border-indigo-200';
      Icon = Sparkles;
      label = 'New Lead';
      break;
    case 'CONTACTED':
      bgClass = 'bg-sky-50 text-sky-700 border-sky-200';
      Icon = Clock;
      label = 'Contacted';
      break;
    case 'INTERESTED':
      bgClass = 'bg-purple-50 text-purple-700 border-purple-200';
      Icon = CheckCircle2;
      label = 'Interested';
      break;
    case 'VISITED':
      bgClass = 'bg-teal-50 text-teal-700 border-teal-200';
      Icon = Check;
      label = 'Visited';
      break;
    case 'CONVERTED':
      bgClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
      Icon = Sparkles;
      label = 'Converted';
      break;
    case 'CLOSED':
    case 'CANCELLED':
      bgClass = 'bg-slate-100 text-slate-600 border-slate-200';
      Icon = XCircle;
      label = norm === 'CLOSED' ? 'Closed' : 'Cancelled';
      break;

    // Site Visits
    case 'REQUESTED':
      bgClass = 'bg-amber-50 text-amber-700 border-amber-200';
      Icon = Clock;
      label = 'Visit Requested';
      break;
    case 'CONFIRMED':
      bgClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
      Icon = CheckCircle2;
      label = 'Visit Confirmed';
      break;
    case 'COMPLETED':
      bgClass = 'bg-blue-50 text-blue-700 border-blue-200';
      Icon = Check;
      label = 'Completed';
      break;
    case 'RESCHEDULED':
      bgClass = 'bg-indigo-50 text-indigo-700 border-indigo-200';
      Icon = Clock;
      label = 'Rescheduled';
      break;

    // Reports / Complaints
    case 'OPEN':
      bgClass = 'bg-rose-50 text-rose-700 border-rose-200';
      Icon = AlertCircle;
      label = 'Open Ticket';
      break;
    case 'UNDER_REVIEW':
      bgClass = 'bg-amber-50 text-amber-700 border-amber-200';
      Icon = Clock;
      label = 'Under Review';
      break;
    case 'RESOLVED':
      bgClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
      Icon = CheckCircle2;
      label = 'Resolved';
      break;

    // Payments
    case 'SUCCESS':
      bgClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
      Icon = CheckCircle2;
      label = 'Success';
      break;
    case 'FAILED':
      bgClass = 'bg-rose-50 text-rose-700 border-rose-200';
      Icon = XCircle;
      label = 'Failed';
      break;
    case 'REFUNDED':
      bgClass = 'bg-purple-50 text-purple-700 border-purple-200';
      Icon = Check;
      label = 'Refunded';
      break;

    default:
      label = status;
      break;
  }

  const sizeClasses = size === 'sm' 
    ? 'px-2 py-0.5 text-[11px] gap-1' 
    : 'px-2.5 py-1 text-xs gap-1.5';

  return (
    <span className={`inline-flex items-center font-medium border rounded-full ${sizeClasses} ${bgClass} ${className}`}>
      <Icon className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      <span>{label}</span>
    </span>
  );
};
