import { PublicGallery } from '@/components/public-gallery';

// This is now a Server Component
export default function PropertiesPage({
  searchParams,
}: {
  searchParams?: { [key: string]: string | string[] | undefined };
}) {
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
          {/* Pass searchParams as a prop to the client component */}
          <PublicGallery showFilters={true} searchParams={searchParams} />
        </div>
    )
}