import React, { useState } from 'react';
import { 
  Star, 
  ShieldCheck, 
  ThumbsUp, 
  MessageSquare, 
  User, 
  CheckCircle2, 
  X,
  Edit3
} from 'lucide-react';
import { DetailedProperty, PropertyReview } from '../../types/marketplace';

interface PropertyReviewsProps {
  property: DetailedProperty;
}

const defaultReviews: PropertyReview[] = [
  {
    id: 'rev-1',
    author: 'Rajeev Singhania',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    title: 'Outstanding Construction and Community Atmosphere',
    rating: 5,
    date: '2 weeks ago',
    tag: 'Verified Resident',
    verifiedResident: true,
    comment: 'Exceptional build quality and spacious room dimensions. The balconies have wide unobstructed green views and the club amenities are maintained to five-star standards.',
    helpfulCount: 28
  },
  {
    id: 'rev-2',
    author: 'Ananya Deshmukh',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    title: 'Excellent Connectivity and Peace of Mind',
    rating: 4.5,
    date: '1 month ago',
    tag: 'Verified Buyer',
    verifiedResident: true,
    comment: 'Rapid Metro is literally 4 minutes away. The dual security checkpoints and power backup are completely seamless. Truly a serene community for families.',
    helpfulCount: 19
  }
];

export const PropertyReviews: React.FC<PropertyReviewsProps> = ({ property }) => {
  const [reviews, setReviews] = useState<PropertyReview[]>(() => {
    return property.reviews && property.reviews.length > 0 ? property.reviews : defaultReviews;
  });

  const [helpfulMap, setHelpfulMap] = useState<Record<string, boolean>>({});
  const [isWriteModalOpen, setIsWriteModalOpen] = useState(false);
  const [authorName, setAuthorName] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [userRole, setUserRole] = useState('Verified Resident');

  const ratingMetrics = [
    { label: 'Connectivity & Transit', score: 4.8 },
    { label: 'Lifestyle & Amenities', score: 4.7 },
    { label: 'Safety & Security', score: 4.9 },
    { label: 'Construction Quality', score: 4.6 },
    { label: 'Value for Money', score: 4.5 },
  ];

  const handleToggleHelpful = (id: string) => {
    setHelpfulMap(prev => {
      const current = !!prev[id];
      return { ...prev, [id]: !current };
    });
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !newComment.trim()) {
      alert('Please enter your name and comments.');
      return;
    }

    const created: PropertyReview = {
      id: `rev-${Date.now()}`,
      author: authorName.trim(),
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      title: userRole === 'Resident Owner' ? 'Resident Review' : 'Verified Community Review',
      rating: newRating,
      date: 'Just now',
      tag: userRole,
      verifiedResident: true,
      comment: newComment.trim(),
      helpfulCount: 0
    };

    setReviews([created, ...reviews]);
    setIsWriteModalOpen(false);
    setAuthorName('');
    setNewComment('');
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm mb-8" data-purpose="property-reviews">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
            Resident & Buyer Reviews
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Verified resident impressions and real feedback from on-site owners
          </p>
        </div>

        <button
          onClick={() => setIsWriteModalOpen(true)}
          id="btn-write-review"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs transition-colors self-start sm:self-auto"
        >
          <Edit3 className="w-3.5 h-3.5 text-amber-400" />
          <span>Write a Review</span>
        </button>
      </div>

      {/* Ratings Overview Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 rounded-2xl bg-slate-50 border border-slate-200/70 mb-8">
        {/* Left: Overall Big Score */}
        <div className="lg:col-span-4 flex flex-col items-center justify-center text-center p-4 border-b lg:border-b-0 lg:border-r border-slate-200">
          <span className="text-5xl font-extrabold text-slate-900 font-sans tracking-tight">
            4.7
          </span>
          <div className="flex items-center gap-1 my-2">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star key={s} className="w-5 h-5 fill-amber-400 text-amber-400" />
            ))}
          </div>
          <p className="text-xs font-semibold text-slate-600">
            Based on {reviews.length + 42} verified evaluations
          </p>
          <span className="mt-2 text-[11px] text-emerald-700 bg-emerald-100/70 px-2.5 py-0.5 rounded-full font-medium">
            Top 5% rated in {property.locality}
          </span>
        </div>

        {/* Right: Category Breakdown Bars */}
        <div className="lg:col-span-8 space-y-2.5 flex flex-col justify-center">
          {ratingMetrics.map((item, idx) => (
            <div key={idx} className="flex items-center gap-3 text-xs">
              <span className="w-40 font-medium text-slate-700 truncate">{item.label}</span>
              <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-600 rounded-full"
                  style={{ width: `${(item.score / 5) * 100}%` }}
                />
              </div>
              <span className="w-8 text-right font-bold text-slate-900 font-mono">
                {item.score.toFixed(1)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {reviews.map((rev) => {
          const isMarkedHelpful = !!helpfulMap[rev.id];
          const displayHelpful = (rev.helpfulCount || 0) + (isMarkedHelpful ? 1 : 0);

          return (
            <div
              key={rev.id}
              className="p-5 rounded-xl border border-slate-100 bg-white hover:border-slate-200 hover:shadow-xs transition-all space-y-3"
            >
              {/* Reviewer Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={rev.avatar}
                    alt={rev.author}
                    className="w-10 h-10 rounded-full object-cover border border-slate-200"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      {rev.author}
                      {rev.tag && (
                        <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200 flex items-center gap-0.5">
                          <CheckCircle2 className="w-3 h-3 text-blue-600" />
                          {rev.tag}
                        </span>
                      )}
                    </h4>
                    <span className="text-[11px] text-slate-400">{rev.date}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 text-xs font-bold text-amber-900">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>{rev.rating.toFixed(1)}</span>
                </div>
              </div>

              {/* Review Text */}
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {rev.comment}
              </p>

              {/* Footer / Helpful Button */}
              <div className="pt-2 flex items-center justify-between border-t border-slate-50 text-xs text-slate-500">
                <span>Was this review helpful to you?</span>
                <button
                  onClick={() => handleToggleHelpful(rev.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors ${
                    isMarkedHelpful
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'hover:bg-slate-100 text-slate-600'
                  }`}
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>Helpful ({displayHelpful})</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Write Review Modal */}
      {isWriteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Write a Review</h3>
              <button
                onClick={() => setIsWriteModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddReview} className="space-y-4 pt-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Your Full Name
                </label>
                <input
                  type="text"
                  required
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="e.g. Meera Kapoor"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Select Rating
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewRating(star)}
                      className="p-1 text-slate-300 hover:text-amber-400"
                    >
                      <Star className={`w-6 h-6 ${star <= newRating ? 'fill-amber-400 text-amber-400' : ''}`} />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-slate-700 ml-2">{newRating} of 5</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Your Relation to Property
                </label>
                <select
                  value={userRole}
                  onChange={(e) => setUserRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-blue-500"
                >
                  <option value="Verified Resident">Resident / Owner</option>
                  <option value="Verified Buyer">Visited & Inspected</option>
                  <option value="Tenant">Current Tenant</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Your Review & Insights
                </label>
                <textarea
                  rows={3}
                  required
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Share details about security, construction, noise level, maintenance, and locality conveniences..."
                  className="w-full p-3 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsWriteModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs"
                >
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
