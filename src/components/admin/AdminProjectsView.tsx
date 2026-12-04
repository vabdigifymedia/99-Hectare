import React, { useState, useEffect, useCallback } from 'react';
import {
  Layers,
  Search,
  MapPin,
  Building2,
  ExternalLink,
  AlertCircle,
  Calendar,
} from 'lucide-react';
import { EmptyState } from '../common/EmptyState';
import {
  projectsService,
  adminBuildersService,
  locationsService,
  ProjectResponse,
  BuilderResponse,
  CityResponse,
  ApiError,
} from '../../api';

interface AdminProjectsViewProps {
  onNavigateRoute: (route: string) => void;
  globalSearch?: string;
}

const formatPrice = (val: string | number | null | undefined) => {
  const num = Number(val || 0);
  if (!num) return 'On Request';
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(1)} L`;
  return `₹${num.toLocaleString('en-IN')}`;
};

export const AdminProjectsView: React.FC<AdminProjectsViewProps> = ({
  onNavigateRoute,
  globalSearch = '',
}) => {
  const [projects, setProjects] = useState<ProjectResponse[]>([]);
  const [buildersById, setBuildersById] = useState<Map<number, BuilderResponse>>(new Map());
  const [citiesById, setCitiesById] = useState<Map<number, CityResponse>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState(globalSearch);

  useEffect(() => {
    if (globalSearch) setSearchQuery(globalSearch);
  }, [globalSearch]);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [projRes, buildersList, citiesRes] = await Promise.allSettled([
        projectsService.list({ page: 1, page_size: 100 }),
        adminBuildersService.listAll(),
        locationsService.listCities(),
      ]);

      if (projRes.status === 'fulfilled' && Array.isArray(projRes.value.data)) {
        setProjects(projRes.value.data);
      } else if (projRes.status === 'rejected') {
        setError(
          projRes.reason instanceof ApiError
            ? projRes.reason.message
            : 'Failed to load projects catalog.'
        );
      }

      if (buildersList.status === 'fulfilled') {
        setBuildersById(new Map(buildersList.value.map((b) => [b.id, b])));
      }

      if (citiesRes.status === 'fulfilled' && Array.isArray(citiesRes.value.data)) {
        setCitiesById(new Map(citiesRes.value.data.map((c) => [c.id, c])));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const filtered = projects.filter((p) => {
    const builder = buildersById.get(p.builder_id);
    const city = p.city_id ? citiesById.get(p.city_id) : undefined;
    const q = searchQuery.trim().toLowerCase();
    return (
      !q ||
      p.name.toLowerCase().includes(q) ||
      (builder?.company_name || '').toLowerCase().includes(q) ||
      (city?.name || '').toLowerCase().includes(q) ||
      (p.rera_number || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-blue-600" />
            <span>Developer Projects Catalog ({projects.length})</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Live township and residential developments sourced directly from GET /api/v1/projects.
          </p>
        </div>

        <div className="relative max-w-xs w-full">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search project, builder, city..."
            className="w-full text-xs border border-slate-300 rounded-lg pl-8 pr-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="p-6 rounded-2xl bg-white border border-slate-200 text-xs text-slate-500 text-center">
          Loading developer projects...
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No Matching Projects"
          description="No developer projects match your current search filter."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((proj) => {
            const builder = buildersById.get(proj.builder_id);
            const city = proj.city_id ? citiesById.get(proj.city_id) : undefined;
            const thumb =
              proj.media?.[0]?.url ||
              'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=400&q=80';

            return (
              <div
                key={proj.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col sm:flex-row gap-4 justify-between"
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <img
                    src={thumb}
                    alt={proj.name}
                    className="w-20 h-20 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold uppercase text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                        {proj.project_type}
                      </span>
                      <span className="text-[10px] font-bold uppercase text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                        {proj.status}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 truncate">{proj.name}</h3>
                    <p className="text-xs text-slate-600 flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{builder?.company_name || `Builder #${proj.builder_id}`}</span>
                    </p>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">
                        {proj.address || city?.name || 'India'}
                      </span>
                    </p>
                    <p className="text-[11px] font-semibold text-slate-800 pt-0.5">
                      {formatPrice(proj.price_from)} – {formatPrice(proj.price_to)}
                      {proj.total_units ? ` · ${proj.total_units} Units` : ''}
                    </p>
                    {proj.possession_date && (
                      <p className="text-[10px] text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>Possession: {new Date(proj.possession_date).toLocaleDateString()}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex sm:flex-col justify-end items-end gap-2 shrink-0">
                  <button
                    onClick={() => onNavigateRoute(`/projects/${proj.slug || proj.id}`)}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>View Live</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
