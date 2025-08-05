'use client';
import { PublicGallery } from '@/components/public-gallery';
import { useSearchParams } from 'next/navigation';

export default function PropertiesPage() {
    const searchParams = useSearchParams();
    const query = searchParams.get('q') || '';
    const transaction = searchParams.get('transaction') || 'todos';

    return (
        <div className="container py-8">
          <div className="flex flex-col items-center space-y-4 text-center mb-12">
            <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none font-headline">
              Nosso Portfólio de Imóveis
            </h1>
            <p className="max-w-[700px] text-muted-foreground md:text-xl">
              Filtre e encontre exatamente o que você procura.
            </p>
          </div>
          <PublicGallery 
            showFilters={true} 
            initialSearchTerm={query}
            initialTransactionType={transaction}
          />
        </div>
    )
}
