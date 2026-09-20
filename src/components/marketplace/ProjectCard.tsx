import React from 'react';
import { 
  Building2, 
  MapPin, 
  Calendar, 
  Layers, 
  ShieldCheck, 
  Sparkles, 
  Download,
  ArrowRight,
  Heart
} from 'lucide-react';
import { MarketplaceProject } from '../../types/marketplace';

interface ProjectCardProps {
  project: MarketplaceProject;
  isSaved: boolean;
  onToggleSave: (project: MarketplaceProject) => void;
  onSelectProject: (project: MarketplaceProject) => void;
  onDownloadBrochure: (project: MarketplaceProject) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  isSaved,
  onToggleSave,
  onSelectProject,
  onDownloadBrochure,
}) => {
  const formatPrice = (p: number) => {
    if (p >= 10000000) {
      return `₹${(p / 10000000).toFixed(1)} Cr`;
    }
    return `₹${(p / 100000).toFixed(1)} L`;
  };

  return (
    <div 
      className="group bg-white rounded-2xl border border-slate-200/80 hover:border-slate-300 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden cursor-pointer"
      onClick={() => onSelectProject(project)}
    >
      {/* 16:9 Image */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
        <img
          src={project.image}
          alt={project.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/30 pointer-events-none" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          {project.featured && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-400 text-slate-950 text-[11px] font-bold shadow-md">
              <Sparkles className="w-3 h-3 fill-slate-950" />
              <span>FEATURED PROJECT</span>
            </span>
          )}
          {project.reraApproved && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-600 text-white text-[10px] font-bold shadow-md">
              <ShieldCheck className="w-3 h-3" />
              <span>RERA APPROVED</span>
            </span>
          )}
        </div>

        {/* Save button */}
        <div className="absolute top-3 right-3 z-10">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(project);
            }}
            title={isSaved ? 'Remove from Saved' : 'Save Project'}
            className={`w-8 h-8 rounded-full backdrop-blur-md flex items-center justify-center transition-all ${
              isSaved
                ? 'bg-rose-600 text-white shadow-lg'
                : 'bg-slate-900/70 hover:bg-slate-900 text-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-white' : ''}`} />
          </button>
        </div>

        {/* Bottom price overlay */}
        <div className="absolute bottom-3 left-3 right-3 flex items-baseline justify-between z-10 text-white">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-300 block">Starting from</span>
            <div className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-white drop-shadow-sm">
              {formatPrice(project.minPrice)} – {formatPrice(project.maxPrice)}
            </div>
          </div>

          <span className="px-2.5 py-1 rounded-md bg-blue-600 text-white text-[11px] font-bold uppercase tracking-wider shadow-md">
            {project.status}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          {/* Builder */}
          <div className="flex items-center gap-1.5 text-xs text-blue-600 font-bold uppercase tracking-wider mb-1">
            <Building2 className="w-3.5 h-3.5" />
            <span>{project.builder}</span>
          </div>

          {/* Project Title */}
          <h3 className="font-serif text-lg sm:text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
            {project.name}
          </h3>

          {/* Location */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{project.location}, {project.city}</span>
          </div>

          {/* Configurations & Specs */}
          <div className="grid grid-cols-2 gap-2 py-3 mt-3 border-y border-slate-100 text-xs text-slate-700">
            <div>
              <span className="text-[10px] text-slate-400 block font-medium">Configurations</span>
              <span className="font-bold text-slate-900">{project.configurations.join(', ')}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block font-medium">Possession</span>
              <div className="flex items-center gap-1 font-bold text-slate-900">
                <Calendar className="w-3 h-3 text-blue-600" />
                <span>{project.possession}</span>
              </div>
            </div>
          </div>

          {/* Amenities preview */}
          <div className="flex items-center gap-1.5 pt-3 overflow-hidden">
            {project.amenities.slice(0, 4).map((amenity, idx) => (
              <span 
                key={idx} 
                className="inline-block px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium whitespace-nowrap"
              >
                {amenity}
              </span>
            ))}
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="pt-3 flex items-center gap-2 border-t border-slate-100">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDownloadBrochure(project);
            }}
            className="flex-1 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-blue-600" />
            <span>Brochure</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectProject(project);
            }}
            className="flex-1 py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center justify-center gap-1 transition-colors shadow-sm cursor-pointer"
          >
            <span>View Project</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </div>
  );
};
