import React, { useState } from 'react';
import { Mail, CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';

export const NewsletterCta: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@') || !email.includes('.')) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setIsSubscribed(true);
  };

  return (
    <section className="relative py-16 sm:py-20 bg-[#081225] text-white overflow-hidden border-t border-slate-800" data-purpose="newsletter-cta">
      {/* Subtle Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-400 text-xs font-semibold tracking-wider uppercase mb-5">
          <Mail className="w-3.5 h-3.5" />
          <span>99 HECTARES BRIEFING</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white mb-4">
          Stay Ahead of the Property Market
        </h2>

        <p className="text-slate-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed mb-8 font-light">
          Get the latest real estate insights, market trends, and property guides delivered to your inbox every Thursday morning.
        </p>

        {isSubscribed ? (
          <div className="inline-flex items-center gap-3 px-6 py-4 rounded-2xl bg-emerald-950/80 border border-emerald-600/40 text-emerald-300 shadow-xl">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span className="font-semibold text-sm sm:text-base">You're subscribed.</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="max-w-md mx-auto">
            <div className="flex flex-col sm:flex-row items-center gap-2 p-1.5 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-md focus-within:border-amber-400 transition-all shadow-2xl">
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter your work or personal email"
                className="w-full px-4 py-3 bg-transparent text-white placeholder-slate-400 text-sm focus:outline-none"
              />
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm tracking-wide transition-all shrink-0 cursor-pointer shadow-md inline-flex items-center justify-center gap-1.5"
              >
                <span>Subscribe</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            {error && (
              <p className="text-red-400 text-xs mt-2 text-left">{error}</p>
            )}
            <div className="flex items-center justify-center gap-1.5 mt-3 text-xs text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
              <span>No spam. Unsubscribe anytime with one click.</span>
            </div>
          </form>
        )}

      </div>
    </section>
  );
};
