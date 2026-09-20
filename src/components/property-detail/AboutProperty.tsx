import React, { useState } from 'react';
import { ChevronDown, ChevronUp, FileText, CheckCircle } from 'lucide-react';
import { DetailedProperty } from '../../types/marketplace';

interface AboutPropertyProps {
  property: DetailedProperty;
}

export const AboutProperty: React.FC<AboutPropertyProps> = ({ property }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Split description into paragraphs
  const paragraphs = property.description
    ? property.description.split('\n\n').filter(p => p.trim().length > 0)
    : [
        `Experience contemporary urban living in this thoughtfully designed ${property.bhk || ''} residence in ${property.locality}, ${property.city}. Set within a low-density, landscaped residential society, this property pairs architectural elegance with everyday convenience.`,
        `The layout is oriented to maximize morning natural light and continuous cross ventilation across all rooms. High quality vitrified flooring, wide running balcony decks, and premium modular kitchen fittings establish a comfortable, modern living environment.`,
        `Located within immediate reach of major arterial expressways, reputed international schools, healthcare facilities, and metro stations, this property is primed for both discerning end-users and long-term capital appreciation.`
      ];

  const displayParagraphs = isExpanded ? paragraphs : paragraphs.slice(0, 2);

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm mb-8" data-purpose="about-property">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 flex items-center gap-2">
          About this property
        </h2>
        {property.reraApproved && property.reraId && (
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle className="w-3.5 h-3.5" />
            RERA Approved: {property.reraId}
          </span>
        )}
      </div>

      <div className="prose prose-slate max-w-none text-slate-600 text-sm sm:text-base leading-relaxed space-y-4">
        {displayParagraphs.map((para, idx) => (
          <p key={idx}>{para}</p>
        ))}
      </div>

      {paragraphs.length > 2 && (
        <div className="mt-4 pt-2 border-t border-slate-100">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            id="btn-toggle-about-more"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors"
          >
            <span>{isExpanded ? 'Show Less' : 'Show More'}</span>
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      )}
    </section>
  );
};
