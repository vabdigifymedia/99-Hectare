import React, { useEffect, useState } from 'react';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { ConfirmModal } from '../common/ConfirmModal';
import { OfficialHelpdeskBanner } from '../common/OfficialHelpdeskBanner';
import { AgentBulkUploadModal } from './AgentBulkUploadModal';
import {
  Building2,
  Plus,
  Upload,
  Search,
  Eye,
  Copy,
  Archive,
  Filter,
  DollarSign,
  MapPin,
  Bed,
  Maximize2,
  CheckCircle2,
  AlertCircle,
  Lock,
  PhoneCall,
} from 'lucide-react';
import { Property, PropertyStatus } from '../../types/models';
import { propertiesService, agentsService, ApiError } from '../../api';
import { mapPropertyResponseToModel } from '../../utils/propertyAdapter';
import { useOfficialInquiryContact } from '../../utils/officialContact';

interface AgentListingsViewProps {
  onNavigateRoute: (route: string) => void;
  onOpenNewPropertyWizard: () => void;
}

export const AgentListingsView: React.FC<AgentListingsViewProps> = ({
  onNavigateRoute,
  onOpenNewPropertyWizard,
}) => {
  const [agentProperties, setAgentProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [propertyToArchive, setPropertyToArchive] = useState<Property | null>(null);
  const [statusChangeProperty, setStatusChangeProperty] = useState<{ property: Property; status: PropertyStatus } | null>(null);
  const { phone: officialPhone, isReady: officialContactReady, openCall } = useOfficialInquiryContact();

  const fetchListings = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await agentsService.listMyProperties({ page: 1, page_size: 50 });
      const items = Array.isArray(res.data) ? res.data : [];
      setAgentProperties(items.map(mapPropertyResponseToModel));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load your listings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  const filteredProperties = agentProperties.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.locality_name.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;
    if (activeTab === 'ALL') return true;
    if (activeTab === 'ACTIVE') return p.status === 'ACTIVE' || p.status === 'PUBLISHED' || p.status === 'APPROVED';
    if (activeTab === 'PENDING') return p.status === 'PENDING_VERIFICATION' || p.status === 'PENDING_APPROVAL';
    if (activeTab === 'DRAFT') return p.status === 'DRAFT';
    if (activeTab === 'CLOSED') return p.status === 'SOLD' || p.status === 'RENTED';
    return true;
  });

  const handleDuplicate = async (prop: Property) => {
    setActionError(null);
    try {
      await agentsService.createProperty({
        title: `${prop.title} (Copy)`,
        description: prop.description,
        property_type: prop.property_type,
        listing_type: prop.listing_type.toUpperCase() === 'RENT' ? 'RENT' : 'SALE',
        price: prop.price,
        carpet_area: prop.carpet_area,
        area_unit: prop.area_unit,
        bedrooms: prop.bedrooms,
        bathrooms: prop.bathrooms,
        city_id: prop.city_id,
        locality_id: prop.locality_id,
        address: prop.address,
      });
      await fetchListings();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Failed to duplicate listing.');
    }
  };

  const handleConfirmArchive = async () => {
    if (!propertyToArchive) return;
    setActionError(null);
    try {
      await propertiesService.update(propertyToArchive.id, { status: 'ARCHIVED' });
      setAgentProperties((prev) =>
        prev.map((p) => (p.id === propertyToArchive.id ? { ...p, status: 'ARCHIVED' as PropertyStatus } : p))
      );
      setPropertyToArchive(null);
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Failed to archive listing.');
      setPropertyToArchive(null);
    }
  };

  const handleConfirmStatusChange = async () => {
    if (!statusChangeProperty) return;
    setActionError(null);
    try {
      await propertiesService.update(statusChangeProperty.property.id, { status: statusChangeProperty.status });
      setAgentProperties((prev) =>
        prev.map((p) =>
          p.id === statusChangeProperty.property.id ? { ...p, status: statusChangeProperty.status } : p
        )
      );
      setStatusChangeProperty(null);
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Failed to update listing status.');
      setStatusChangeProperty(null);
    }
  };

  return (
    <div className="space-y-6">
      {(error || actionError) && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error || actionError}</span>
        </div>
      )}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-blue-600" />
            <span>Brokerage Property Inventory ({agentProperties.length})</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage your high-ticket listings, pending RERA reviews, and unit inventory.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsBulkModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
          >
            <Upload className="w-4 h-4 text-blue-600" />
            <span>Bulk CSV Import</span>
          </button>
          <button
            onClick={onOpenNewPropertyWizard}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition"
          >
            <Plus className="w-4 h-4" />
            <span>Create Listing</span>
          </button>
        </div>
      </div>

      {/* Official Company Desk Banner for Unapproved Listing Updates */}
      <OfficialHelpdeskBanner contextTitle="Agent Brokerage Listing Update & Approval" />

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 no-scrollbar text-xs font-medium">
          {[
            { id: 'ALL', label: 'All', count: agentProperties.length },
            { id: 'ACTIVE', label: 'Active', count: agentProperties.filter(p => p.status === 'ACTIVE' || p.status === 'PUBLISHED').length },
            { id: 'PENDING', label: 'Pending Review', count: agentProperties.filter(p => p.status === 'PENDING_VERIFICATION' || p.status === 'PENDING_APPROVAL').length },
            { id: 'DRAFT', label: 'Drafts', count: agentProperties.filter(p => p.status === 'DRAFT').length },
            { id: 'CLOSED', label: 'Sold/Rented', count: agentProperties.filter(p => p.status === 'SOLD' || p.status === 'RENTED').length },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition flex items-center gap-1.5 ${
                activeTab === tab.id
                  ? 'bg-slate-900 text-white shadow-xs font-semibold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${activeTab === tab.id ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-600'}`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, sector..."
            className="w-full text-xs border border-slate-300 rounded-lg pl-8 pr-3 py-1.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {filteredProperties.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No Inventory Found"
          description="No listings match your current filters or search query."
          actionText="Add New Listing"
          onAction={onOpenNewPropertyWizard}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3.5">Property Listing</th>
                  <th className="px-5 py-3.5">Price & Terms</th>
                  <th className="px-5 py-3.5">Type & Area</th>
                  <th className="px-5 py-3.5">Moderation Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredProperties.map((prop) => {
                  const displayPrice =
                    prop.price >= 10000000
                      ? `₹${(prop.price / 10000000).toFixed(2)} Cr`
                      : `₹${(prop.price / 100000).toFixed(2)} Lakh`;

                  return (
                    <tr key={prop.id} className="hover:bg-slate-50/60 transition">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={prop.cover_image}
                            alt={prop.title}
                            className="w-12 h-12 rounded-lg object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <h4
                              onClick={() => onNavigateRoute(`/property/${prop.slug}`)}
                              className="font-bold text-slate-900 hover:text-blue-600 transition cursor-pointer line-clamp-1"
                            >
                              {prop.title}
                            </h4>
                            <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                              <span className="truncate">{prop.locality_name}, {prop.city_name}</span>
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span className="font-extrabold text-slate-900">{displayPrice}</span>
                        {prop.price_per_sqft && (
                          <span className="text-[10px] text-slate-400 block">₹{prop.price_per_sqft}/sqft</span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span className="font-medium capitalize text-slate-800">{prop.property_type} · {prop.listing_type}</span>
                        <span className="text-[10px] text-slate-400 block">
                          {prop.bedrooms ? `${prop.bedrooms} BHK · ` : ''}
                          {prop.carpet_area} {prop.area_unit}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="flex flex-col gap-1 items-start">
                          <StatusBadge status={prop.status} size="sm" />
                          {!(prop.is_verified && ['ACTIVE', 'PUBLISHED', 'APPROVED'].includes((prop.status || '').toUpperCase())) && (
                            <button
                              type="button"
                              disabled={!officialContactReady}
                              onClick={() => openCall()}
                              className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full hover:bg-amber-100 disabled:opacity-50 cursor-pointer"
                            >
                              <Lock className="w-2.5 h-2.5" />
                              <span>{officialContactReady && officialPhone ? `Update: ${officialPhone}` : 'Pending Admin Approval'}</span>
                            </button>
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-3.5 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => onNavigateRoute(`/property/${prop.slug}`)}
                            title="Preview property page"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDuplicate(prop)}
                            title="Duplicate listing"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setPropertyToArchive(prop)}
                            title="Archive listing"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                          >
                            <Archive className="w-4 h-4" />
                          </button>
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

      {/* CONFIRM ARCHIVE MODAL */}
      <ConfirmModal
        isOpen={Boolean(propertyToArchive)}
        title="Archive Broker Listing"
        message={`Archive "${propertyToArchive?.title}"? It will be deactivated from live public search.`}
        confirmLabel="Archive"
        confirmVariant="danger"
        onConfirm={handleConfirmArchive}
        onClose={() => setPropertyToArchive(null)}
      />

      {/* BULK UPLOAD MODAL */}
      <AgentBulkUploadModal
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        onSuccess={() => fetchListings()}
      />
    </div>
  );
};
