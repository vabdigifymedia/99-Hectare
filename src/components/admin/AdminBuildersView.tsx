import React, { useState, useEffect, useCallback } from 'react';
import {
  HardHat,
  Search,
  ShieldCheck,
  ShieldAlert,
  Eye,
  Edit3,
  Phone,
  Mail,
  Globe,
  Building2,
  MapPin,
  Check,
  X,
  Ban,
  AlertCircle,
  ExternalLink,
  Calendar,
  Award,
  Power,
} from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import {
  adminBuildersService,
  adminUsersService,
  projectsService,
  locationsService,
  http,
  tokenStorage,
  BuilderResponse,
  ProjectResponse,
  CityResponse,
  UserResponse,
  ApiError,
} from '../../api';

interface AdminBuildersViewProps {
  onNavigateRoute: (route: string) => void;
  globalSearch?: string;
}

export const AdminBuildersView: React.FC<AdminBuildersViewProps> = ({
  onNavigateRoute,
  globalSearch = '',
}) => {
  const [builders, setBuilders] = useState<BuilderResponse[]>([]);
  const [projects, setProjects] = useState<ProjectResponse[]>([]);
  const [cities, setCities] = useState<CityResponse[]>([]);
  const [usersById, setUsersById] = useState<Map<number, UserResponse>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState(globalSearch);
  const [verificationFilter, setVerificationFilter] = useState<string>('ALL');
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [selectedBuilder, setSelectedBuilder] = useState<BuilderResponse | null>(null);
  const [editingBuilder, setEditingBuilder] = useState<BuilderResponse | null>(null);
  const [editForm, setEditForm] = useState({
    company_name: '',
    description: '',
    email: '',
    phone: '',
    website: '',
    license_number: '',
    rera_registration_number: '',
    established_year: '',
    is_active: true,
    is_featured: false,
  });
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  useEffect(() => {
    if (globalSearch) setSearchQuery(globalSearch);
  }, [globalSearch]);

  const fetchBuildersData = useCallback(async () => {
    if (!tokenStorage.getAccess()) return;
    setLoading(true);
    setError(null);
    try {
      const [buildersRes, projectsRes, citiesRes, usersRes] = await Promise.allSettled([
        adminBuildersService.listAll(),
        projectsService.list({ page: 1, page_size: 100 }),
        locationsService.listCities(),
        adminUsersService.listAll(),
      ]);

      if (buildersRes.status === 'fulfilled') {
        setBuilders(buildersRes.value);
      } else {
        setError(
          buildersRes.reason instanceof ApiError
            ? buildersRes.reason.message
            : 'Failed to load builders from backend.'
        );
      }

      if (projectsRes.status === 'fulfilled' && Array.isArray(projectsRes.value.data)) {
        setProjects(projectsRes.value.data);
      }

      if (citiesRes.status === 'fulfilled' && Array.isArray(citiesRes.value.data)) {
        setCities(citiesRes.value.data);
      }

      if (usersRes.status === 'fulfilled') {
        setUsersById(new Map(usersRes.value.map((u) => [u.id, u])));
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to fetch builder directory.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBuildersData();
  }, [fetchBuildersData]);

  const cityNameById = React.useMemo(
    () => new Map(cities.map((c) => [c.id, c.name])),
    [cities]
  );

  const getBuilderProjects = (builderId: number) =>
    projects.filter((p) => p.builder_id === builderId);

  const getBuilderLocations = (builderId: number) => {
    const bProjects = getBuilderProjects(builderId);
    const names = Array.from(
      new Set(
        bProjects
          .map((p) => (p.city_id ? cityNameById.get(p.city_id) : undefined))
          .filter(Boolean) as string[]
      )
    );
    return names.length > 0 ? names.join(', ') : 'Pan India';
  };

  const handleVerificationUpdate = async (
    builder: BuilderResponse,
    nextStatus: 'VERIFIED' | 'PENDING' | 'REJECTED' | 'SUSPENDED'
  ) => {
    setError(null);
    setNotice(null);
    try {
      await adminBuildersService.verify(builder.id, { verification_status: nextStatus });
      setNotice(`Builder "${builder.company_name}" status updated to ${nextStatus}.`);
      await fetchBuildersData();
      if (selectedBuilder?.id === builder.id) {
        setSelectedBuilder((prev) => (prev ? { ...prev, verification_status: nextStatus } : null));
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update builder verification status.');
    }
  };

  const openEditModal = (builder: BuilderResponse) => {
    setEditingBuilder(builder);
    setEditForm({
      company_name: builder.company_name || '',
      description: builder.description || '',
      email: builder.email || '',
      phone: builder.phone || '',
      website: builder.website || '',
      license_number: builder.license_number || '',
      rera_registration_number: builder.rera_registration_number || '',
      established_year: builder.established_year ? String(builder.established_year) : '',
      is_active: builder.is_active,
      is_featured: builder.is_featured,
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBuilder) return;
    setIsSavingEdit(true);
    setError(null);
    setNotice(null);

    try {
      await http.put<BuilderResponse>(`/api/v1/admin/builders/${editingBuilder.id}`, {
        company_name: editForm.company_name.trim(),
        description: editForm.description.trim() || null,
        email: editForm.email.trim() || null,
        phone: editForm.phone.trim() || null,
        website: editForm.website.trim() || null,
        license_number: editForm.license_number.trim() || null,
        rera_registration_number: editForm.rera_registration_number.trim() || null,
        established_year: editForm.established_year ? Number(editForm.established_year) : null,
        is_active: editForm.is_active,
        is_featured: editForm.is_featured,
      });
      setNotice(`Updated builder "${editForm.company_name}".`);
      setEditingBuilder(null);
      await fetchBuildersData();
    } catch (err) {
      if (err instanceof ApiError && (err.status === 404 || err.status === 405)) {
        setError(
          'Backend API currently exposes PATCH /api/v1/admin/builders/{id}/verify for verification status, but does not yet expose PUT /api/v1/admin/builders/{id} for editing profile fields or toggling account active status.'
        );
      } else {
        setError(err instanceof ApiError ? err.message : 'Unable to save builder profile changes.');
      }
    } finally {
      setIsSavingEdit(false);
    }
  };

  const filteredBuilders = builders.filter((b) => {
    const owner = b.user_id ? usersById.get(b.user_id) : undefined;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      b.company_name.toLowerCase().includes(q) ||
      (b.description || '').toLowerCase().includes(q) ||
      (b.email || '').toLowerCase().includes(q) ||
      (b.phone || '').toLowerCase().includes(q) ||
      (b.rera_registration_number || '').toLowerCase().includes(q) ||
      (owner?.full_name || '').toLowerCase().includes(q) ||
      getBuilderLocations(b.id).toLowerCase().includes(q);

    if (!matchesSearch) return false;
    if (verificationFilter !== 'ALL' && b.verification_status !== verificationFilter) return false;
    if (activeFilter === 'ACTIVE' && !b.is_active) return false;
    if (activeFilter === 'INACTIVE' && b.is_active) return false;
    return true;
  });

  const verifiedCount = builders.filter((b) => b.verification_status === 'VERIFIED').length;
  const pendingCount = builders.filter((b) => b.verification_status === 'PENDING').length;
  const activeCount = builders.filter((b) => b.is_active).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <HardHat className="w-5 h-5 text-blue-600" />
            <span>Builders &amp; Developer Profiles ({builders.length})</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Inspect registered real estate developers, contact coordinates, associated projects, and RERA compliance.
          </p>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-semibold">
          {['ALL', 'VERIFIED', 'PENDING', 'REJECTED', 'SUSPENDED'].map((status) => (
            <button
              key={status}
              onClick={() => setVerificationFilter(status)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition cursor-pointer ${
                verificationFilter === status
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-xs">
          <span className="text-slate-500 font-medium">Total Builders</span>
          <p className="text-xl font-bold text-slate-900 mt-1">{loading ? '—' : builders.length}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-xs">
          <span className="text-slate-500 font-medium">Verified Builders</span>
          <p className="text-xl font-bold text-emerald-600 mt-1">{loading ? '—' : verifiedCount}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-xs">
          <span className="text-slate-500 font-medium">Pending Verification</span>
          <p className="text-xl font-bold text-amber-600 mt-1">{loading ? '—' : pendingCount}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-xs">
          <span className="text-slate-500 font-medium">Active Accounts</span>
          <p className="text-xl font-bold text-blue-600 mt-1">{loading ? '—' : activeCount}</p>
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
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Search & Account Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search company, RERA #, contact, city..."
            className="w-full text-xs border border-slate-300 rounded-lg pl-8 pr-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-1.5 text-xs font-semibold">
          {(['ALL', 'ACTIVE', 'INACTIVE'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setActiveFilter(st)}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeFilter === st
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {st === 'ALL' ? 'All Accounts' : st === 'ACTIVE' ? 'Active Only' : 'Inactive Only'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="p-6 rounded-2xl bg-white border border-slate-200 text-xs text-slate-500 text-center">
          Loading builder profiles from database...
        </div>
      ) : filteredBuilders.length === 0 ? (
        <EmptyState
          icon={HardHat}
          title="No Builders Found"
          description="No builder profiles match your search or selected filters."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredBuilders.map((builder) => {
            const owner = builder.user_id ? usersById.get(builder.user_id) : undefined;
            const bProjects = getBuilderProjects(builder.id);
            const locationLabel = getBuilderLocations(builder.id);

            return (
              <div
                key={builder.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={
                      builder.logo ||
                      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=250&q=80'
                    }
                    alt={builder.company_name}
                    className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shrink-0 bg-slate-50"
                  />

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900 truncate">
                        {builder.company_name}
                      </h3>
                      <StatusBadge status={builder.verification_status} type="verification" size="sm" />
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          builder.is_active
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {builder.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    {owner && (
                      <p className="text-[11px] text-slate-500">
                        Account Contact: <strong className="text-slate-700">{owner.full_name}</strong>
                      </p>
                    )}

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {builder.description || 'Registered real estate developer profile.'}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-[11px] text-slate-500">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        {locationLabel}
                      </span>
                      <span className="flex items-center gap-1">
                        <Building2 className="w-3 h-3 text-slate-400" />
                        {bProjects.length} {bProjects.length === 1 ? 'Project' : 'Projects'}
                      </span>
                      {builder.established_year && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          Est. {builder.established_year}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Admin-only contact & RERA row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-600">
                  <div className="flex items-center gap-1.5 truncate">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{builder.email || owner?.email || 'No email on record'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{builder.phone || owner?.phone || 'No phone on record'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate sm:col-span-2">
                    <Award className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">
                      RERA: <strong>{builder.rera_registration_number || 'Pending'}</strong>
                      {builder.license_number ? ` · License: ${builder.license_number}` : ''}
                    </span>
                  </div>
                </div>

                {/* Action Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedBuilder(builder)}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Details</span>
                    </button>
                    <button
                      onClick={() => openEditModal(builder)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {builder.verification_status !== 'VERIFIED' && (
                      <button
                        onClick={() => handleVerificationUpdate(builder, 'VERIFIED')}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center gap-1 transition cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Verify</span>
                      </button>
                    )}
                    {builder.verification_status !== 'SUSPENDED' && (
                      <button
                        onClick={() => handleVerificationUpdate(builder, 'SUSPENDED')}
                        className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-[11px] font-semibold flex items-center gap-1 transition cursor-pointer"
                      >
                        <Ban className="w-3 h-3" />
                        <span>Suspend</span>
                      </button>
                    )}
                    {builder.verification_status !== 'REJECTED' && (
                      <button
                        onClick={() => handleVerificationUpdate(builder, 'REJECTED')}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-semibold flex items-center gap-1 transition cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                        <span>Reject</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Builder Detail Inspection Modal */}
      {selectedBuilder && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelectedBuilder(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden border border-slate-200 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-slate-900 p-6 text-white flex items-start justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <img
                  src={
                    selectedBuilder.logo ||
                    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=250&q=80'
                  }
                  alt={selectedBuilder.company_name}
                  className="w-16 h-16 rounded-2xl object-cover border border-white/20 shrink-0 bg-white"
                />
                <div className="min-w-0">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400">
                    Builder Profile #{selectedBuilder.id}
                  </span>
                  <h3 className="text-xl font-bold truncate">{selectedBuilder.company_name}</h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {getBuilderLocations(selectedBuilder.id)} · Verification:{' '}
                    <strong className="text-white">{selectedBuilder.verification_status}</strong>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedBuilder(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto text-xs">
              <div>
                <h4 className="font-bold text-slate-900 mb-1">Company Overview</h4>
                <p className="text-slate-600 leading-relaxed">
                  {selectedBuilder.description || 'No company description provided.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Email</span>
                  <span className="font-semibold text-slate-900">{selectedBuilder.email || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Phone</span>
                  <span className="font-semibold text-slate-900">{selectedBuilder.phone || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">RERA Number</span>
                  <span className="font-semibold text-slate-900 font-mono">
                    {selectedBuilder.rera_registration_number || 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Website</span>
                  {selectedBuilder.website ? (
                    <a
                      href={selectedBuilder.website}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-600 hover:underline font-semibold inline-flex items-center gap-1"
                    >
                      <span>{selectedBuilder.website}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="font-semibold text-slate-900">N/A</span>
                  )}
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 mb-2">
                  Associated Developments ({getBuilderProjects(selectedBuilder.id).length})
                </h4>
                {getBuilderProjects(selectedBuilder.id).length === 0 ? (
                  <p className="text-slate-500 italic">No projects linked to this builder ID yet.</p>
                ) : (
                  <div className="space-y-2">
                    {getBuilderProjects(selectedBuilder.id).map((proj) => (
                      <div
                        key={proj.id}
                        className="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 truncate">{proj.name}</p>
                          <p className="text-[11px] text-slate-500">
                            {proj.project_type} · {proj.status} · RERA: {proj.rera_number || 'Verified'}
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            setSelectedBuilder(null);
                            onNavigateRoute(`/projects/${proj.slug || proj.id}`);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold shrink-0 cursor-pointer"
                        >
                          Open Project
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                <button
                  onClick={() => {
                    setSelectedBuilder(null);
                    onNavigateRoute(`/builders/${selectedBuilder.id}`);
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Public Profile</span>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleVerificationUpdate(selectedBuilder, 'VERIFIED')}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                  >
                    Mark Verified
                  </button>
                  <button
                    onClick={() => handleVerificationUpdate(selectedBuilder, 'PENDING')}
                    className="px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-semibold cursor-pointer"
                  >
                    Set Pending
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Builder Edit Modal */}
      {editingBuilder && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setEditingBuilder(null)}
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-lg w-full shadow-2xl p-6 space-y-4 border border-slate-200 text-xs"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                Edit Builder: {editingBuilder.company_name}
              </h3>
              <button
                type="button"
                onClick={() => setEditingBuilder(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Company Name</label>
                <input
                  type="text"
                  required
                  value={editForm.company_name}
                  onChange={(e) => setEditForm({ ...editForm, company_name: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2 text-slate-900"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Contact Email</label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2 text-slate-900"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Contact Phone</label>
                <input
                  type="text"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2 text-slate-900"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">RERA Registration #</label>
                <input
                  type="text"
                  value={editForm.rera_registration_number}
                  onChange={(e) =>
                    setEditForm({ ...editForm, rera_registration_number: e.target.value })
                  }
                  className="w-full border border-slate-300 rounded-lg p-2 text-slate-900"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Established Year</label>
                <input
                  type="number"
                  value={editForm.established_year}
                  onChange={(e) => setEditForm({ ...editForm, established_year: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2 text-slate-900"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Website</label>
                <input
                  type="url"
                  value={editForm.website}
                  onChange={(e) => setEditForm({ ...editForm, website: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2 text-slate-900"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2 text-slate-900"
                />
              </div>
              <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editForm.is_active}
                  onChange={(e) => setEditForm({ ...editForm, is_active: e.target.checked })}
                />
                <Power className="w-3.5 h-3.5 text-emerald-600" />
                <span>Account Active</span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingBuilder(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingEdit}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold disabled:opacity-50"
              >
                {isSavingEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
