import React, { useState, useEffect, useCallback } from 'react';
import {
  Sparkles,
  Plus,
  Search,
  Edit3,
  Power,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react';
import { EmptyState } from '../common/EmptyState';
import { amenitiesService, http, AmenityResponse, ApiError } from '../../api';

interface AdminAmenitiesViewProps {
  globalSearch?: string;
}

export const AdminAmenitiesView: React.FC<AdminAmenitiesViewProps> = ({ globalSearch = '' }) => {
  const [amenities, setAmenities] = useState<AmenityResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState(globalSearch);
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAmenity, setEditingAmenity] = useState<AmenityResponse | null>(null);
  const [formState, setFormState] = useState({
    name: '',
    category: 'Convenience',
    description: '',
    icon: '',
    is_active: true,
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (globalSearch) setSearchQuery(globalSearch);
  }, [globalSearch]);

  const fetchAmenities = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await amenitiesService.list();
      setAmenities(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load amenities catalog.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAmenities();
  }, [fetchAmenities]);

  const categories = React.useMemo(() => {
    const set = new Set(amenities.map((a) => a.category || 'General'));
    return ['ALL', ...Array.from(set)];
  }, [amenities]);

  const filtered = amenities.filter((am) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      am.name.toLowerCase().includes(q) ||
      (am.description || '').toLowerCase().includes(q) ||
      (am.category || '').toLowerCase().includes(q);
    if (!matchesSearch) return false;
    if (categoryFilter !== 'ALL' && (am.category || 'General') !== categoryFilter) return false;
    if (statusFilter === 'ACTIVE' && !am.is_active) return false;
    if (statusFilter === 'INACTIVE' && am.is_active) return false;
    return true;
  });

  const openAddModal = () => {
    setEditingAmenity(null);
    setFormState({
      name: '',
      category: categories.find((c) => c !== 'ALL') || 'Convenience',
      description: '',
      icon: '',
      is_active: true,
    });
    setIsFormOpen(true);
  };

  const openEditModal = (am: AmenityResponse) => {
    setEditingAmenity(am);
    setFormState({
      name: am.name,
      category: am.category || 'Convenience',
      description: am.description || '',
      icon: am.icon || '',
      is_active: am.is_active,
    });
    setIsFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const normalizedName = formState.name.trim().toLowerCase();
    const duplicate = amenities.find(
      (a) => a.name.trim().toLowerCase() === normalizedName && a.id !== editingAmenity?.id
    );
    if (duplicate) {
      setError(`Amenity "${duplicate.name}" already exists (ID #${duplicate.id}). Duplicate records are prevented.`);
      return;
    }

    setIsSaving(true);
    try {
      if (editingAmenity) {
        await http.put<AmenityResponse>(`/api/v1/admin/amenities/${editingAmenity.id}`, {
          name: formState.name.trim(),
          category: formState.category.trim() || null,
          description: formState.description.trim() || null,
          icon: formState.icon.trim() || null,
          is_active: formState.is_active,
        });
        setNotice(`Updated amenity "${formState.name.trim()}".`);
      } else {
        await http.post<AmenityResponse>('/api/v1/admin/amenities', {
          name: formState.name.trim(),
          category: formState.category.trim() || null,
          description: formState.description.trim() || null,
          icon: formState.icon.trim() || null,
          is_active: formState.is_active,
        });
        setNotice(`Created amenity "${formState.name.trim()}".`);
      }
      setIsFormOpen(false);
      await fetchAmenities();
    } catch (err) {
      if (err instanceof ApiError && (err.status === 404 || err.status === 405)) {
        setError(
          'Backend server currently exposes GET /api/v1/amenities only (no POST/PUT/PATCH /api/v1/admin/amenities endpoint yet). Existing catalog records remain intact without fake local duplicates.'
        );
      } else {
        setError(err instanceof ApiError ? err.message : 'Unable to save amenity.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = async (am: AmenityResponse) => {
    setError(null);
    setNotice(null);
    try {
      await http.patch<AmenityResponse>(`/api/v1/admin/amenities/${am.id}`, {
        is_active: !am.is_active,
      });
      setNotice(`Amenity "${am.name}" is now ${!am.is_active ? 'Active' : 'Inactive'}.`);
      await fetchAmenities();
    } catch (err) {
      if (err instanceof ApiError && (err.status === 404 || err.status === 405)) {
        setError(
          'Toggling amenity active state requires PATCH /api/v1/admin/amenities/{id} on the backend server (currently GET-only).'
        );
      } else {
        setError(err instanceof ApiError ? err.message : 'Failed to toggle amenity status.');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600" />
            <span>Amenities Master Catalog ({amenities.length})</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Same live amenities taxonomy used across Post Property Wizard, Marketplace filters, and Property pages.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Amenity</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-xs">
          <span className="text-slate-500 font-medium">Total Amenities</span>
          <p className="text-xl font-bold text-slate-900 mt-1">{loading ? '—' : amenities.length}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-xs">
          <span className="text-slate-500 font-medium">Active Features</span>
          <p className="text-xl font-bold text-emerald-600 mt-1">
            {loading ? '—' : amenities.filter((a) => a.is_active).length}
          </p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-xs">
          <span className="text-slate-500 font-medium">Inactive Features</span>
          <p className="text-xl font-bold text-slate-500 mt-1">
            {loading ? '—' : amenities.filter((a) => !a.is_active).length}
          </p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-xs">
          <span className="text-slate-500 font-medium">Categories</span>
          <p className="text-xl font-bold text-blue-600 mt-1">
            {loading ? '—' : Math.max(0, categories.length - 1)}
          </p>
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

      {/* Search & Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search amenity name or category..."
            className="w-full text-xs border border-slate-300 rounded-lg pl-8 pr-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
          {(['ALL', 'ACTIVE', 'INACTIVE'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1.5 rounded-lg transition cursor-pointer ${
                statusFilter === st
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="p-6 rounded-2xl bg-white border border-slate-200 text-xs text-slate-500 text-center">
          Loading amenities from backend...
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No Amenities Found"
          description="No backend amenities match your current search or filter."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((am) => (
            <div
              key={am.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 leading-snug">{am.name}</h3>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold">
                      {am.category || 'General'}
                    </span>
                  </div>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                    am.is_active
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-slate-100 text-slate-500 border-slate-200'
                  }`}
                >
                  {am.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>

              {am.description && (
                <p className="text-xs text-slate-500 line-clamp-2">{am.description}</p>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                <span className="text-[10px] font-mono text-slate-400">Amenity #{am.id}</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEditModal(am)}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => handleToggleActive(am)}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold flex items-center gap-1 cursor-pointer ${
                      am.is_active
                        ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                    }`}
                  >
                    <Power className="w-3 h-3" />
                    <span>{am.is_active ? 'Deactivate' : 'Activate'}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Amenity Modal */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsFormOpen(false)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-md w-full shadow-2xl p-6 space-y-4 border border-slate-200 text-xs"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingAmenity ? `Edit Amenity #${editingAmenity.id}` : 'Add New Amenity'}
              </h3>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Amenity Name *</label>
              <input
                type="text"
                required
                value={formState.name}
                onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                placeholder="e.g. Concierge Desk"
                className="w-full border border-slate-300 rounded-lg p-2 text-slate-900"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={formState.category}
                onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                className="w-full border border-slate-300 rounded-lg p-2 bg-white text-slate-900"
              >
                <option value="Convenience">Convenience</option>
                <option value="Eco-friendly">Eco-friendly</option>
                <option value="Safety & Security">Safety &amp; Security</option>
                <option value="Sports">Sports</option>
                <option value="Leisure">Leisure</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Description</label>
              <textarea
                rows={2}
                value={formState.description}
                onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                placeholder="Short feature description..."
                className="w-full border border-slate-300 rounded-lg p-2 text-slate-900"
              />
            </div>

            <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={formState.is_active}
                onChange={(e) => setFormState({ ...formState, is_active: e.target.checked })}
              />
              <span>Active in listing wizard &amp; filters</span>
            </label>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold disabled:opacity-50"
              >
                {isSaving ? 'Saving...' : editingAmenity ? 'Save Changes' : 'Create Amenity'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
