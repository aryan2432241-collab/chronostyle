import React from 'react';
import { Skeleton } from './Skeleton';

interface ProductCardSkeletonProps {
  className?: string;
}

export const ProductCardSkeleton: React.FC<ProductCardSkeletonProps> = ({ className = '' }) => {
  return (
    <div
      className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col h-full overflow-hidden ${className}`}
      aria-hidden="true"
    >
      {/* Image Container matching ProductCard aspect ratio */}
      <div className="relative aspect-[4/3] bg-slate-100 dark:bg-slate-800">
        <Skeleton className="w-full h-full rounded-none" variant="rectangular" />
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col space-y-3">
        {/* Title */}
        <Skeleton className="h-6 w-3/4" />

        {/* Subtitle/Category */}
        <Skeleton className="h-4 w-1/2" />

        {/* Price and Button Area */}
        <div className="mt-auto pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex justify-between items-center mb-3">
            <Skeleton className="h-6 w-20" />
          </div>
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
};
