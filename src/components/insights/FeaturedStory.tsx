import React from 'react';
import { ArrowRight, Clock, Calendar, Sparkles, TrendingUp } from 'lucide-react';
import { InsightArticle } from '../../data/insights';

interface FeaturedStoryProps {
  article: InsightArticle;
  onReadArticle: (article: InsightArticle) => void;
}

export const FeaturedStory: React.FC<FeaturedStoryProps> = ({
  article,
  onReadArticle
}) => {
  return (
    <section className="py-12 sm:py-16 bg-[#f8fafc] border-b border-slate-200" data-purpose="featured-story">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">Editor's Spotlight</h2>
          </div>
          <span className="text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full">
            Featured Intelligence
          </span>
        </div>

        <div 
          onClick={() => onReadArticle(article)}
          className="group relative bg-white rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer grid grid-cols-1 lg:grid-cols-12"
        >
          {/* Left Column: Large Image with Hover Zoom */}
          <div className="lg:col-span-7 relative min-h-[320px] sm:min-h-[420px] lg:min-h-[480px] overflow-hidden bg-slate-900">
            <img
              src={article.image}
              alt={article.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-black/10" />

            {/* Badges on image */}
            <div className="absolute top-5 left-5 flex items-center gap-2">
              <span className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#0b132b] text-amber-400 border border-amber-400/40 shadow-lg flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{article.category}</span>
              </span>
              {article.location && (
                <span className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/90 backdrop-blur-md text-slate-800 shadow-md">
                  {article.location}
                </span>
              )}
            </div>

            <div className="absolute bottom-5 left-5 right-5 text-white lg:hidden">
              <span className="text-xs text-slate-300 flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-amber-400" />
                {article.publishedAt}
                <span>•</span>
                <Clock className="w-3.5 h-3.5 text-blue-400" />
                {article.readingTime}
              </span>
            </div>
          </div>

          {/* Right Column: Editorial Text, Metadata, and Call to Action */}
          <div className="lg:col-span-5 p-6 sm:p-10 lg:p-12 flex flex-col justify-between bg-white">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-amber-600 uppercase tracking-widest mb-3">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>{article.category.toUpperCase()}</span>
              </div>

              <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 group-hover:text-blue-700 transition-colors leading-[1.25] mb-4">
                {article.title}
              </h3>

              <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-6 font-normal">
                {article.excerpt}
              </p>

              {/* Author pill */}
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100 mb-6">
                <img
                  src={article.author.avatar}
                  alt={article.author.name}
                  className="w-11 h-11 rounded-full object-cover border-2 border-white shadow-sm"
                />
                <div>
                  <div className="text-xs font-bold text-slate-900">{article.author.name}</div>
                  <div className="text-[11px] text-slate-500 line-clamp-1">{article.author.role}</div>
                </div>
              </div>
            </div>

            {/* Bottom Row */}
            <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {article.publishedAt}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  {article.readingTime}
                </span>
              </div>

              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 group-hover:text-blue-800 group-hover:translate-x-1 transition-all">
                <span>Read Article</span>
                <ArrowRight className="w-4 h-4" />
              </span>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
