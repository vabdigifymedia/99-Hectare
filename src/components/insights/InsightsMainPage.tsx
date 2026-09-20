import React, { useState, useEffect, useMemo } from 'react';
import { 
  InsightArticle, 
  getInsights, 
  getFeaturedInsights, 
  getInsightsByCategory, 
  getInsightBySlug, 
  searchInsights,
  SLUG_FROM_CATEGORY,
  CATEGORY_SLUG_MAP
} from '../../data/insights';
import { InsightsHero } from './InsightsHero';
import { InsightsCategoryNav } from './InsightsCategoryNav';
import { FeaturedStory } from './FeaturedStory';
import { LatestInsightsGrid } from './LatestInsightsGrid';
import { InsightsSidebar } from './InsightsSidebar';
import { ArticleDetailPage } from './ArticleDetailPage';
import { MarketTrendsSection } from './MarketTrendsSection';
import { LocalityGuidesSection, LocalityCardData } from './LocalityGuidesSection';
import { BuyingGuideSection, GuideItem } from './BuyingGuideSection';
import { RentingGuideSection, RentingGuideItem } from './RentingGuideSection';
import { InvestmentSection, InvestmentCardItem } from './InvestmentSection';
import { PriceTrendsInteractive } from './PriceTrendsInteractive';
import { NewsSection } from './NewsSection';
import { X, Check, PhoneCall, Sparkles } from 'lucide-react';

interface InsightsMainPageProps {
  initialCategory?: string | null;
  articleSlug?: string | null;
  onNavigateRoute: (path: string, params?: Record<string, string>) => void;
}

export const InsightsMainPage: React.FC<InsightsMainPageProps> = ({
  initialCategory,
  articleSlug,
  onNavigateRoute,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>(() => {
    return initialCategory || 'All';
  });

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeArticle, setActiveArticle] = useState<InsightArticle | null>(() => {
    if (articleSlug) {
      return getInsightBySlug(articleSlug) || null;
    }
    return null;
  });

  const [isExpertModalOpen, setIsExpertModalOpen] = useState(false);
  const [expertFormSubmitted, setExpertFormSubmitted] = useState(false);
  const [expertPhone, setExpertPhone] = useState('');

  // Keep state in sync with URL prop changes
  useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
    } else {
      setSelectedCategory('All');
    }
  }, [initialCategory]);

  useEffect(() => {
    if (articleSlug) {
      const found = getInsightBySlug(articleSlug);
      setActiveArticle(found || null);
    } else {
      setActiveArticle(null);
    }
  }, [articleSlug]);

  // Compute filtered articles based on category and search query
  const filteredArticles = useMemo(() => {
    return searchInsights(searchQuery, selectedCategory);
  }, [searchQuery, selectedCategory]);

  const featuredArticlesList = useMemo(() => {
    const list = getFeaturedInsights();
    return list.length > 0 ? list : getInsights();
  }, []);

  const handleReadArticle = (article: InsightArticle) => {
    setActiveArticle(article);
    onNavigateRoute(`/insights/articles/${article.slug}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToInsights = () => {
    setActiveArticle(null);
    if (selectedCategory && selectedCategory !== 'All') {
      const slug = SLUG_FROM_CATEGORY[selectedCategory] || selectedCategory.toLowerCase();
      onNavigateRoute(`/insights/${slug}`);
    } else {
      onNavigateRoute('/insights');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCategoryNavSelect = (categoryName: string) => {
    setSelectedCategory(categoryName);
    if (categoryName === 'All') {
      onNavigateRoute('/insights');
    } else {
      const slug = SLUG_FROM_CATEGORY[categoryName] || categoryName.toLowerCase().replace(/\s+/g, '-');
      onNavigateRoute(`/insights/${slug}`);
    }
  };

  const handleExpertFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expertPhone) return;
    setExpertFormSubmitted(true);
    setTimeout(() => {
      setIsExpertModalOpen(false);
      setExpertFormSubmitted(false);
      setExpertPhone('');
    }, 2500);
  };

  // If viewing a specific article detail page
  if (activeArticle) {
    return (
      <ArticleDetailPage
        article={activeArticle}
        onBackToInsights={handleBackToInsights}
        onSelectRelatedArticle={handleReadArticle}
        onNavigateMarketplace={(route, params) => onNavigateRoute(route, params)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col font-sans text-slate-800">
      
      {/* 1. Panoramic Hero Section */}
      <InsightsHero />

      {/* 2. Main Page Body Container */}
      <div className="max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-8 flex-1">
        
        {/* Category Navigation & Search Bar */}
        <InsightsCategoryNav
          activeCategory={selectedCategory}
          onSelectCategory={handleCategoryNavSelect}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        {/* Featured Article Section (Displayed on 'All' or when not filtered by specific detailed category) */}
        {!searchQuery && (selectedCategory === 'All' || selectedCategory === 'Market Trends') && (
          <FeaturedStory
            articles={featuredArticlesList}
            onSelectArticle={handleReadArticle}
            onViewAll={() => handleCategoryNavSelect('Market Trends')}
          />
        )}

        {/* Category-Specific Specialized Interactive Modules (if user navigated to specific route) */}
        {selectedCategory === 'Price Trends' && (
          <PriceTrendsInteractive onNavigateMarketplace={(route, params) => onNavigateRoute(route, params)} />
        )}

        {selectedCategory === 'Locality Guides' && (
          <LocalityGuidesSection onSelectLocality={(loc) => onNavigateRoute('/buy', { location: loc.queryParam })} />
        )}

        {selectedCategory === 'Buying Guide' && (
          <BuyingGuideSection onSelectGuide={(guide) => {
            if (guide.slug) {
              const found = getInsightBySlug(guide.slug);
              if (found) handleReadArticle(found);
            }
          }} />
        )}

        {selectedCategory === 'Renting Guide' && (
          <RentingGuideSection onSelectGuide={(guide) => {
            if (guide.slug) {
              const found = getInsightBySlug(guide.slug);
              if (found) handleReadArticle(found);
            }
          }} />
        )}

        {selectedCategory === 'Investment Guide' && (
          <InvestmentSection onSelectCard={(card) => {
            if (card.slug) {
              const found = getInsightBySlug(card.slug);
              if (found) handleReadArticle(found);
            }
          }} />
        )}

        {selectedCategory === 'News' && (
          <NewsSection onSelectArticle={handleReadArticle} />
        )}

        {/* 2-Column Section: Latest Articles (~72%) + Right Sidebar (~28%) */}
        <div className="flex flex-col lg:flex-row gap-8 items-start pt-2">
          
          {/* Left Column: Latest Articles Grid */}
          <div className="flex-1 w-full min-w-0">
            <LatestInsightsGrid
              articles={filteredArticles}
              selectedCategory={selectedCategory}
              onSelectCategory={handleCategoryNavSelect}
              onSelectArticle={handleReadArticle}
            />
          </div>

          {/* Right Column: Sidebar with Newsletter, Popular Posts, and Expert Advice CTA */}
          <div className="w-full lg:w-80 shrink-0 sticky top-24">
            <InsightsSidebar
              onSelectArticle={(post) => {
                const found = getInsightBySlug(post.slug);
                if (found) handleReadArticle(found);
                else handleReadArticle(featuredArticlesList[0]);
              }}
              onOpenExpertModal={() => setIsExpertModalOpen(true)}
            />
          </div>

        </div>

      </div>

      {/* Expert Advice Consultation Modal */}
      {isExpertModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div 
            className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 animate-in fade-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-amber-500" />
                <h3 className="font-bold text-slate-900 text-sm">Real Estate Expert Consultation</h3>
              </div>
              <button 
                type="button" 
                onClick={() => setIsExpertModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-md"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {expertFormSubmitted ? (
              <div className="py-8 text-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                  <Check className="w-6 h-6 stroke-[3]" />
                </div>
                <h4 className="font-bold text-slate-900 text-base">Request Registered!</h4>
                <p className="text-xs text-slate-500">Our senior property consultant will call you within 15 minutes.</p>
              </div>
            ) : (
              <form onSubmit={handleExpertFormSubmit} className="space-y-4 pt-3">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Connect with a dedicated real estate research advisor for unbiased guidance on pricing, legal verification, and high-yield locations.
                </p>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 uppercase block mb-1">
                    Your Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={expertPhone}
                    onChange={(e) => setExpertPhone(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer shadow-xs"
                >
                  Request Callback
                </button>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
