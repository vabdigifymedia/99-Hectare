import React from 'react';
import { Calendar, Clock, ArrowRight } from 'lucide-react';
import { InsightArticle } from '../../data/insights';

interface FeaturedStoryProps {
  articles: InsightArticle[];
  onSelectArticle: (article: InsightArticle) => void;
  onViewAll?: () => void;
}

export const FeaturedStory: React.FC<FeaturedStoryProps> = ({
  articles,
  onSelectArticle,
  onViewAll,
}) => {
  // Main featured article
  const mainArticle = articles[0] || {
    id: 'f-1',
    slug: 'gurgaon-real-estate-market-what-to-expect-in-2025',
    title: 'Gurgaon Real Estate Market: What to Expect in 2025',
    category: 'Market Trends',
    excerpt: "Explore the latest trends, price movements and investment opportunities in Gurgaon's dynamic real estate market.",
    publishedAt: '12 Sep 2025',
    readingTime: '6 min read',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1000&auto=format&fit=crop&q=85'
  };

  // 3 Secondary featured items
  const secondaryArticles = [
    articles[1] || {
      id: 'f-2',
      slug: 'how-to-choose-the-right-property-in-2025',
      title: 'How to Choose the Right Property in 2025',
      category: 'Buying Guide',
      publishedAt: '10 Sep 2025',
      readingTime: '5 min read',
      image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600&auto=format&fit=crop&q=80'
    },
    articles[2] || {
      id: 'f-3',
      slug: 'is-real-estate-still-a-good-investment-in-india',
      title: 'Is Real Estate Still a Good Investment in India?',
      category: 'Investment',
      publishedAt: '08 Sep 2025',
      readingTime: '4 min read',
      image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&auto=format&fit=crop&q=80'
    },
    articles[3] || {
      id: 'f-4',
      slug: 'everything-you-need-to-know-about-buying-land',
      title: 'Everything You Need to Know About Buying Land',
      category: 'Land',
      publishedAt: '05 Sep 2025',
      readingTime: '6 min read',
      image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600&auto=format&fit=crop&q=80'
    },
  ];

  return (
    <div className="w-full space-y-4">
      
      {/* Header Row */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Featured Article
        </h2>
        <button
          type="button"
          onClick={onViewAll}
          className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors cursor-pointer"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Grid: Main Left Large Card (~60%) + 3 Right Compact Cards (~40%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Main Left Large Card */}
        <div
          onClick={() => onSelectArticle(mainArticle as InsightArticle)}
          className="lg:col-span-7 group bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 shadow-xs hover:shadow-md transition-all duration-200 overflow-hidden cursor-pointer flex flex-col"
        >
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
            <img
              src={mainArticle.image}
              alt={mainArticle.title}
              className="w-full h-full object-cover object-center group-hover:scale-102 transition-transform duration-500 ease-out"
              loading="lazy"
            />
            {/* Subtle Gradient for Contrast */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent md:hidden" />
          </div>

          <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-3">
            <div className="space-y-2.5">
              <span className="inline-block px-3 py-1 rounded-full bg-slate-900 text-white text-[11px] font-semibold tracking-wide">
                {mainArticle.category}
              </span>

              <h3 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                {mainArticle.title}
              </h3>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2">
                {mainArticle.excerpt}
              </p>
            </div>

            <div className="pt-2 flex items-center gap-4 text-xs text-slate-400 font-medium">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>{mainArticle.publishedAt || '12 Sep 2025'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>{mainArticle.readingTime || '6 min read'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right 3 Compact Cards */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-3.5">
          {secondaryArticles.map((article) => {
            const badgeBg = 
              article.category === 'Buying Guide' ? 'bg-amber-100 text-amber-900' :
              article.category === 'Investment' ? 'bg-blue-100 text-blue-900' :
              article.category === 'Land' ? 'bg-emerald-100 text-emerald-900' :
              'bg-slate-100 text-slate-800';

            return (
              <div
                key={article.id || article.slug}
                onClick={() => onSelectArticle(article as InsightArticle)}
                className="group bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 shadow-xs hover:shadow-md transition-all duration-200 p-3 sm:p-4 flex gap-4 items-center cursor-pointer flex-1"
              >
                {/* Thumbnail */}
                <div className="w-28 sm:w-32 aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 shrink-0">
                  <img
                    src={article.image}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out"
                    loading="lazy"
                  />
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0 space-y-1.5">
                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${badgeBg}`}>
                    {article.category}
                  </span>

                  <h4 className="font-bold text-slate-900 text-xs sm:text-sm group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
                    {article.title}
                  </h4>

                  <div className="flex items-center gap-3 text-[11px] text-slate-400 font-medium pt-0.5">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>{article.publishedAt || '10 Sep 2025'}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{article.readingTime || '5 min read'}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>

    </div>
  );
};
