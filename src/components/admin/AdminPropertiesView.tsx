import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { ConfirmModal } from '../common/ConfirmModal';
import {
  Building2,
  CheckCircle2,
  XCircle,
  Eye,
  MapPin,
  Search,
  AlertCircle,
  Sparkles,
  User,
  Briefcase,
  HardHat,
  Shield,
  Calendar,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  X,
  MessageSquareWarning,
  SlidersHorizontal,
} from 'lucide-react';
import {
  adminPropertiesService,
  adminUsersService,
  adminAgentsService,
  adminBuildersService,
  tokenStorage,
  PropertyResponse,
  UserResponse,
  AgentResponse,
  BuilderResponse,
  ApiError,
} from '../../api';

interface AdminPropertiesViewProps {
  onNavigateRoute: (route: string) => void;
  mode?: 'all' | 'approval';
  globalSearch?: string;
}

type StatusTab = 'ALL' | 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED';
type SortOption = 'newest' | 'oldest' | 'price_desc' | 'price_asc';

interface EnrichedProperty extends PropertyResponse {
  ownerType: 'Customer' | 'Agent' | 'Builder' | 'Admin';
  ownerLabel: string;
  ownerContact: string;
  coverImage: string;
  galleryImages: string[];
  numericPrice: number;
}

const ITEMS_PER_PAGE = 20;

const formatIndianPrice = (price: number) => {
  if (!price) return 'Price on Request';
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(2)} L`;
  return `₹${price.toLocaleString('en-IN')}`;
};

const isPendingStatus = (status: string) =>
  ['PENDING', 'PENDING_VERIFICATION', 'PENDING_APPROVAL', 'DRAFT'].includes(status.toUpperCase());

const isUnderReviewStatus = (status: string) => status.toUpperCase() === 'UNDER_REVIEW';

const isApprovedStatus = (status: string) =>
  ['ACTIVE', 'PUBLISHED', 'APPROVED'].includes(status.toUpperCase());

const isRejectedStatus = (status: string) => status.toUpperCase() === 'REJECTED';

export const AdminPropertiesView: React.FC<AdminPropertiesViewProps> = ({
  onNavigateRoute,
  mode = 'all',
  globalSearch = '',
}) => {
  const [statusFilter, setStatusFilter] = useState<StatusTab>(mode === 'approval' ? 'PENDING' : 'ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [ownerTypeFilter, setOwnerTypeFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [searchQuery, setSearchQuery] = useState(globalSearch);
  const [currentPage, setCurrentPage] = useState(1);

  const [rawProperties, setRawProperties] = useState<PropertyResponse[]>([]);
  const [usersById, setUsersById] = useState<Map<number, UserResponse>>(new Map());
  const [agentsById, setAgentsById] = useState<Map<number, AgentResponse>>(new Map());
  const [buildersById, setBuildersById] = useState<Map<number, BuilderResponse>>(new Map());

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [selectedProperty, setSelectedProperty] = useState<EnrichedProperty | null>(null);
  const [rejectModalState, setRejectModalState] = useState<{
    property: EnrichedProperty;
    isCorrection: boolean;
  } | null>(null);

  useEffect(() => {
    setStatusFilter(mode === 'approval' ? 'PENDING' : 'ALL');
    setCurrentPage(1);
  }, [mode]);

  useEffect(() => {
    if (globalSearch) {
      setSearchQuery(globalSearch);
      setCurrentPage(1);
    }
  }, [globalSearch]);

  const fetchAllData = useCallback(async () => {
    if (!tokenStorage.getAccess()) return;
    setIsLoading(true);
    setError(null);
    try {
      const [propsRes, usersRes, agentsRes, buildersRes] = await Promise.allSettled([
        adminPropertiesService.listAll(),
        adminUsersService.listAll(),
        adminAgentsService.listAll(),
        adminBuildersService.listAll(),
      ]);

      if (propsRes.status === 'fulfilled') {
        setRawProperties(propsRes.value);
      } else {
        setError(
          propsRes.reason instanceof ApiError
            ? propsRes.reason.message
            : 'Failed to load properties from backend.'
        );
      }

      if (usersRes.status === 'fulfilled') {
        setUsersById(new Map(usersRes.value.map((u) => [u.id, u])));
      }
      if (agentsRes.status === 'fulfilled') {
        setAgentsById(new Map(agentsRes.value.map((a) => [a.id, a])));
      }
      if (buildersRes.status === 'fulfilled') {
        setBuildersById(new Map(buildersRes.value.map((b) => [b.id, b])));
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to fetch admin property catalog.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const enrichedProperties: EnrichedProperty[] = useMemo(() => {
    return rawProperties.map((p) => {
      const user = p.owner_id ? usersById.get(p.owner_id) : undefined;
      const agent = p.agent_id ? agentsById.get(p.agent_id) : undefined;
      const builder = p.builder_id ? buildersById.get(p.builder_id) : undefined;

      let ownerType: EnrichedProperty['ownerType'] = 'Customer';
      let ownerLabel = user?.full_name || `User #${p.owner_id || 'N/A'}`;
      let ownerContact = [user?.email, user?.phone].filter(Boolean).join(' · ') || 'No contact on file';

      if (builder) {
        ownerType = 'Builder';
        ownerLabel = builder.company_name;
        ownerContact = [builder.email || user?.email, builder.phone || user?.phone]
          .filter(Boolean)
          .join(' · ') || 'Builder profile';
      } else if (agent) {
        ownerType = 'Agent';
        ownerLabel = agent.agency_name || agent.company_name || user?.full_name || `Agent #${agent.id}`;
        ownerContact = [agent.email || user?.email, agent.phone || user?.phone]
          .filter(Boolean)
          .join(' · ') || 'Agent profile';
      } else if (user?.role?.toLowerCase() === 'admin') {
        ownerType = 'Admin';
      }

      const gallery = p.media && p.media.length > 0 ? p.media.map((m) => m.url) : [];
      const cover =
        gallery[0] ||
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80';

      return {
        ...p,
        ownerType,
        ownerLabel,
        ownerContact,
        coverImage: cover,
        galleryImages: gallery.length ? gallery : [cover],
        numericPrice: typeof p.price === 'string' ? parseFloat(p.price) || 0 : Number(p.price || 0),
      };
    });
  }, [rawProperties, usersById, agentsById, buildersById]);

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = enrichedProperties.filter((p) => {
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        String(p.id) === q ||
        `99h-${p.id}`.includes(q) ||
        (p.locality?.name || '').toLowerCase().includes(q) ||
        (p.city?.name || '').toLowerCase().includes(q) ||
        (p.rera_number || '').toLowerCase().includes(q) ||
        p.ownerLabel.toLowerCase().includes(q);

      if (!matchesSearch) return false;
      if (statusFilter === 'PENDING' && !isPendingStatus(p.status)) return false;
      if (statusFilter === 'UNDER_REVIEW' && !isUnderReviewStatus(p.status)) return false;
      if (statusFilter === 'APPROVED' && !isApprovedStatus(p.status)) return false;
      if (statusFilter === 'REJECTED' && !isRejectedStatus(p.status)) return false;
      if (typeFilter !== 'ALL' && p.property_type?.toLowerCase() !== typeFilter) return false;
      if (ownerTypeFilter !== 'ALL' && p.ownerType !== ownerTypeFilter) return false;
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === 'price_desc') return b.numericPrice - a.numericPrice;
      if (sortBy === 'price_asc') return a.numericPrice - b.numericPrice;
      const tA = new Date(a.created_at).getTime();
      const tB = new Date(b.created_at).getTime();
      return sortBy === 'oldest' ? tA - tB : tB - tA;
    });

    return list;
  }, [enrichedProperties, searchQuery, statusFilter, typeFilter, ownerTypeFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedList = filteredAndSorted.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const pendingCount = enrichedProperties.filter((p) => isPendingStatus(p.status)).length;
  const underReviewCount = enrichedProperties.filter((p) => isUnderReviewStatus(p.status)).length;
  const approvedCount = enrichedProperties.filter((p) => isApprovedStatus(p.status)).length;
  const rejectedCount = enrichedProperties.filter((p) => isRejectedStatus(p.status)).length;

  const handleApprove = async (property: EnrichedProperty) => {
    setError(null);
    setNotice(null);
    try {
      await adminPropertiesService.approve(property.id);
      setNotice(`Property #${property.id} ("${property.title}") approved & published.`);
      await fetchAllData();
      if (selectedProperty?.id === property.id) {
        setSelectedProperty(null);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to approve property.');
    }
  };

  const handleRejectConfirm = async (reason?: string) => {
    if (!rejectModalState) return;
    setError(null);
    setNotice(null);
    const { property, isCorrection } = rejectModalState;
    const formattedReason = isCorrection
      ? `[Correction Requested] ${reason || 'Please update listing specifications and re-submit.'}`
      : reason || 'Listing guidelines violation';

    try {
      await adminPropertiesService.reject(property.id, { reason: formattedReason });
      setNotice(
        isCorrection
          ? `Correction request sent for "${property.title}". Status set to REJECTED pending resubmission.`
          : `Property #${property.id} ("${property.title}") marked REJECTED.`
      );
      setRejectModalState(null);
      setSelectedProperty(null);
      await fetchAllData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to reject property.');
      setRejectModalState(null);
    }
  };

  const renderOwnerBadge = (ownerType: EnrichedProperty['ownerType']) => {
    if (ownerType === 'Builder') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-bold">
          <HardHat className="w-3 h-3" /> Builder
        </span>
      );
    }
    if (ownerType === 'Agent') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold">
          <Briefcase className="w-3 h-3" /> Agent
        </span>
      );
    }
    if (ownerType === 'Admin') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold">
          <Shield className="w-3 h-3" /> Admin
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-bold">
        <User className="w-3 h-3" /> Customer
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-blue-600" />
            <span>
              {mode === 'approval'
                ? `Property Approval & Moderation Queue (${enrichedProperties.length})`
                : `All Website Properties (${enrichedProperties.length})`}
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {mode === 'approval'
              ? 'Review pending submissions across Customers, Agents, and Builders. Approving publishes listings to the public catalog.'
              : 'Complete live inventory across all statuses (Approved, Active, Pending, Rejected) and all listing owners.'}
          </p>
        </div>

        {/* Status Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-semibold pb-1 sm:pb-0">
          {(
            [
              { id: 'ALL', label: 'All', count: enrichedProperties.length },
              { id: 'PENDING', label: 'Pending', count: pendingCount },
              { id: 'UNDER_REVIEW', label: 'Under Review', count: underReviewCount },
              { id: 'APPROVED', label: 'Approved / Live', count: approvedCount },
              { id: 'REJECTED', label: 'Rejected', count: rejectedCount },
            ] as { id: StatusTab; label: string; count: number }[]
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setStatusFilter(tab.id);
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition flex items-center gap-1.5 cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                  statusFilter === tab.id ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Search, Filters & Sort Controls */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search ID, title, city, owner, RERA..."
            className="w-full border border-slate-300 rounded-lg pl-8 pr-3 py-1.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full border border-slate-300 rounded-lg p-1.5 bg-white text-slate-900"
          >
            <option value="ALL">All Property Types</option>
            <option value="apartment">Apartment</option>
            <option value="villa">Villa</option>
            <option value="house">House / Independent</option>
            <option value="plot">Plot / Land</option>
            <option value="commercial">Commercial</option>
          </select>
        </div>

        <select
          value={ownerTypeFilter}
          onChange={(e) => {
            setOwnerTypeFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="w-full border border-slate-300 rounded-lg p-1.5 bg-white text-slate-900"
        >
          <option value="ALL">All Owner Types</option>
          <option value="Customer">Customer / Direct Owner</option>
          <option value="Agent">Agent / Broker</option>
          <option value="Builder">Builder / Developer</option>
          <option value="Admin">Admin</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          className="w-full border border-slate-300 rounded-lg p-1.5 bg-white text-slate-900"
        >
          <option value="newest">Sort: Newest First</option>
          <option value="oldest">Sort: Oldest First</option>
          <option value="price_desc">Sort: Price High → Low</option>
          <option value="price_asc">Sort: Price Low → High</option>
        </select>
      </div>

      {isLoading ? (
        <div className="p-6 rounded-2xl bg-white border border-slate-200 text-xs text-slate-500 text-center">
          Loading all website properties from backend...
        </div>
      ) : paginatedList.length === 0 ? (
        <EmptyState
          icon={Building2}
          title={mode === 'approval' ? 'No Pending Submissions' : 'No Properties Match Filters'}
          description={
            mode === 'approval'
              ? 'There are currently no properties waiting in this status filter. Switch tabs to inspect Approved or All listings.'
              : 'Try clearing search keywords or switching the status tab.'
          }
        />
      ) : (
        <div className="space-y-3">
          {paginatedList.map((prop) => {
            const approved = isApprovedStatus(prop.status);
            const rejected = isRejectedStatus(prop.status);
            const city = prop.city?.name || 'India';
            const locality = prop.locality?.name || prop.landmark || prop.address || 'Local Market';

            return (
              <div
                key={prop.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs hover:shadow-md transition flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <img
                    src={prop.coverImage}
                    alt={prop.title}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover shrink-0 border border-slate-200 bg-slate-100"
                  />

                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                        #99H-{prop.id}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                        {prop.property_type} · {prop.listing_type}
                      </span>
                      <StatusBadge status={prop.status} size="sm" />
                      {prop.is_featured && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                          <Sparkles className="w-3 h-3" /> Featured
                        </span>
                      )}
                      <span className="text-xs font-black text-slate-900">
                        {formatIndianPrice(prop.numericPrice)}
                      </span>
                    </div>

                    <h3
                      onClick={() => setSelectedProperty(prop)}
                      className="text-sm font-bold text-slate-900 hover:text-blue-600 transition cursor-pointer line-clamp-1"
                    >
                      {prop.title}
                    </h3>

                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">
                        {locality}, {city}
                      </span>
                    </p>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-[11px] text-slate-600">
                      {renderOwnerBadge(prop.ownerType)}
                      <span className="font-semibold text-slate-800">{prop.ownerLabel}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1 text-slate-500">
                        <Calendar className="w-3 h-3" />
                        {new Date(prop.created_at).toLocaleDateString()}
                      </span>
                      {prop.rera_number && (
                        <>
                          <span>•</span>
                          <span>
                            RERA: <strong className="text-slate-800">{prop.rera_number}</strong>
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Row Actions */}
                <div className="flex flex-wrap items-center gap-2 shrink-0 self-end lg:self-center border-t lg:border-t-0 pt-3 lg:pt-0 w-full lg:w-auto justify-end">
                  <button
                    onClick={() => setSelectedProperty(prop)}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Inspect</span>
                  </button>

                  <button
                    onClick={() => onNavigateRoute(`/property/${prop.slug || prop.id}`)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1 transition cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                    <span>Public Page</span>
                  </button>

                  {!approved && (
                    <button
                      onClick={() => handleApprove(prop)}
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                  )}

                  {!rejected && (
                    <button
                      onClick={() => setRejectModalState({ property: prop, isCorrection: false })}
                      className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold border border-rose-200 transition flex items-center gap-1 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Footer */}
      {filteredAndSorted.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white rounded-2xl border border-slate-200/80 px-5 py-3.5 text-xs">
          <span className="text-slate-600 font-medium">
            Showing{' '}
            <strong className="text-slate-900">
              {(safePage - 1) * ITEMS_PER_PAGE + 1}–
              {Math.min(safePage * ITEMS_PER_PAGE, filteredAndSorted.length)}
            </strong>{' '}
            of <strong className="text-slate-900">{filteredAndSorted.length}</strong> properties
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev</span>
            </button>
            <span className="font-bold text-slate-700 px-2">
              Page {safePage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Full Property Detail Modal */}
      {selectedProperty && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelectedProperty(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl overflow-hidden border border-slate-200 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-slate-900 p-5 sm:p-6 text-white flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-[10px] font-mono bg-white/10 px-2 py-0.5 rounded text-amber-300">
                    #99H-{selectedProperty.id}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-blue-300">
                    {selectedProperty.property_type} · {selectedProperty.listing_type}
                  </span>
                  <span className="text-[10px] font-bold bg-white/15 px-2 py-0.5 rounded">
                    {selectedProperty.status}
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold truncate">{selectedProperty.title}</h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  {selectedProperty.locality?.name || selectedProperty.address || 'Market'},{' '}
                  {selectedProperty.city?.name || 'India'} · Submitted{' '}
                  {new Date(selectedProperty.created_at).toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => setSelectedProperty(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto text-xs">
              {/* Image Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {selectedProperty.galleryImages.slice(0, 4).map((url, idx) => (
                  <img
                    key={idx}
                    src={url}
                    alt={`${selectedProperty.title} ${idx + 1}`}
                    className="w-full h-24 rounded-xl object-cover border border-slate-200"
                  />
                ))}
              </div>

              {/* Pricing & Key Specs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Price</span>
                  <span className="text-sm font-black text-slate-900">
                    {formatIndianPrice(selectedProperty.numericPrice)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Carpet / Area</span>
                  <span className="font-bold text-slate-900">
                    {selectedProperty.carpet_area || selectedProperty.built_up_area || 'N/A'}{' '}
                    {selectedProperty.area_unit}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Config</span>
                  <span className="font-bold text-slate-900">
                    {selectedProperty.bedrooms ? `${selectedProperty.bedrooms} BHK` : selectedProperty.property_type}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">RERA #</span>
                  <span className="font-bold text-slate-900 font-mono">
                    {selectedProperty.rera_number || 'N/A'}
                  </span>
                </div>
              </div>

              {/* Admin Owner Dossier */}
              <div className="p-4 rounded-2xl border border-blue-100 bg-blue-50/40 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800">
                    Listing Owner Details (Admin Visible Only)
                  </span>
                  {renderOwnerBadge(selectedProperty.ownerType)}
                </div>
                <p className="font-bold text-slate-900 text-sm">{selectedProperty.ownerLabel}</p>
                <p className="text-slate-600">
                  Contact: <strong>{selectedProperty.ownerContact}</strong> · Owner User ID:{' '}
                  <span className="font-mono">#{selectedProperty.owner_id}</span>
                </p>
              </div>

              {/* Description */}
              {selectedProperty.description && (
                <div>
                  <h4 className="font-bold text-slate-900 mb-1">Listing Description</h4>
                  <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                    {selectedProperty.description}
                  </p>
                </div>
              )}

              {/* Moderation Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
                <button
                  onClick={() => {
                    const slugOrId = selectedProperty.slug || selectedProperty.id;
                    setSelectedProperty(null);
                    onNavigateRoute(`/property/${slugOrId}`);
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open on Website</span>
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() =>
                      setRejectModalState({ property: selectedProperty, isCorrection: true })
                    }
                    className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <MessageSquareWarning className="w-3.5 h-3.5" />
                    <span>Request Corrections</span>
                  </button>
                  <button
                    onClick={() =>
                      setRejectModalState({ property: selectedProperty, isCorrection: false })
                    }
                    className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Reject Listing</span>
                  </button>
                  <button
                    onClick={() => handleApprove(selectedProperty)}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Approve &amp; Publish</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REJECT / REQUEST CORRECTIONS MODAL */}
      <ConfirmModal
        isOpen={Boolean(rejectModalState)}
        title={
          rejectModalState?.isCorrection
            ? 'Request Listing Corrections'
            : 'Reject Property Submission'
        }
        message={
          rejectModalState?.isCorrection
            ? `Send "${rejectModalState.property.title}" back for corrections? This updates its backend status to REJECTED with your instructions.`
            : `Reject "${rejectModalState?.property.title}"? Please provide a compliance or documentation reason.`
        }
        confirmLabel={
          rejectModalState?.isCorrection ? 'Send Correction Request' : 'Confirm Rejection'
        }
        confirmVariant="danger"
        requireReason={true}
        reasonPlaceholder={
          rejectModalState?.isCorrection
            ? 'Describe the corrections required (e.g., upload RERA document, correct price/carpet area)...'
            : 'Specify rejection reason (e.g., invalid RERA, duplicate listing, unverified owner)...'
        }
        onConfirm={handleRejectConfirm}
        onClose={() => setRejectModalState(null)}
      />
    </div>
  );
};
