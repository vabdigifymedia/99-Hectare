import React from 'react';
import { ArrowRight, Clock, Calendar, Bookmark } from 'lucide-react';
import { InsightArticle } from '../../data/insights';

interface LatestInsightsGridProps {
  articles: InsightArticle[];
  onReadArticle: (article: InsightArticle) => void;
  onViewAll?: () => void;
  title?: string;
  subtitle?: string;
}

export const LatestInsightsGrid: React.FC<LatestInsightsGridProps> = ({
  articles,
  onReadArticle,
  onViewAll,
  title = 'Latest Insights',
  subtitle = 'Fresh research analysis, micro-market briefings, and statutory property updates.'
}) => {
  return (
    <section className="py-14 sm:py-20 bg-white border-b border-slate-200" data-purpose="latest-insights-grid">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 pb-4 border-b border-slate-100 gap-4">
          <div>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              {title}
            </h2>
            <p className="text-slate-500 text-sm sm:text-base mt-2 max-w-xl">
              {subtitle}
            </p>
          </div>

          {onViewAll && (
            <button
              onClick={onViewAll}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-800 transition-colors group cursor-pointer self-start sm:self-auto"
            >
              <span>View All</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          )}
        </div>

        {/* 3-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {articles.map((item) => (
            <article
              key={item.id}
              onClick={() => onReadArticle(item)}
              className="group flex flex-col bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-xl hover:border-slate-300 transition-all duration-300 cursor-pointer"
            >
              {/* Image Container with Hover Zoom */}
              <div className="relative h-52 overflow-hidden bg-slate-900">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />

                {/* Category Pill */}
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 rounded-lg text-xs font-bold bg-[#0b132b]/90 text-amber-400 border border-amber-400/30 backdrop-blur-sm shadow-md">
                    {item.category}
                  </span>
                </div>

                {item.location && (
                  <div className="absolute top-4 right-4">
                    <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/90 text-slate-800 backdrop-blur-sm shadow-sm">
                      {item.location}
                    </span>
                  </div>
                )}
              </div>

              {/* Content Body */}
              <div className="flex-1 p-6 flex flex-col justify-between">
                <div>
                  <h3 className="font-serif text-lg sm:text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug line-clamp-2 mb-2.5">
                    {item.title}
                  </h3>

                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed line-clamp-3 mb-6 font-normal">
                    {item.excerpt}
                  </p>
                </div>

                {/* Card Footer */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-slate-500 font-medium">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {item.publishedAt}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {item.readingTime}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 font-bold text-blue-600 group-hover:text-blue-800 group-hover:translate-x-1 transition-all">
                    <span>Read</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>

              </div>
            </article>
          ))}
        </div>

      </div>
    </section>
  );
};
