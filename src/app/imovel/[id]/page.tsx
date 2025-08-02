'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getDatabase, ref, onValue } from 'firebase/database';
import { app } from '@/lib/firebase';
import type { Image as ImageType } from '@/types';
import Image from 'next/image';
import { BedDouble, MapPin, Home } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function ImovelPage() {
  const params = useParams();
  const { id } = params;
  const [imovel, setImovel] = useState<ImageType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (typeof id === 'string') {
      const db = getDatabase(app);
      const imovelRef = ref(db, `images/${id}`);
      onValue(imovelRef, (snapshot) => {
        if (snapshot.exists()) {
          setImovel({ id: snapshot.key, ...snapshot.val() });
        } else {
          console.log("No data available");
          setImovel(null);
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

  if (!imovel) {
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
          <Button asChild variant="outline">
            <Link href="/">
                Voltar para a Galeria
            </Link>
          </Button>
        </div>
      </header>

      <main className="container mx-auto py-10 px-4">
          <Card>
            <CardHeader>
                <CardTitle className="text-4xl font-headline tracking-tight">{imovel.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
                <div className="w-full overflow-hidden rounded-xl shadow-lg">
                    <Image
                        src={imovel.src}
                        alt={`Foto de ${imovel.name}`}
                        width={1200}
                        height={800}
                        className="w-full object-cover transition-transform duration-300 hover:scale-105"
                        priority
                    />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
                    <div className="flex items-center gap-4 text-xl">
                        <MapPin className="h-8 w-8 text-primary" />
                        <div>
                            <p className="font-semibold">Localização</p>
                            <p className="text-muted-foreground">{imovel.location}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4 text-xl">
                        <BedDouble className="h-8 w-8 text-primary" />
                        <div>
                            <p className="font-semibold">Cômodos</p>
                            <p className="text-muted-foreground">{imovel.rooms}</p>
                        </div>
                    </div>
                </div>
                 {imovel.description && (
                    <div className="pt-6">
                        <h3 className="text-2xl font-semibold font-headline mb-2">Descrição por IA</h3>
                        <p className="text-lg text-muted-foreground">{imovel.description}</p>
                    </div>
                )}
            </CardContent>
          </Card>
      </main>
    </div>
  );
}
