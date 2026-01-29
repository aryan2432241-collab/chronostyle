import React from 'react';
import { Skeleton } from './Skeleton';

export const ProductDetailsSkeleton: React.FC = () => {
    return (
        <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
                {/* Left Column: Image Skeleton */}
                <div className="space-y-4">
                    <Skeleton className="w-full aspect-[4/3] rounded-2xl" />
                    <div className="grid grid-cols-4 gap-4">
                        {[...Array(4)].map((_, i) => (
                            <Skeleton key={i} className="w-full aspect-square rounded-xl" />
                        ))}
                    </div>
                </div>

                {/* Right Column: Content Skeleton */}
                <div className="space-y-8">
                    <div>
                        <Skeleton className="h-4 w-32 mb-4" variant="text" />
                        <Skeleton className="h-10 w-3/4 mb-4" variant="text" />
                        <Skeleton className="h-8 w-1/4" variant="text" />
                    </div>

                    {/* Description */}
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-full" variant="text" />
                        <Skeleton className="h-4 w-full" variant="text" />
                        <Skeleton className="h-4 w-2/3" variant="text" />
                    </div>

                    {/* Color Options */}
                    <div>
                        <Skeleton className="h-4 w-20 mb-3" variant="text" />
                        <div className="flex gap-3">
                            {[...Array(3)].map((_, i) => (
                                <Skeleton key={i} className="w-10 h-10 rounded-full" />
                            ))}
                        </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-4 pt-4">
                        <Skeleton className="h-14 w-1/3 rounded-xl" />
                        <Skeleton className="h-14 w-1/3 rounded-xl" />
                    </div>

                    {/* Features */}
                    <div className="grid grid-cols-3 gap-4 pt-4">
                        {[...Array(3)].map((_, i) => (
                            <Skeleton key={i} className="h-20 w-full rounded-xl" />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
