import React from 'react';
import { 
  ArrowLeft, 
  Share2, 
  Bookmark, 
  Calendar, 
  Clock, 
  MapPin, 
  ArrowRight, 
  Sparkles,
  Building,
  CheckCircle,
  ExternalLink
} from 'lucide-react';
import { InsightArticle, getFeaturedInsights, getInsightsByCategory } from '../../data/insights';
import { NewsletterCta } from './NewsletterCta';

interface ArticleDetailPageProps {
  article: InsightArticle;
  onBackToInsights: () => void;
  onSelectRelatedArticle: (article: InsightArticle) => void;
  onNavigateMarketplace?: (route: string, params?: Record<string, string>) => void;
}

export const ArticleDetailPage: React.FC<ArticleDetailPageProps> = ({
  article,
  onBackToInsights,
  onSelectRelatedArticle,
  onNavigateMarketplace
}) => {
  // Find related articles in the same category or featured
  const relatedArticles = getInsightsByCategory(article.category)
    .filter(a => a.id !== article.id)
    .slice(0, 3);

  const fallbackRelated = relatedArticles.length > 0 
    ? relatedArticles 
    : getFeaturedInsights().filter(a => a.id !== article.id).slice(0, 3);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: article.title,
        text: article.excerpt,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Article link copied to clipboard!');
    }
  };

  return (
    <div className="min-h-screen bg-white" data-purpose="article-detail-page">
      
      {/* Editorial Header Progress & Breadcrumb */}
      <div className="bg-slate-50 border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <button
            onClick={onBackToInsights}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700 hover:text-slate-950 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Insights</span>
          </button>

          {/* Breadcrumb text */}
          <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
            <span>Home</span>
            <span>/</span>
            <span className="cursor-pointer hover:text-slate-800" onClick={onBackToInsights}>Insights</span>
            <span>/</span>
            <span className="text-slate-800 font-medium">{article.category}</span>
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900 shadow-xs cursor-pointer"
              title="Share Article"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Article Container */}
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        
        {/* Category Pill & Location */}
        <div className="flex items-center gap-2.5 mb-5">
          <span className="px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#081225] text-amber-400 border border-amber-400/30">
            {article.category}
          </span>
          {article.location && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
              <MapPin className="w-3 h-3 text-slate-400" />
              {article.location}
            </span>
          )}
        </div>

        {/* Headline */}
        <h1 className="font-serif text-3xl sm:text-5xl lg:text-5xl font-bold text-slate-950 leading-[1.18] tracking-tight mb-5">
          {article.title}
        </h1>

        {/* Subtitle / Excerpt */}
        {article.subtitle && (
          <p className="text-slate-600 text-lg sm:text-xl font-normal leading-relaxed mb-8">
            {article.subtitle}
          </p>
        )}

        {/* Author Metadata Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-5 border-y border-slate-200 mb-10">
          <div className="flex items-center gap-3.5">
            <img
              src={article.author.avatar}
              alt={article.author.name}
              className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
            />
            <div>
              <div className="text-sm font-bold text-slate-900">{article.author.name}</div>
              <div className="text-xs text-slate-500">{article.author.role}</div>
            </div>
          </div>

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
        </div>

        {/* Hero Image */}
        <div className="relative rounded-3xl overflow-hidden mb-12 shadow-md bg-slate-900">
          <img
            src={article.image}
            alt={article.title}
            className="w-full max-h-[500px] object-cover"
          />
          <div className="p-3 bg-slate-900 text-slate-400 text-xs italic text-center">
            Source: 99 HECTARES Real Estate Intelligence Archive • Editorial Photography
          </div>
        </div>

        {/* Article Body Content (Typography and layout matching luxury editorial standards) */}
        <div className="prose prose-slate max-w-none space-y-6 text-slate-700 leading-[1.75] text-base sm:text-lg">
          {article.content.split('\n\n').map((block, idx) => {
            const trimmed = block.trim();
            if (!trimmed) return null;

            // Heading 3
            if (trimmed.startsWith('### ')) {
              return (
                <h3 key={idx} className="font-serif text-2xl sm:text-3xl font-bold text-slate-950 mt-10 mb-4 pt-4 border-t border-slate-100">
                  {trimmed.replace('### ', '')}
                </h3>
              );
            }

            // Heading 4
            if (trimmed.startsWith('#### ')) {
              return (
                <h4 key={idx} className="font-serif text-xl sm:text-2xl font-bold text-slate-900 mt-6 mb-3">
                  {trimmed.replace('#### ', '')}
                </h4>
              );
            }

            // Blockquote
            if (trimmed.startsWith('> ')) {
              return (
                <div key={idx} className="p-6 my-8 rounded-2xl bg-amber-50/70 border-l-4 border-amber-500 text-slate-900 font-serif italic text-lg sm:text-xl leading-relaxed shadow-xs">
                  {trimmed.replace(/^>\s*"?|"?$/g, '')}
                </div>
              );
            }

            // Bullet points
            if (trimmed.includes('\n- ') || trimmed.startsWith('- ')) {
              const lines = trimmed.split('\n').filter(l => l.trim().startsWith('- '));
              return (
                <ul key={idx} className="space-y-3 my-6 pl-2">
                  {lines.map((line, lIdx) => {
                    const cleanLine = line.replace(/^- \s*/, '');
                    return (
                      <li key={lIdx} className="flex items-start gap-2.5 text-base text-slate-700">
                        <CheckCircle className="w-5 h-5 text-amber-500 shrink-0 mt-1" />
                        <span>
                          {cleanLine.split('**').map((part, pIdx) => 
                            pIdx % 2 === 1 ? <strong key={pIdx} className="font-bold text-slate-900">{part}</strong> : part
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              );
            }

            // Numbered list
            if (/^\d+\.\s/.test(trimmed)) {
              const lines = trimmed.split('\n').filter(l => /^\d+\.\s/.test(l.trim()));
              return (
                <ol key={idx} className="space-y-3 my-6 pl-2">
                  {lines.map((line, lIdx) => (
                    <li key={lIdx} className="flex items-start gap-3 text-base text-slate-700">
                      <span className="w-6 h-6 rounded-full bg-slate-900 text-white font-mono text-xs flex items-center justify-center shrink-0 mt-0.5 font-bold">
                        {lIdx + 1}
                      </span>
                      <span>
                        {line.replace(/^\d+\.\s*/, '').split('**').map((part, pIdx) => 
                          pIdx % 2 === 1 ? <strong key={pIdx} className="font-bold text-slate-900">{part}</strong> : part
                        )}
                      </span>
                    </li>
                  ))}
                </ol>
              );
            }

            // Standard Paragraph
            return (
              <p key={idx} className="text-slate-700 leading-relaxed font-normal">
                {trimmed}
              </p>
            );
          })}
        </div>

        {/* Tags */}
        <div className="flex flex-wrap items-center gap-2 pt-10 mt-12 border-t border-slate-200">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 mr-2">Topic Tags:</span>
          {article.tags.map((tag) => (
            <span
              key={tag}
              className="px-3 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Connected Marketplace Discovery CTA */}
        {article.relatedPropertyQuery && onNavigateMarketplace && (
          <div className="mt-12 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#081225] to-[#122244] text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block mb-1">
                CONNECTED PROPERTY MARKETPLACE
              </span>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-white">
                Interested in {article.location || 'this asset class'}?
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Explore real, verified listings matching the investment thesis discussed in this briefing.
              </p>
            </div>

            <button
              onClick={() => onNavigateMarketplace(
                `/${article.relatedPropertyQuery!.route}`,
                article.relatedPropertyQuery!.location 
                  ? { location: article.relatedPropertyQuery!.location } 
                  : {}
              )}
              className="px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm tracking-wide transition-all shrink-0 cursor-pointer shadow-lg inline-flex items-center gap-2 self-stretch sm:self-auto justify-center"
            >
              <span>{article.relatedPropertyQuery.label}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

      </article>

      {/* Related Insights Grid */}
      {fallbackRelated.length > 0 && (
        <section className="py-16 bg-slate-50 border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 mb-8">
              Related Insights
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {fallbackRelated.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onSelectRelatedArticle(item)}
                  className="group flex flex-col bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer"
                >
                  <div className="relative h-44 overflow-hidden bg-slate-900">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-[#081225] text-amber-400 shadow">
                        {item.category}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-serif text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 mb-2">
                        {item.title}
                      </h4>
                      <p className="text-slate-600 text-xs line-clamp-2 mb-3">
                        {item.excerpt}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-blue-600">
                      <span>Read Article</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter CTA at the bottom */}
      <NewsletterCta />

    </div>
  );
};
