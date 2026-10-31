import React from 'react';

/**
 * SkeletonGrid - Animated skeleton placeholder grid for loading states
 * @param {number} count - number of skeleton items to show (default: 10)
 */
export default function SkeletonGrid({ count = 10 }) {
  const items = Array.from({ length: count });

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-6 w-full">
      {items.map((_, idx) => (
        <div
          key={idx}
          className="bg-[#0b0b10] border border-white/[0.06] rounded-2xl overflow-hidden shadow-lg flex flex-col animate-pulse"
        >
          {/* Cover skeleton */}
          <div className="aspect-[3/4] bg-gray-800/60 w-full" />

          {/* Details skeleton */}
          <div className="p-3 space-y-2">
            <div className="h-4 bg-gray-700/60 rounded w-3/4" />
            <div className="h-3 bg-gray-800/60 rounded w-1/2" />
            <div className="h-6 bg-gray-800/40 rounded mt-2" />
          </div>
        </div>
      ))}
    </div>
  );
}

