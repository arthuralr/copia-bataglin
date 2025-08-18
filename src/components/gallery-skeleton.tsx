'use client';

import { Skeleton } from "./ui/skeleton";

export function GallerySkeleton() {
    return (
        <div className="space-y-8 mt-2">
             <div className="relative w-full max-w-xl mx-auto">
                 <Skeleton className="h-16 w-full" />
             </div>
             
             <Skeleton className="h-48 w-full" />
 
             <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                 {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-64 w-full" />)}
             </div>
        </div>
    );
}
