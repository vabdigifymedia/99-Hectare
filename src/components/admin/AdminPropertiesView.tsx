import React, { useState } from 'react';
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
  ExternalLink,
  AlertCircle
} from 'lucide-react';
import { Property, PropertyStatus } from '../../types/models';
import { adminPropertiesService, tokenStorage, ApiError } from '../../api';

interface AdminPropertiesViewProps {
  onNavigateRoute: (route: string) => void;
}

export const AdminPropertiesView: React.FC<AdminPropertiesViewProps> = ({ onNavigateRoute }) => {
  const [filter, setFilter] = useState<'PENDING' | 'ACTIVE' | 'REJECTED' | 'ALL'>('PENDING');
  const [searchQuery, setSearchQuery] = useState('');
  const [propertyToReject, setPropertyToReject] = useState<Property | null>(null);
  const [apiProperties, setApiProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAdminProperties = React.useCallback(async () => {
    if (!tokenStorage.getAccess()) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await adminPropertiesService.list({
        search: searchQuery.trim() || undefined,
        page_size: 100,
      });
      if (res && Array.isArray(res.data)) {
        const mapped: Property[] = res.data.map((p) => ({
          id: p.id,
          user_id: p.owner_id || 1,
          agent_id: p.agent_id || undefined,
          builder_id: p.builder_id || undefined,
          title: p.title,
          slug: p.slug || `property-${p.id}`,
          description: p.description || '',
          property_type: (p.property_type?.toLowerCase() as any) || 'apartment',
          listing_type: (p.listing_type?.toLowerCase() as any) || 'sell',
          status: (p.status as PropertyStatus) || 'ACTIVE',
          price: typeof p.price === 'string' ? parseFloat(p.price) || 0 : p.price,
          price_per_sqft: typeof p.price_per_sqft === 'string' ? parseFloat(p.price_per_sqft) || undefined : p.price_per_sqft || undefined,
          carpet_area: typeof p.carpet_area === 'string' ? parseFloat(p.carpet_area) || 0 : p.carpet_area || 0,
          built_up_area: typeof p.built_up_area === 'string' ? parseFloat(p.built_up_area) || undefined : p.built_up_area || undefined,
          area_unit: (p.area_unit as any) || 'sqft',
          bedrooms: p.bedrooms || 0,
          bathrooms: p.bathrooms || 0,
          balconies: p.balconies || 0,
          furnishing_status: (p.furnishing_status?.toLowerCase() as any) || 'unfurnished',
          facing: (p.facing as any) || undefined,
          floor_number: p.floor_number || undefined,
          total_floors: p.total_floors || undefined,
          parking_spaces: p.parking_spaces || undefined,
          construction_status: (p.construction_status as any) || 'ready_to_move',
          possession_date: p.possession_date || undefined,
          property_age: p.property_age || undefined,
          city_name: p.city?.name || 'India',
          locality_name: p.locality?.name || p.landmark || 'Local Market',
          address: p.address || undefined,
          pincode: p.pincode || undefined,
          latitude: p.latitude || undefined,
          longitude: p.longitude || undefined,
          cover_image: p.media && p.media.length > 0 ? p.media[0].url : 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80',
          images: p.media?.map(m => m.url) || [],
          amenity_ids: [],
          rera_number: p.rera_number || undefined,
          ownership_type: (p.ownership_type as any) || 'freehold',
          is_price_negotiable: p.is_price_negotiable,
          is_verified: p.is_verified,
          is_featured: p.is_featured,
          is_premium: p.is_premium,
          is_active: p.is_active,
          gallery_images: p.media?.map(m => m.url) || [],
          created_at: p.created_at,
          updated_at: p.updated_at,
        }));
        setApiProperties(mapped);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load properties queue.');
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery]);

  React.useEffect(() => {
    fetchAdminProperties();
  }, [fetchAdminProperties]);

  const filteredProperties = apiProperties.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.locality_name.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;
    if (filter === 'PENDING') return p.status === 'PENDING_VERIFICATION' || p.status === 'PENDING_APPROVAL' || p.status === 'DRAFT';
    if (filter === 'ACTIVE') return p.status === 'ACTIVE' || p.status === 'PUBLISHED' || p.status === 'APPROVED';
    if (filter === 'REJECTED') return p.status === 'REJECTED';
    return true;
  });

  const handleApprove = async (property: Property) => {
    setError(null);
    try {
      await adminPropertiesService.approve(property.id);
      await fetchAdminProperties();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to approve property.');
    }
  };

  const handleRejectConfirm = async (reason?: string) => {
    if (!propertyToReject) return;
    setError(null);
    try {
      await adminPropertiesService.reject(propertyToReject.id, { reason: reason || 'Listing guidelines violation' });
      await fetchAdminProperties();
      setPropertyToReject(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to reject property.');
      setPropertyToReject(null);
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
          Loading moderation queue...
        </div>
      )}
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
            { id: 'PENDING', label: 'Pending Review', count: apiProperties.filter(p => p.status === 'PENDING_VERIFICATION' || p.status === 'PENDING_APPROVAL' || p.status === 'DRAFT').length },
            { id: 'ACTIVE', label: 'Live Marketplace', count: apiProperties.filter(p => p.status === 'ACTIVE' || p.status === 'PUBLISHED' || p.status === 'APPROVED').length },
            { id: 'REJECTED', label: 'Rejected', count: apiProperties.filter(p => p.status === 'REJECTED').length },
            { id: 'ALL', label: 'All Listings', count: apiProperties.length },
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
