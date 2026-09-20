import React, { useState } from 'react';
import { Mail, ArrowRight, Check, Sparkles } from 'lucide-react';
import { InsightArticle } from '../../data/insights';

interface InsightsSidebarProps {
  onSelectArticle?: (article: any) => void;
  onOpenExpertModal?: () => void;
}

export const InsightsSidebar: React.FC<InsightsSidebarProps> = ({
  onSelectArticle,
  onOpenExpertModal,
}) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubscribed(true);
    setTimeout(() => {
      setSubscribed(false);
      setEmail('');
    }, 3000);
  };

  const popularPosts = [
    {
      id: 'p-1',
      rank: 1,
      slug: 'top-10-localities-in-gurgaon-for-investment-in-2025',
      title: 'Top 10 Localities in Gurgaon for Investment in 2025',
      views: '12K views',
      readTime: '4 min read',
      image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=300&auto=format&fit=crop&q=80',
    },
    {
      id: 'p-2',
      rank: 2,
      slug: 'how-rera-changes-the-home-buying-process',
      title: 'RERA Explained: What Buyers Need to Know',
      views: '9.8K views',
      readTime: '5 min read',
      image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=300&auto=format&fit=crop&q=80',
    },
    {
      id: 'p-3',
      rank: 3,
      slug: 'home-loan-guide-for-first-time-buyers',
      title: 'Home Loan Guide for First-Time Buyers',
      views: '7.4K views',
      readTime: '6 min read',
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=300&auto=format&fit=crop&q=80',
    },
    {
      id: 'p-4',
      rank: 4,
      slug: 'commercial-property-vs-residential-which-is-better',
      title: 'Commercial Property vs Residential: Which is Better?',
      views: '6.2K views',
      readTime: '5 min read',
      image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=300&auto=format&fit=crop&q=80',
    },
  ];

  return (
    <div className="w-full space-y-5">
      
      {/* 1. Newsletter Subscription Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 space-y-3.5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Mail className="w-4 h-4" />
          </div>
          <h3 className="font-bold text-slate-900 text-sm leading-tight">
            Subscribe to Our Newsletter
          </h3>
        </div>

        <p className="text-xs text-slate-500 leading-relaxed">
          Get the latest property updates, market trends and expert insights directly in your inbox.
        </p>

        {subscribed ? (
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>Thank you for subscribing!</span>
          </div>
        ) : (
          <form onSubmit={handleSubscribe} className="space-y-2 pt-1">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 text-xs rounded-xl p-2.5 focus:outline-none focus:border-slate-400"
            />
            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
            >
              <span>Subscribe</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        )}
      </div>

      {/* 2. Popular Posts Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <h3 className="font-bold text-slate-900 text-sm">Popular Posts</h3>
          <span className="text-xs font-semibold text-blue-600 hover:text-blue-800 cursor-pointer">
            View All →
          </span>
        </div>

        <div className="space-y-3.5">
          {popularPosts.map((post) => (
            <div
              key={post.id}
              onClick={() => onSelectArticle && onSelectArticle(post)}
              className="group flex items-center gap-3 cursor-pointer"
            >
              {/* Rank Number Circle */}
              <div className="w-5 h-5 rounded-full bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                {post.rank}
              </div>

              {/* Thumbnail */}
              <div className="w-14 h-11 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>

              {/* Text & Meta */}
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1 leading-snug">
                  {post.title}
                </h4>
                <div className="text-[10px] text-slate-400 font-medium mt-0.5">
                  {post.views} • {post.readTime}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. STAY AHEAD / Expert Advice CTA Card */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#0c182b] via-[#102038] to-[#1a2f50] p-6 text-white shadow-md border border-slate-800">
        
        {/* Modern Tower Background on Right */}
        <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-30 pointer-events-none overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&auto=format&fit=crop&q=80"
            alt="Tower"
            className="w-full h-full object-cover object-left"
          />
        </div>

        <div className="relative z-10 space-y-2 max-w-[230px]">
          <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase block">
            STAY AHEAD
          </span>

          <h4 className="font-serif text-base sm:text-lg font-bold leading-snug tracking-tight text-white">
            Get Expert Advice for Your Property Journey
          </h4>

          <p className="text-[11px] text-slate-300 leading-relaxed font-normal">
            Talk to our real estate experts and get personalised guidance.
          </p>

          <div className="pt-2">
            <button
              type="button"
              onClick={onOpenExpertModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#f5c36a] hover:bg-[#eab308] text-slate-950 text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-xs"
            >
              <span>Contact Expert</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
