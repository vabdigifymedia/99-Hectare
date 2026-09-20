import React from 'react';
import { ArrowRight, Coins, FileText, Shield, Key } from 'lucide-react';

export interface RentingGuideItem {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  image: string;
  readingTime: string;
  slug?: string;
}

const RENTING_GUIDES: RentingGuideItem[] = [
  {
    id: 'rg-1',
    title: 'How Much Rent Should You Pay?',
    description: 'The 30% rule of net income versus commute cost savings, society maintenance charges, and utility bills.',
    icon: Coins,
    image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80',
    readingTime: '5 min read',
    slug: 'how-much-rent-should-you-pay-the-golden-rule-of-affordability'
  },
  {
    id: 'rg-2',
    title: 'Rental Agreement Checklist',
    description: '10 essential clauses including lock-in timelines, notice periods, wear-and-tear liabilities, and renewal escalations.',
    icon: FileText,
    image: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=600&q=80',
    readingTime: '6 min read',
    slug: 'rental-agreement-checklist-clauses-every-tenant-must-check'
  },
  {
    id: 'rg-3',
    title: 'Security Deposit Explained',
    description: 'State-specific caps under the Model Tenancy Act, legitimate deduction boundaries, and escrow return guarantees.',
    icon: Shield,
    image: 'https://images.unsplash.com/photo-1554224155-1696413565d3?auto=format&fit=crop&w=600&q=80',
    readingTime: '5 min read',
    slug: 'security-deposit-explained-tenant-rights-and-legal-caps'
  },
  {
    id: 'rg-4',
    title: 'Finding the Right Rental Home',
    description: 'Evaluating gated community amenities, pet policies, power backup stability, and water filtration facilities.',
    icon: Key,
    image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=600&q=80',
    readingTime: '6 min read',
    slug: 'apartment-vs-villa-which-fits-your-lifestyle'
  },
];

interface RentingGuideSectionProps {
  onSelectGuide: (guide: RentingGuideItem) => void;
}

export const RentingGuideSection: React.FC<RentingGuideSectionProps> = ({
  onSelectGuide
}) => {
  return (
    <section className="py-16 sm:py-24 bg-slate-50 border-b border-slate-200" data-purpose="renting-guide-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4 pb-4 border-b border-slate-200">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">
              <Key className="w-3.5 h-3.5" />
              <span>TENANT RIGHTS & LEASE MANAGEMENT</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              Rent Smarter
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-1.5 max-w-xl">
              Practical guides for tenants and property owners to ensure transparent, friction-free urban tenancy agreements.
            </p>
          </div>
        </div>

        {/* 4 Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {RENTING_GUIDES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                onClick={() => onSelectGuide(item)}
                className="group flex flex-col bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:border-blue-300 transition-all duration-300 cursor-pointer"
              >
                <div className="relative h-40 overflow-hidden bg-slate-900">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />

                  <div className="absolute top-3 left-3 w-8 h-8 rounded-lg bg-white/90 text-blue-700 flex items-center justify-center font-bold shadow">
                    <Icon className="w-4 h-4" />
                  </div>

                  <div className="absolute bottom-2.5 right-3 text-[11px] text-slate-200 font-medium bg-black/40 px-2 py-0.5 rounded backdrop-blur-xs">
                    {item.readingTime}
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors mb-2">
                      {item.title}
                    </h3>
                    <p className="text-slate-600 text-xs leading-relaxed mb-4 line-clamp-3">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-blue-600 group-hover:text-blue-800">
                    <span className="inline-flex items-center gap-1">
                      <span>Read Guide</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </div>

              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
