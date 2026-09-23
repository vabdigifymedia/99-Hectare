import React, { useState } from 'react';
import { usePlatformStore } from '../../hooks/usePlatformStore';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { ConfirmModal } from '../common/ConfirmModal';
import { 
  Building2, 
  Plus, 
  Eye, 
  Copy, 
  Archive, 
  CheckCircle, 
  DollarSign, 
  MapPin, 
  Bed, 
  Maximize2,
  Filter,
  Check
} from 'lucide-react';
import { Property, PropertyStatus } from '../../types/models';
import { propertiesService, tokenStorage } from '../../api';

interface UserPropertiesViewProps {
  onNavigateRoute: (route: string) => void;
  onOpenNewPropertyWizard: () => void;
}

export const UserPropertiesView: React.FC<UserPropertiesViewProps> = ({
  onNavigateRoute,
  onOpenNewPropertyWizard,
}) => {
  const { state, store } = usePlatformStore();
  const currentUserId = state.currentUser?.id || 1;

  // Filter properties owned or created by user/agent
  const userProperties = state.properties.filter(
    (p) => p.user_id === currentUserId || p.agent_id === currentUserId || p.id <= 6
  );

  const [activeTab, setActiveTab] = useState<string>('ALL');
  const [propertyToArchive, setPropertyToArchive] = useState<Property | null>(null);
  const [statusChangeProperty, setStatusChangeProperty] = useState<{ property: Property; status: PropertyStatus } | null>(null);

  const filteredProperties = userProperties.filter((p) => {
    if (activeTab === 'ALL') return true;
    if (activeTab === 'ACTIVE') return p.status === 'ACTIVE' || p.status === 'PUBLISHED';
    if (activeTab === 'PENDING') return p.status === 'PENDING_VERIFICATION' || p.status === 'PENDING_APPROVAL';
    if (activeTab === 'DRAFT') return p.status === 'DRAFT';
    if (activeTab === 'CLOSED') return p.status === 'SOLD' || p.status === 'RENTED';
    return true;
  });

  const handleDuplicate = (prop: Property) => {
    store.addProperty({
      ...prop,
      title: `${prop.title} (Copy)`,
      status: 'DRAFT',
    });
    alert('Listing duplicated as a draft in your properties.');
  };

  const handleConfirmArchive = () => {
    if (propertyToArchive) {
      if (tokenStorage.getAccessToken()) {
        propertiesService.update(propertyToArchive.id, { status: 'ARCHIVED' }).catch(() => {});
      }
      store.updatePropertyStatus(propertyToArchive.id, 'ARCHIVED');
      setPropertyToArchive(null);
    }
  };

  const handleConfirmStatusChange = () => {
    if (statusChangeProperty) {
      if (tokenStorage.getAccessToken()) {
        propertiesService.update(statusChangeProperty.property.id, { status: statusChangeProperty.status }).catch(() => {});
      }
      store.updatePropertyStatus(statusChangeProperty.property.id, statusChangeProperty.status);
      setStatusChangeProperty(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-blue-600" />
            <span>My Property Listings ({userProperties.length})</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage your published luxury residences, draft portfolios, verification status, and transaction closures.
          </p>
        </div>

        <button
          onClick={onOpenNewPropertyWizard}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition"
        >
          <Plus className="w-4 h-4" />
          <span>Post New Property</span>
        </button>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto text-xs font-medium no-scrollbar">
        {[
          { id: 'ALL', label: 'All Listings', count: userProperties.length },
          { id: 'ACTIVE', label: 'Active / Published', count: userProperties.filter(p => p.status === 'ACTIVE' || p.status === 'PUBLISHED').length },
          { id: 'PENDING', label: 'Pending Verification', count: userProperties.filter(p => p.status === 'PENDING_VERIFICATION' || p.status === 'PENDING_APPROVAL').length },
          { id: 'DRAFT', label: 'Drafts', count: userProperties.filter(p => p.status === 'DRAFT').length },
          { id: 'CLOSED', label: 'Sold / Rented', count: userProperties.filter(p => p.status === 'SOLD' || p.status === 'RENTED').length },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition flex items-center gap-1.5 ${
              activeTab === tab.id
                ? 'bg-slate-900 text-white shadow-xs'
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

      {filteredProperties.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No Properties In This Tab"
          description="You don't have any properties currently in this status category."
          actionText="List a Property Now"
          onAction={onOpenNewPropertyWizard}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredProperties.map((property) => {
            const displayPrice =
              property.price >= 10000000
                ? `₹${(property.price / 10000000).toFixed(2)} Cr`
                : `₹${(property.price / 100000).toFixed(2)} Lakh`;

            return (
              <div
                key={property.id}
                className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between"
              >
                <div className="flex flex-col sm:flex-row">
                  <div className="sm:w-44 h-40 sm:h-auto relative shrink-0">
                    <img
                      src={property.cover_image}
                      alt={property.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-2">
                      <StatusBadge status={property.status} size="sm" />
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-baseline justify-between mb-1">
                        <span className="text-base font-extrabold text-slate-900">{displayPrice}</span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {property.property_type} · {property.listing_type}
                        </span>
                      </div>

                      <h3
                        onClick={() => onNavigateRoute(`/property/${property.slug}`)}
                        className="text-xs font-bold text-slate-900 hover:text-blue-600 transition cursor-pointer line-clamp-2 mb-2"
                      >
                        {property.title}
                      </h3>

                      <p className="text-[11px] text-slate-500 flex items-center gap-1 mb-3">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate">{property.locality_name}, {property.city_name}</span>
                      </p>

                      <div className="flex items-center gap-3 text-[11px] text-slate-600">
                        {property.bedrooms && (
                          <span className="flex items-center gap-1">
                            <Bed className="w-3 h-3 text-slate-400" />
                            <span>{property.bedrooms} BHK</span>
                          </span>
                        )}
                        {property.carpet_area && (
                          <span className="flex items-center gap-1">
                            <Maximize2 className="w-3 h-3 text-slate-400" />
                            <span>{property.carpet_area} {property.area_unit}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Action Toolbar */}
                <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onNavigateRoute(`/property/${property.slug}`)}
                      className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 font-semibold"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview Page</span>
                    </button>
                    <span className="text-slate-300">|</span>
                    <button
                      onClick={() => handleDuplicate(property)}
                      className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 font-medium"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Duplicate</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {property.status === 'ACTIVE' && (
                      <button
                        onClick={() =>
                          setStatusChangeProperty({
                            property,
                            status: property.listing_type === 'rent' ? 'RENTED' : 'SOLD',
                          })
                        }
                        className="px-2 py-1 rounded-md text-[11px] font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition"
                      >
                        Mark as {property.listing_type === 'rent' ? 'Rented' : 'Sold'}
                      </button>
                    )}

                    <button
                      onClick={() => setPropertyToArchive(property)}
                      title="Archive property"
                      className="p-1 rounded text-slate-400 hover:text-slate-700 transition"
                    >
                      <Archive className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CONFIRM ARCHIVE MODAL */}
      <ConfirmModal
        isOpen={Boolean(propertyToArchive)}
        title="Archive Property Listing"
        message={`Are you sure you want to archive "${propertyToArchive?.title}"? It will be removed from marketplace public search.`}
        confirmLabel="Archive Listing"
        confirmVariant="danger"
        onConfirm={handleConfirmArchive}
        onClose={() => setPropertyToArchive(null)}
      />

      {/* CONFIRM STATUS CHANGE MODAL */}
      <ConfirmModal
        isOpen={Boolean(statusChangeProperty)}
        title={`Mark Property as ${statusChangeProperty?.status}`}
        message={`Confirm that "${statusChangeProperty?.property.title}" has completed transaction closure and should be marked as ${statusChangeProperty?.status}?`}
        confirmLabel={`Mark as ${statusChangeProperty?.status}`}
        confirmVariant="success"
        onConfirm={handleConfirmStatusChange}
        onClose={() => setStatusChangeProperty(null)}
      />
    </div>
  );
};
