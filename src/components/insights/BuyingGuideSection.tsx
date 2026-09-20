import React from 'react';
import { ArrowRight, MapPin, CheckSquare, Calculator, FileCheck, ShieldCheck, Home } from 'lucide-react';
import { InsightArticle } from '../../data/insights';

export interface GuideItem {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  image: string;
  readingTime: string;
  slug?: string;
}

const BUYING_GUIDES: GuideItem[] = [
  {
    id: 'bg-1',
    title: 'How to Choose the Right Location',
    description: 'Balancing workplace commute, civic infrastructure, water security, and future social catchment growth.',
    icon: MapPin,
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80',
    readingTime: '5 min read',
    slug: '5-emerging-residential-hotspots-in-ncr'
  },
  {
    id: 'bg-2',
    title: 'Home Buying Checklist',
    description: 'Step-by-step roadmap from initial budget allocation to final builder handover and registered sale deed execution.',
    icon: CheckSquare,
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80',
    readingTime: '6 min read',
    slug: 'apartment-vs-villa-which-fits-your-lifestyle'
  },
  {
    id: 'bg-3',
    title: 'Understanding Home Loan Costs',
    description: 'Evaluating floating vs fixed interest rates, processing charges, prepayment penalties, and Section 24 tax rebates.',
    icon: Calculator,
    image: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=600&q=80',
    readingTime: '4 min read',
    slug: 'reserve-bank-maintains-repo-rate-stability-home-loan-outlook'
  },
  {
    id: 'bg-4',
    title: 'Documents You Need Before Buying',
    description: 'Mother deed lineage, municipal sanction drawings, NOC certifications, and verified non-encumbrance records.',
    icon: FileCheck,
    image: 'https://images.unsplash.com/photo-1554224154-26032ffc0d07?auto=format&fit=crop&w=600&q=80',
    readingTime: '7 min read',
    slug: 'documents-you-need-before-buying-a-home-in-india'
  },
  {
    id: 'bg-5',
    title: 'Understanding RERA',
    description: 'Statutory carpet area definitions, mandatory 70% escrow accounts, and the 5-year structural defect warranty.',
    icon: ShieldCheck,
    image: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=600&q=80',
    readingTime: '6 min read',
    slug: 'how-rera-changes-the-home-buying-process'
  },
];

interface BuyingGuideSectionProps {
  onSelectGuide: (guide: GuideItem) => void;
}

export const BuyingGuideSection: React.FC<BuyingGuideSectionProps> = ({
  onSelectGuide
}) => {
  return (
    <section className="py-16 sm:py-24 bg-white border-b border-slate-200" data-purpose="buying-guide-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 uppercase tracking-wider mb-2">
            <Home className="w-3.5 h-3.5" />
            <span>BUYER ADVISORY & STATUTORY GUIDELINES</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Buying Your Next Home
          </h2>
          <p className="text-slate-600 text-sm sm:text-base mt-2">
            Step-by-step master guides, financial planning tools, and regulatory legal protocols to protect your home acquisition.
          </p>
        </div>

        {/* 5 Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {BUYING_GUIDES.map((g) => {
            const Icon = g.icon;
            return (
              <div
                key={g.id}
                onClick={() => onSelectGuide(g)}
                className="group flex flex-col bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:border-amber-400/80 transition-all duration-300 cursor-pointer"
              >
                <div className="relative h-44 overflow-hidden bg-slate-900">
                  <img
                    src={g.image}
                    alt={g.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-black/20 to-transparent" />
                  
                  <div className="absolute bottom-3 left-4 flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-bold shadow-md">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs text-white font-medium drop-shadow-sm">
                      {g.readingTime}
                    </span>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-slate-900 group-hover:text-amber-700 transition-colors mb-2">
                      {g.title}
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-4">
                      {g.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-amber-700 group-hover:text-amber-900">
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
