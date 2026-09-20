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
import { CategoryNavigation } from './CategoryNavigation';
import { FeaturedStory } from './FeaturedStory';
import { LatestInsightsGrid } from './LatestInsightsGrid';
import { MarketTrendsSection } from './MarketTrendsSection';
import { LocalityGuidesSection, LocalityCardData } from './LocalityGuidesSection';
import { BuyingGuideSection, GuideItem } from './BuyingGuideSection';
import { RentingGuideSection, RentingGuideItem } from './RentingGuideSection';
import { InvestmentSection, InvestmentCardItem } from './InvestmentSection';
import { PriceTrendsInteractive } from './PriceTrendsInteractive';
import { NewsSection } from './NewsSection';
import { NewsletterCta } from './NewsletterCta';
import { ArticleDetailPage } from './ArticleDetailPage';
import { Search, RotateCcw } from 'lucide-react';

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

  const featuredArticle = useMemo(() => {
    const list = getFeaturedInsights();
    return list.length > 0 ? list[0] : getInsights()[0];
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

  const handleCategoryNavRoute = (categorySlug: string) => {
    if (!categorySlug) {
      onNavigateRoute('/insights');
    } else {
      onNavigateRoute(`/insights/${categorySlug}`);
    }
  };

  const handleLocalityClick = (loc: LocalityCardData) => {
    // Navigate to /buy?location=loc
    onNavigateRoute('/buy', { location: loc.queryParam });
  };

  const handleBuyingGuideClick = (guide: GuideItem) => {
    if (guide.slug) {
      const found = getInsightBySlug(guide.slug);
      if (found) {
        handleReadArticle(found);
        return;
      }
    }
    // Fallback: switch to Buying Guide category
    setSelectedCategory('Buying Guide');
    onNavigateRoute('/insights/buying-guide');
  };

  const handleRentingGuideClick = (guide: RentingGuideItem) => {
    if (guide.slug) {
      const found = getInsightBySlug(guide.slug);
      if (found) {
        handleReadArticle(found);
        return;
      }
    }
    setSelectedCategory('Renting Guide');
    onNavigateRoute('/insights/renting-guide');
  };

  const handleInvestmentCardClick = (card: InvestmentCardItem) => {
    if (card.slug) {
      const found = getInsightBySlug(card.slug);
      if (found) {
        handleReadArticle(found);
        return;
      }
    }
    setSelectedCategory('Investment Guide');
    onNavigateRoute('/insights/investment-guide');
  };

  // If viewing a specific article detail page
  if (activeArticle) {
    return (
      <ArticleDetailPage
        article={activeArticle}
        onBackToInsights={handleBackToInsights}
        onSelectRelatedArticle={handleReadArticle}
        onNavigateMarketplace={onNavigateRoute}
      />
    );
  }

  const isAllView = selectedCategory === 'All' && !searchQuery.trim();

  return (
    <div className="min-h-screen bg-white" data-purpose="insights-master-page">
      
      {/* 1. Hero Section */}
      <InsightsHero
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeCategory={selectedCategory}
        totalArticlesCount={filteredArticles.length}
      />

      {/* 2. Horizontal Category Navigation */}
      <CategoryNavigation
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        onNavigateCategoryRoute={handleCategoryNavRoute}
      />

      {/* IF A SEARCH OR SPECIFIC CATEGORY IS ACTIVE */}
      {!isAllView && (
        <div className="py-12 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-8 border-b border-slate-200 gap-4">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
                  {searchQuery ? `Search Results for "${searchQuery}"` : selectedCategory}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Showing {filteredArticles.length} articles matching your criteria
                </p>
              </div>

              {(searchQuery || selectedCategory !== 'All') && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                    onNavigateRoute('/insights');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer self-start sm:self-auto"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset All Filters</span>
                </button>
              )}
            </div>

            {/* If Category is Market Trends: include MarketTrendsSection */}
            {selectedCategory === 'Market Trends' && !searchQuery && (
              <div className="mb-12">
                <MarketTrendsSection onExploreCity={(c) => onNavigateRoute('/buy', { location: c.toLowerCase() })} />
              </div>
            )}

            {/* If Category is Price Trends: include PriceTrendsInteractive */}
            {selectedCategory === 'Price Trends' && !searchQuery && (
              <div className="mb-12">
                <PriceTrendsInteractive />
              </div>
            )}

            {/* If Category is Locality Guides: include LocalityGuidesSection */}
            {selectedCategory === 'Locality Guides' && !searchQuery && (
              <div className="mb-12">
                <LocalityGuidesSection onSelectLocality={handleLocalityClick} />
              </div>
            )}

            {/* If Category is Buying Guide: include BuyingGuideSection */}
            {selectedCategory === 'Buying Guide' && !searchQuery && (
              <div className="mb-12">
                <BuyingGuideSection onSelectGuide={handleBuyingGuideClick} />
              </div>
            )}

            {/* If Category is Renting Guide: include RentingGuideSection */}
            {selectedCategory === 'Renting Guide' && !searchQuery && (
              <div className="mb-12">
                <RentingGuideSection onSelectGuide={handleRentingGuideClick} />
              </div>
            )}

            {/* If Category is Investment Guide: include InvestmentSection */}
            {selectedCategory === 'Investment Guide' && !searchQuery && (
              <div className="mb-12">
                <InvestmentSection onSelectInvestmentCard={handleInvestmentCardClick} />
              </div>
            )}

            {/* Filtered Articles Grid */}
            {filteredArticles.length > 0 ? (
              <LatestInsightsGrid
                articles={filteredArticles}
                onReadArticle={handleReadArticle}
                title={searchQuery ? 'Matching Briefings' : `${selectedCategory} Articles`}
                subtitle="Curated real-estate intelligence and editorial reports."
              />
            ) : (
              <div className="text-center py-20 px-4 rounded-3xl bg-slate-50 border border-slate-200">
                <div className="w-16 h-16 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center mx-auto mb-4">
                  <Search className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-xl font-bold text-slate-900 mb-2">
                  No articles found
                </h3>
                <p className="text-slate-600 text-sm max-w-md mx-auto mb-6">
                  We couldn't find any intelligence reports matching "{searchQuery}". Try broader keywords or browse all categories.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                    onNavigateRoute('/insights');
                  }}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition cursor-pointer"
                >
                  View All Insights
                </button>
              </div>
            )}

          </div>
        </div>
      )}

      {/* FULL EDITORIAL MAGAZINE VIEW (When on /insights with All) */}
      {isAllView && (
        <>
          {/* 3. Featured Story */}
          <FeaturedStory
            article={featuredArticle}
            onReadArticle={handleReadArticle}
          />

          {/* 4. Latest Insights (3-column grid) */}
          <LatestInsightsGrid
            articles={filteredArticles.slice(1, 4)}
            onReadArticle={handleReadArticle}
            onViewAll={() => {
              setSelectedCategory('Articles');
              onNavigateRoute('/insights/articles');
            }}
          />

          {/* 5. Market Trends (Dark navy section with compact data cards and line chart) */}
          <MarketTrendsSection
            onExploreCity={(city) => onNavigateRoute('/buy', { location: city.toLowerCase() })}
          />

          {/* 6. Locality Guides (8 cards: Gurgaon, Noida, Delhi, Mumbai, Bangalore, Pune, Hyderabad, Jaipur) */}
          <LocalityGuidesSection
            onSelectLocality={handleLocalityClick}
          />

          {/* 7. Buying Guide (Buying Your Next Home: 5 cards) */}
          <BuyingGuideSection
            onSelectGuide={handleBuyingGuideClick}
          />

          {/* 8. Renting Guide (Rent Smarter: 4 cards) */}
          <RentingGuideSection
            onSelectGuide={handleRentingGuideClick}
          />

          {/* 9. Investment Section (Dark section: Residential, Commercial, Land, Rental Yield, Capital Appreciation) */}
          <InvestmentSection
            onSelectInvestmentCard={handleInvestmentCardClick}
          />

          {/* 10. Price Trends (Interactive Filters: City, Property Type, Time Period with Chart) */}
          <PriceTrendsInteractive />

          {/* 11. News Section (Real Estate News with tabs) */}
          <NewsSection
            articles={getInsightsByCategory('News')}
            onReadArticle={handleReadArticle}
          />

          {/* 12. Newsletter CTA */}
          <NewsletterCta />
        </>
      )}

    </div>
  );
};
