import React from 'react';

export const PropertyDetailSkeleton: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 animate-pulse">
      {/* Breadcrumb Skeleton */}
      <div className="h-4 w-64 bg-slate-200 rounded mb-6" />

      {/* Hero Gallery Skeleton */}
      <div className="h-96 md:h-[480px] w-full bg-slate-200 rounded-2xl mb-8" />

      {/* Grid: Main Column (8) + Aside (4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          {/* Summary Box */}
          <div className="h-64 bg-slate-200 rounded-2xl" />

          {/* Highlights */}
          <div className="h-28 bg-slate-200 rounded-2xl" />

          {/* About */}
          <div className="h-48 bg-slate-200 rounded-2xl" />

          {/* Features */}
          <div className="h-56 bg-slate-200 rounded-2xl" />

          {/* Amenities */}
          <div className="h-48 bg-slate-200 rounded-2xl" />

          {/* Floor Plan */}
          <div className="h-96 bg-slate-200 rounded-2xl" />
        </div>

        {/* Aside Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="h-64 bg-slate-200 rounded-2xl" />
          <div className="h-80 bg-slate-200 rounded-2xl" />
        </div>
      </div>
    </div>
  );
};
