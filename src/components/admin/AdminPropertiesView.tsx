import React, { useState } from 'react';
import { usePlatformStore } from '../../hooks/usePlatformStore';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { ConfirmModal } from '../common/ConfirmModal';
import { 
  Building2, 
  CheckCircle2, 
  XCircle, 
  Eye, 
  MapPin, 
  FileText, 
  ShieldCheck, 
  AlertTriangle,
  Search,
  ExternalLink
} from 'lucide-react';
import { Property, PropertyStatus } from '../../types/models';

interface AdminPropertiesViewProps {
  onNavigateRoute: (route: string) => void;
}

export const AdminPropertiesView: React.FC<AdminPropertiesViewProps> = ({ onNavigateRoute }) => {
  const { state, store } = usePlatformStore();
  const [filter, setFilter] = useState<'PENDING' | 'ACTIVE' | 'REJECTED' | 'ALL'>('PENDING');
  const [searchQuery, setSearchQuery] = useState('');
  const [propertyToReject, setPropertyToReject] = useState<Property | null>(null);

  const filteredProperties = state.properties.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.locality_name.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;
    if (filter === 'PENDING') return p.status === 'PENDING_VERIFICATION' || p.status === 'PENDING_APPROVAL';
    if (filter === 'ACTIVE') return p.status === 'ACTIVE' || p.status === 'PUBLISHED' || p.status === 'APPROVED';
    if (filter === 'REJECTED') return p.status === 'REJECTED';
    return true;
  });

  const handleApprove = (property: Property) => {
    store.approveProperty(property.id);
  };

  const handleRejectConfirm = (reason?: string) => {
    if (propertyToReject) {
      store.rejectProperty(propertyToReject.id, reason);
      setPropertyToReject(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-blue-600" />
            <span>Property Moderation & RERA Verification Queue</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit submitted seller and broker listings, legal titles, and RERA registration compliance.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-semibold">
          {[
            { id: 'PENDING', label: 'Pending Review', count: state.properties.filter(p => p.status === 'PENDING_VERIFICATION' || p.status === 'PENDING_APPROVAL').length },
            { id: 'ACTIVE', label: 'Live Marketplace', count: state.properties.filter(p => p.status === 'ACTIVE' || p.status === 'PUBLISHED').length },
            { id: 'REJECTED', label: 'Rejected', count: state.properties.filter(p => p.status === 'REJECTED').length },
            { id: 'ALL', label: 'All Listings', count: state.properties.length },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as any)}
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

      {/* Search Input */}
      <div className="relative max-w-sm">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter by title, society, sector..."
          className="w-full text-xs border border-slate-300 rounded-lg pl-8 pr-3 py-1.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {filteredProperties.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No Properties in Queue"
          description="All property submissions have been processed or no listings match your query."
        />
      ) : (
        <div className="space-y-4">
          {filteredProperties.map((prop) => {
            const isPending = prop.status === 'PENDING_VERIFICATION' || prop.status === 'PENDING_APPROVAL';
            const displayPrice =
              prop.price >= 10000000
                ? `₹${(prop.price / 10000000).toFixed(2)} Cr`
                : `₹${(prop.price / 100000).toFixed(2)} Lakh`;

            return (
              <div
                key={prop.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition flex flex-col md:flex-row md:items-center justify-between gap-5"
              >
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <img
                    src={prop.cover_image}
                    alt={prop.title}
                    className="w-20 h-20 rounded-xl object-cover shrink-0 border border-slate-200"
                  />

                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                        {prop.property_type} · {prop.listing_type}
                      </span>
                      <StatusBadge status={prop.status} size="sm" />
                      <span className="text-xs font-black text-slate-900">{displayPrice}</span>
                    </div>

                    <h3
                      onClick={() => onNavigateRoute(`/property/${prop.slug}`)}
                      className="text-sm font-bold text-slate-900 hover:text-blue-600 transition cursor-pointer line-clamp-1"
                    >
                      {prop.title}
                    </h3>

                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{prop.locality_name}, {prop.city_name}</span>
                    </p>

                    {/* RERA and Compliance badges */}
                    <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-500">
                      <span>RERA: <strong className="text-slate-800">{prop.rera_number || 'Under Affidavit'}</strong></span>
                      <span>•</span>
                      <span>Ownership: <strong className="text-slate-800">{prop.ownership_type}</strong></span>
                      <span>•</span>
                      <span>Floor: {prop.floor_number || 'Ground'} of {prop.total_floors || 1}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 shrink-0 self-end md:self-center border-t md:border-t-0 pt-3 md:pt-0">
                  <button
                    onClick={() => onNavigateRoute(`/property/${prop.slug}`)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1 transition"
                  >
                    <Eye className="w-3.5 h-3.5 text-slate-400" />
                    <span>View Page</span>
                  </button>

                  {isPending && (
                    <>
                      <button
                        onClick={() => handleApprove(prop)}
                        className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approve & Publish</span>
                      </button>
                      <button
                        onClick={() => setPropertyToReject(prop)}
                        className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold border border-rose-200 transition flex items-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* REJECT MODAL */}
      <ConfirmModal
        isOpen={Boolean(propertyToReject)}
        title="Reject Property Submission"
        message={`Reject "${propertyToReject?.title}"? Please provide a specific compliance or documentation reason for the seller.`}
        confirmLabel="Confirm Rejection"
        confirmVariant="danger"
        requireReason={true}
        reasonPlaceholder="e.g., Incomplete title deed, mismatched RERA registration number, blurred deed photos..."
        onConfirm={handleRejectConfirm}
        onClose={() => setPropertyToReject(null)}
      />
    </div>
  );
};
