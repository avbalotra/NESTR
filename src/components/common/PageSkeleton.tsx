import React from 'react';

/**
 * TrueNest 11.0 — Lightweight Editorial Page Skeleton
 * Displayed during Suspense code-split chunk transitions.
 * Eliminates layout shift and uses Warm Ivory tokens (#F8F7F3, #E9EBE6).
 */
export const PageSkeleton: React.FC = () => {
  return (
    <div
      aria-label="Loading page..."
      className="min-h-[calc(100vh-68px)] bg-[#F8F7F3] py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto"
    >
      {/* Header Skeleton */}
      <div className="flex flex-col items-center text-center mb-8">
        <div className="w-48 h-6 rounded-full shimmer-mask mb-3" />
        <div className="w-72 sm:w-96 h-10 rounded-2xl shimmer-mask mb-3" />
        <div className="w-64 h-4 rounded-full shimmer-mask mb-6" />

        {/* Filter bar placeholder */}
        <div className="w-full max-w-3xl h-14 rounded-full bg-white border border-[#E9EBE6]/80 shadow-minimal-xs shimmer-mask" />
      </div>

      {/* Main Content Area Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        {[1, 2, 3, 4, 5, 6].map(i => (
          <div
            key={i}
            className="bg-white rounded-3xl overflow-hidden border border-[#E9EBE6]/80 shadow-[0_1px_2px_rgba(36,59,53,0.03),0_8px_24px_-4px_rgba(36,59,53,0.05)] p-4 flex flex-col gap-4"
          >
            {/* Image Placeholder */}
            <div className="aspect-[4/3] w-full rounded-2xl shimmer-mask" />
            {/* Metadata placeholders */}
            <div className="space-y-2">
              <div className="w-3/4 h-5 rounded-lg shimmer-mask" />
              <div className="w-1/2 h-3.5 rounded-lg shimmer-mask" />
            </div>
            <div className="pt-3 border-t border-[#E9EBE6] flex justify-between items-center">
              <div className="w-24 h-5 rounded-lg shimmer-mask" />
              <div className="w-16 h-4 rounded-lg shimmer-mask" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PageSkeleton;

