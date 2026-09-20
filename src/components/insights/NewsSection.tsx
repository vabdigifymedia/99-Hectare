import React, { useState } from 'react';
import { ArrowRight, Newspaper, Calendar } from 'lucide-react';
import { InsightArticle } from '../../data/insights';

interface NewsSectionProps {
  articles: InsightArticle[];
  onReadArticle: (article: InsightArticle) => void;
}

const NEWS_CATEGORIES = ['All News', 'Policy', 'Market', 'Residential', 'Commercial', 'Infrastructure', 'Investment'];

export const NewsSection: React.FC<NewsSectionProps> = ({
  articles,
  onReadArticle
}) => {
  const [activeTab, setActiveTab] = useState('All News');

  const filteredNews = articles.filter(item => {
    if (activeTab === 'All News') return true;
    return (
      item.tags.some(t => t.toLowerCase() === activeTab.toLowerCase()) ||
      item.category.toLowerCase().includes(activeTab.toLowerCase())
    );
  });

  return (
    <section className="py-16 sm:py-24 bg-white border-b border-slate-200" data-purpose="news-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 uppercase tracking-wider mb-2">
              <Newspaper className="w-3.5 h-3.5" />
              <span>REGULATORY & REAL-TIME WIRE</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              Real Estate News
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-1.5 max-w-xl">
              Statutory policy announcements, central bank mandates, infrastructure handovers, and corporate leasing developments.
            </p>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-3 mb-10 border-b border-slate-100">
          {NEWS_CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveTab(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === cat
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* News Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredNews.slice(0, 6).map((news) => (
            <article
              key={news.id}
              onClick={() => onReadArticle(news)}
              className="group flex flex-col bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:border-slate-300 transition-all duration-300 cursor-pointer"
            >
              <div className="relative h-48 overflow-hidden bg-slate-900">
                <img
                  src={news.image}
                  alt={news.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                <div className="absolute top-3 left-3">
                  <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-[#081225] text-amber-400 border border-amber-400/20 shadow">
                    {news.category}
                  </span>
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-2.5 font-medium">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{news.publishedAt}</span>
                    <span>•</span>
                    <span>{news.readingTime}</span>
                  </div>

                  <h3 className="font-serif text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug line-clamp-2 mb-2">
                    {news.title}
                  </h3>

                  <p className="text-slate-600 text-xs leading-relaxed line-clamp-3 mb-4">
                    {news.excerpt}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-blue-600 group-hover:text-blue-800">
                  <span className="inline-flex items-center gap-1">
                    <span>Read More</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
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
