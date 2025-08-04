'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getDatabase, ref, onValue } from 'firebase/database';
import { app } from '@/lib/firebase';
import type { Property } from '@/types';
import Image from 'next/image';
import { BedDouble, MapPin, Home, DollarSign, Bath, Car, Ruler, Building, Mail, Phone, User } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { ThemeToggle } from '@/components/theme-toggle';
import { Badge } from '@/components/ui/badge';
import { SocialLinks } from '@/components/social-links';
import { LeadForm } from '@/components/lead-form';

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
              bataglin imoveis
            </h1>
          </Link>
          <div className="flex items-center gap-2">
             <SocialLinks />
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
          <Card className="overflow-hidden">
            <CardHeader className="p-6">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div>
                  <CardTitle className="text-4xl font-headline tracking-tight">{property.propertyType}</CardTitle>
                  <CardDescription className="text-xl text-muted-foreground pt-2 flex items-center gap-2">
                      <MapPin className="h-5 w-5"/> {property.address}, {property.neighborhood}, {property.city} - {property.state}
                  </CardDescription>
                </div>
                <div className="flex flex-col items-start md:items-end gap-2 flex-shrink-0">
                    <Badge variant={property.transactionType === 'venda' ? 'default' : 'secondary'} className="text-lg py-1 px-4">
                      {property.transactionType === 'venda' ? 'Venda' : 'Aluguel'}
                    </Badge>
                    <p className="text-sm text-muted-foreground">Ref: {property.referenceCode}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6 pt-0 space-y-8">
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
                                  alt={`Foto ${index + 1} de ${property.propertyType}`}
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
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
                    <div className="flex items-center gap-3 text-lg p-4 border rounded-lg">
                        <DollarSign className="h-8 w-8 text-primary" />
                        <div>
                            <p className="font-semibold">Valor</p>
                            <p className="text-muted-foreground">R$ {property.price.toLocaleString('pt-BR')}</p>
                        </div>
                    </div>
                     <div className="flex items-center gap-3 text-lg p-4 border rounded-lg">
                        <BedDouble className="h-8 w-8 text-primary" />
                        <div>
                            <p className="font-semibold">Dormitórios</p>
                            <p className="text-muted-foreground">{property.bedrooms}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 text-lg p-4 border rounded-lg">
                        <Bath className="h-8 w-8 text-primary" />
                        <div>
                            <p className="font-semibold">Banheiros</p>
                            <p className="text-muted-foreground">{property.bathrooms}</p>
                        </div>
                    </div>
                     <div className="flex items-center gap-3 text-lg p-4 border rounded-lg">
                        <Car className="h-8 w-8 text-primary" />
                        <div>
                            <p className="font-semibold">Vagas</p>
                            <p className="text-muted-foreground">{property.parkingSpaces || 'N/A'}</p>
                        </div>
                    </div>
                </div>

                {property.description && (
                    <div className="pt-6">
                        <h3 className="text-2xl font-semibold font-headline mb-4">Descrição</h3>
                        <p className="text-lg text-muted-foreground whitespace-pre-wrap">{property.description}</p>
                    </div>
                )}
                
                <div className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-2xl font-semibold font-headline mb-4">Detalhes do Imóvel</h3>
                    <div className="space-y-3">
                      {property.usefulArea && <div className="flex justify-between items-center text-lg"><span className="flex items-center gap-2"><Ruler className="h-5 w-5 text-primary"/>Área Útil</span> <span className="font-semibold">{property.usefulArea} m²</span></div>}
                      {property.totalArea && <div className="flex justify-between items-center text-lg"><span className="flex items-center gap-2"><Ruler className="h-5 w-5 text-primary"/>Área Total</span> <span className="font-semibold">{property.totalArea} m²</span></div>}
                      {property.condoFee && <div className="flex justify-between items-center text-lg"><span className="flex items-center gap-2"><Building className="h-5 w-5 text-primary"/>Condomínio</span> <span className="font-semibold">R$ {property.condoFee.toLocaleString('pt-BR')}</span></div>}
                      {property.iptu && <div className="flex justify-between items-center text-lg"><span className="flex items-center gap-2"><DollarSign className="h-5 w-5 text-primary"/>IPTU</span> <span className="font-semibold">R$ {property.iptu.toLocaleString('pt-BR')}</span></div>}
                    </div>
                  </div>
                   <div>
                    <h3 className="text-2xl font-semibold font-headline mb-4">Fale com o Corretor</h3>
                    <div className="space-y-3 mb-6">
                       <div className="flex items-center gap-3 text-lg"><User className="h-5 w-5 text-primary"/>{property.realtorName}</div>
                       <div className="flex items-center gap-3 text-lg"><Phone className="h-5 w-5 text-primary"/>{property.realtorPhone}</div>
                       <div className="flex items-center gap-3 text-lg"><Mail className="h-5 w-5 text-primary"/>{property.realtorEmail}</div>
                    </div>
                    
                    <LeadForm propertyId={property.id} propertyReference={property.referenceCode} />
                  </div>
                </div>

            </CardContent>
          </Card>
      </main>
    </div>
  );
}
