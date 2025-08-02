'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getDatabase, ref, onValue } from 'firebase/database';
import { app } from '@/lib/firebase';
import type { Property } from '@/types';
import Image from 'next/image';
import { BedDouble, MapPin, Home, DollarSign } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { ThemeToggle } from '@/components/theme-toggle';

export default function PropertyPage() {
  const params = useParams();
  const { id } = params;
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (typeof id === 'string') {
      const db = getDatabase(app);
      const propertyRef = ref(db, `properties/${id}`);
      onValue(propertyRef, (snapshot) => {
        if (snapshot.exists()) {
          setProperty({ id: snapshot.key, ...snapshot.val() });
        } else {
          console.log("No data available");
          setProperty(null);
        }
        setLoading(false);
      });
    }
  }, [id]);

  if (loading) {
    return (
      <div className="container mx-auto py-10 px-4">
        <Skeleton className="h-12 w-1/2 mb-4" />
        <Skeleton className="w-full h-[500px] mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
        </div>
      </div>
    );
  }

  if (!property) {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen text-center">
            <h2 className="text-2xl font-bold mb-4">Imóvel não encontrado</h2>
            <p className="text-muted-foreground mb-6">O imóvel que você está procurando não existe ou foi removido.</p>
            <Button asChild>
                <Link href="/">Voltar para a Galeria</Link>
            </Button>
        </div>
    );
  }

  return (
    <div className="bg-background min-h-screen">
       <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-sm">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Home className="h-8 w-8 text-primary" />
            <h1 className="font-headline text-2xl font-bold tracking-tight text-primary">
              ImageVerse
            </h1>
          </Link>
          <div className="flex items-center gap-2">
            <Button asChild variant="outline">
              <Link href="/">
                  Voltar para a Galeria
              </Link>
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="container mx-auto py-10 px-4">
          <Card>
            <CardHeader>
                <CardTitle className="text-4xl font-headline tracking-tight">{property.name}</CardTitle>
                 <CardDescription className="text-xl text-muted-foreground pt-2">
                    {property.location}
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
                {property.imageUrls && property.imageUrls.length > 0 && (
                  <Carousel className="w-full max-w-4xl mx-auto">
                    <CarouselContent>
                      {property.imageUrls.map((url, index) => (
                        <CarouselItem key={index}>
                          <div className="p-1">
                            <Card>
                              <CardContent className="flex aspect-[4/3] items-center justify-center p-0 overflow-hidden rounded-lg">
                                <Image
                                  src={url}
                                  alt={`Foto ${index + 1} de ${property.name}`}
                                  width={1200}
                                  height={900}
                                  className="w-full h-full object-cover"
                                  priority={index === 0}
                                />
                              </CardContent>
                            </Card>
                          </div>
                        </CarouselItem>
                      ))}
                    </CarouselContent>
                    <CarouselPrevious className="absolute left-[-50px] top-1/2 -translate-y-1/2" />
                    <CarouselNext className="absolute right-[-50px] top-1/2 -translate-y-1/2" />
                  </Carousel>
                )}
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4">
                    <div className="flex items-center gap-4 text-xl p-4 border rounded-lg">
                        <DollarSign className="h-8 w-8 text-primary" />
                        <div>
                            <p className="font-semibold">Preço</p>
                            <p className="text-muted-foreground">R$ {property.price.toLocaleString('pt-BR')}</p>
                        </div>
                    </div>
                     <div className="flex items-center gap-4 text-xl p-4 border rounded-lg">
                        <MapPin className="h-8 w-8 text-primary" />
                        <div>
                            <p className="font-semibold">Localização</p>
                            <p className="text-muted-foreground">{property.location}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4 text-xl p-4 border rounded-lg">
                        <BedDouble className="h-8 w-8 text-primary" />
                        <div>
                            <p className="font-semibold">Cômodos</p>
                            <p className="text-muted-foreground">{property.rooms}</p>
                        </div>
                    </div>
                </div>
                 {property.description && (
                    <div className="pt-6">
                        <h3 className="text-2xl font-semibold font-headline mb-2">Descrição</h3>
                        <p className="text-lg text-muted-foreground whitespace-pre-wrap">{property.description}</p>
                    </div>
                )}
            </CardContent>
          </Card>
      </main>
    </div>
  );
}
