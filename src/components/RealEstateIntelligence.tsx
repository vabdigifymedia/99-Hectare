import React from 'react';
import { Map, BookOpen, Home, ChevronRight, ArrowRight } from 'lucide-react';

interface RealEstateIntelligenceProps {
  onOpenGuide: (guideId: string) => void;
  onNavigateRoute?: (path: string) => void;
}

export const RealEstateIntelligence: React.FC<RealEstateIntelligenceProps> = ({ onOpenGuide, onNavigateRoute }) => {
  const guides = [
    {
      id: 'guide-1',
      title: 'Locality Guides',
      desc: 'Explore neighbourhoods & amenities',
      icon: <Map className="w-5 h-5 text-blue-600" />,
      path: '/insights/locality-guides'
    },
    {
      id: 'guide-2',
      title: 'Buying Guide',
      desc: 'Make informed investment decisions',
      icon: <BookOpen className="w-5 h-5 text-blue-600" />,
      path: '/insights/buying-guide'
    },
    {
      id: 'guide-3',
      title: 'Property Investment',
      desc: 'Step-by-step home buying guide',
      icon: <Home className="w-5 h-5 text-blue-600" />,
      path: '/insights/investment-guide'
    },
  ];

  return (
    <section className="py-14 bg-[#f8fafc]" data-purpose="real-estate-intelligence">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-2 gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
              Real Estate Intelligence
            </p>
            <div className="flex items-center space-x-3">
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
                Insights for Smarter Decisions
              </h2>
              <span className="w-10 h-[2px] bg-amber-400 hidden sm:inline-block"></span>
            </div>
          </div>
          <button 
            onClick={() => onNavigateRoute ? onNavigateRoute('/insights') : onOpenGuide('guide-1')}
            className="inline-flex items-center text-xs font-semibold text-blue-600 hover:text-blue-700 group transition cursor-pointer"
          >
            <span>View All Insights</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1.5 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        {/* 3 Resource / Guide Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {guides.map((item) => (
            <div
              key={item.id}
              onClick={() => {
                if (onNavigateRoute && item.path) {
                  onNavigateRoute(item.path);
                } else {
                  onOpenGuide(item.id);
                }
              }}
              className="p-5 bg-white rounded-xl border border-slate-200/80 shadow-sm hover:shadow-md transition flex items-center space-x-4 group cursor-pointer"
            >
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-lg flex-shrink-0 group-hover:bg-blue-600 group-hover:text-white transition">
                {item.icon}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition truncate">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 truncate">
                  {item.desc}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition flex-shrink-0 group-hover:translate-x-1" />
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
