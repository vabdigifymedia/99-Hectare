import React from 'react';
import { Heart, CheckCircle2, ArrowRight } from 'lucide-react';
import { BuilderProject } from '../types';

interface PremiumProjectsProps {
  projects: BuilderProject[];
  savedProjectIds: string[];
  onToggleSaveProject: (id: string) => void;
  onSelectProject: (project: BuilderProject) => void;
  onViewAllProjects: () => void;
}

export const PremiumProjects: React.FC<PremiumProjectsProps> = ({
  projects,
  savedProjectIds,
  onToggleSaveProject,
  onSelectProject,
  onViewAllProjects,
}) => {
  return (
    <section className="py-14 bg-[#f8fafc]" data-purpose="builder-projects">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-2 gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
              New &amp; Noteworthy Projects
            </p>
            <div className="flex items-center space-x-3">
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
                Premium Projects by Top Builders
              </h2>
              <span className="w-10 h-[2px] bg-amber-400 hidden sm:inline-block"></span>
            </div>
          </div>
          <button 
            onClick={onViewAllProjects}
            className="inline-flex items-center text-xs font-semibold text-blue-600 hover:text-blue-700 group transition cursor-pointer"
          >
            <span>View All Projects</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1.5 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        {/* 4 Builder Project Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {projects.map((proj) => {
            const isSaved = savedProjectIds.includes(proj.id);

            return (
              <div
                key={proj.id}
                onClick={() => onSelectProject(proj)}
                className="bg-white rounded-xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-between group cursor-pointer"
              >
                <div>
                  {/* Image */}
                  <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                    <img
                      alt={proj.name}
                      src={proj.image}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleSaveProject(proj.id);
                      }}
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-slate-700 flex items-center justify-center text-xs transition shadow-sm cursor-pointer active:scale-90"
                      title={isSaved ? 'Remove from saved' : 'Save project'}
                    >
                      <Heart className={`w-4 h-4 ${isSaved ? 'fill-red-500 text-red-500' : 'text-slate-700'}`} />
                    </button>
                  </div>

                  {/* Body Content */}
                  <div className="p-4">
                    <h3 className="font-bold text-slate-900 text-base leading-snug group-hover:text-blue-600 transition">
                      {proj.name}
                    </h3>
                    <p className="text-xs font-medium text-slate-500">
                      {proj.builder}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5 truncate">
                      {proj.location}
                    </p>

                    <div className="mt-3 text-base font-bold text-slate-900">
                      {proj.priceRange}
                    </div>

                    <div className="mt-2 text-[11px] text-slate-500 flex items-center justify-between">
                      <span>{proj.configurations}</span>
                      <span>Possession: {proj.possession}</span>
                    </div>
                  </div>
                </div>

                {/* Footer RERA Approved Badge */}
                <div className="px-4 pb-4 pt-1">
                  <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    <span>RERA Approved</span>
                  </span>
                </div>

              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
