import React from 'react';
import { Calendar, Clock, ArrowRight } from 'lucide-react';
import { InsightArticle } from '../../data/insights';

interface LatestInsightsGridProps {
  articles: InsightArticle[];
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  onSelectArticle: (article: InsightArticle) => void;
}

export const LatestInsightsGrid: React.FC<LatestInsightsGridProps> = ({
  articles,
  selectedCategory,
  onSelectCategory,
  onSelectArticle,
}) => {
  const filterTabs = [
    'All',
    'Market Trends',
    'Buying Guide',
    'Investment',
    'Locations',
    'Legal & RERA',
    'Home Tips',
    'Expert Advice'
  ];

  // Fallback / default articles for display matching reference mockup if filtered list is small
  const defaultItems = [
    {
      id: 'l-1',
      slug: 'delhi-ncr-property-prices-see-steady-growth-in-2025',
      title: 'Delhi NCR Property Prices See Steady Growth in 2025',
      category: 'Market Trends',
      publishedAt: '10 Sep 2025',
      readingTime: '5 min read',
      image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 'l-2',
      slug: '5-easy-ways-to-increase-the-value-of-your-home',
      title: '5 Easy Ways to Increase the Value of Your Home',
      category: 'Home Tips',
      publishedAt: '08 Sep 2025',
      readingTime: '4 min read',
      image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 'l-3',
      slug: 'best-commercial-investment-opportunities-in-gurgaon',
      title: 'Best Commercial Investment Opportunities in Gurgaon',
      category: 'Commercial',
      publishedAt: '05 Sep 2025',
      readingTime: '6 min read',
      image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 'l-4',
      slug: 'why-land-investment-is-growing-in-popularity',
      title: 'Why Land Investment is Growing in Popularity',
      category: 'Land',
      publishedAt: '02 Sep 2025',
      readingTime: '5 min read',
      image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600&auto=format&fit=crop&q=80',
    },
  ];

  const displayList = articles.length >= 4 ? articles : [...articles, ...defaultItems].slice(0, 8);

  return (
    <div className="w-full space-y-4">
      
      {/* Header with Title and Category Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1 border-b border-slate-100">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight shrink-0">
          Latest Articles
        </h2>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
          {filterTabs.map((tab) => {
            const isSelected = 
              (selectedCategory.toLowerCase() === tab.toLowerCase()) ||
              (selectedCategory === 'All' && tab === 'All');

            return (
              <button
                key={tab}
                type="button"
                onClick={() => onSelectCategory(tab)}
                className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4-Column Card Grid (on larger screens / tablet responsive) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {displayList.map((article) => {
          const badgeBg = 
            article.category === 'Market Trends' ? 'bg-blue-50 text-blue-700' :
            article.category === 'Home Tips' ? 'bg-amber-50 text-amber-800' :
            article.category === 'Commercial' ? 'bg-indigo-50 text-indigo-700' :
            article.category === 'Land' ? 'bg-emerald-50 text-emerald-800' :
            'bg-slate-100 text-slate-700';

          return (
            <div
              key={article.id || article.slug}
              onClick={() => onSelectArticle(article as InsightArticle)}
              className="group bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 shadow-xs hover:shadow-md transition-all duration-200 overflow-hidden cursor-pointer flex flex-col justify-between"
            >
              <div>
                {/* 16:10 Image Container */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                  <img
                    src={article.image}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out"
                    loading="lazy"
                  />
                </div>

                {/* Details */}
                <div className="p-4 space-y-2">
                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${badgeBg}`}>
                    {article.category}
                  </span>

                  <h3 className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
                    {article.title}
                  </h3>
                </div>
              </div>

              {/* Card Footer: Date & Arrow Action */}
              <div className="px-4 pb-4 pt-1 flex items-center justify-between text-xs text-slate-400 font-medium border-t border-slate-50">
                <div className="flex items-center gap-2 text-[11px]">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    <span>{article.publishedAt || '10 Sep 2025'}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{article.readingTime || '5 min read'}</span>
                  </div>
                </div>

                <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 group-hover:bg-slate-900 group-hover:text-white flex items-center justify-center transition-colors">
                  <ArrowRight className="w-3 h-3" />
                </div>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};
