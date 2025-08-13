'use client';
import { PublicGallery } from '@/components/public-gallery';
import { GallerySkeleton } from '@/components/gallery-skeleton';
import React from 'react';

// This is now a Client Component to use Suspense
export default function PropertiesPage() {
    return (
        <div className="container py-8">
          <div className="flex flex-col items-center space-y-4 text-center mb-12">
            <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none font-display">
              Nosso Portfólio de Imóveis
            </h1>
            <p className="max-w-[700px] text-muted-foreground md:text-xl">
              Filtre e encontre exatamente o que você procura.
            </p>
          </div>
          {/* useSearchParams is used inside PublicGallery, so we need a Suspense boundary */}
          <React.Suspense fallback={<GallerySkeleton />}>
            <PublicGallery showFilters={true} />
          </React.Suspense>
        </div>
    )
}
