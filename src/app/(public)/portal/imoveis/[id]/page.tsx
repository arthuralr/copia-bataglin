'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getDatabase, ref, onValue } from 'firebase/database';
import { app } from '@/lib/firebase';
import type { Property, PropertyImage } from '@/types';
import Image from 'next/image';
import { BedDouble, MapPin, Home, DollarSign, Bath, Car, Ruler, Building, Mail, Phone, User } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Badge } from '@/components/ui/badge';
import { LeadForm } from '@/components/lead-form';

export default function PropertyDetailsPage() {
  const { id } = useParams();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (typeof id === 'string') {
      const db = getDatabase(app);
      const propertyRef = ref(db, `properties/${id}`);
      onValue(propertyRef, (snapshot) => {
        if (snapshot.exists()) {
          const propertyData = { id: snapshot.key, ...snapshot.val() };
          // Do not show archived properties on the public site
          if (propertyData.status === 'arquivado') {
            setProperty(null);
          } else {
            setProperty(propertyData);
          }
        } else {
          console.log("No data available");
          setProperty(null);
        }
        setLoading(false);
      });
    }
  }, [id]);
  
  const getImageUrl = (img: string | PropertyImage): string => {
    if (typeof img === 'string') {
        return img;
    }
    return img.url;
  }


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
        <div className="flex flex-col items-center justify-center min-h-screen text-center p-4">
            <h2 className="text-2xl font-bold mb-4 font-display">Imóvel não encontrado</h2>
            <p className="text-muted-foreground mb-6">O imóvel que você está procurando não existe ou foi removido.</p>
            <Button asChild>
                <Link href="/portal/imoveis">Voltar para a Galeria</Link>
            </Button>
        </div>
    );
  }
  
  const mapsApiKey = process.env.NEXT_PUBLIC_MAPS_API_KEY;
  const showMap = property.latitude && property.longitude && mapsApiKey;
  const mapUrl = showMap 
    ? `https://www.google.com/maps/embed/v1/place?key=${mapsApiKey}&q=${property.latitude},${property.longitude}`
    : '';

  return (
    <main className="container mx-auto py-10 px-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
                <Card className="overflow-hidden">
                    <CardHeader className="p-6">
                        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                        <div>
                            <CardTitle className="text-4xl font-display tracking-tight">{property.propertyType}</CardTitle>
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
                    {property.imageUrls && property.imageUrls.length > 0 && (
                        <CardContent className="p-6 pt-0">
                            <Carousel className="w-full max-w-full mx-auto">
                                <CarouselContent>
                                    {property.imageUrls.map((img, index) => (
                                    <CarouselItem key={index}>
                                        <div className="p-1">
                                            <Card className="overflow-hidden rounded-lg">
                                                <CardContent className="flex aspect-[4/3] items-center justify-center p-0">
                                                    <Image
                                                        src={getImageUrl(img)}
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
                        </CardContent>
                     )}
                </Card>

                <Card>
                    <CardContent className='p-6'>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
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
                    </CardContent>
                </Card>
                
                 {property.description && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-2xl font-semibold font-display">Descrição</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-lg text-muted-foreground whitespace-pre-wrap">{property.description}</p>
                        </CardContent>
                    </Card>
                )}

                <Card>
                    <CardHeader>
                         <CardTitle className="text-2xl font-semibold font-display">Detalhes do Imóvel</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {property.usefulArea && <div className="flex justify-between items-center text-lg"><span className="flex items-center gap-2"><Ruler className="h-5 w-5 text-primary"/>Área Útil</span> <span className="font-semibold">{property.usefulArea} m²</span></div>}
                            {property.totalArea && <div className="flex justify-between items-center text-lg"><span className="flex items-center gap-2"><Ruler className="h-5 w-5 text-primary"/>Área Total</span> <span className="font-semibold">{property.totalArea} m²</span></div>}
                            {property.condoFee && <div className="flex justify-between items-center text-lg"><span className="flex items-center gap-2"><Building className="h-5 w-5 text-primary"/>Condomínio</span> <span className="font-semibold">R$ {property.condoFee.toLocaleString('pt-BR')}</span></div>}
                            {property.iptu && <div className="flex justify-between items-center text-lg"><span className="flex items-center gap-2"><DollarSign className="h-5 w-5 text-primary"/>IPTU</span> <span className="font-semibold">R$ {property.iptu.toLocaleString('pt-BR')}</span></div>}
                        </div>
                    </CardContent>
                </Card>
                
                {showMap && (
                    <Card>
                         <CardHeader>
                            <CardTitle className="text-2xl font-semibold font-display">Localização</CardTitle>
                         </CardHeader>
                         <CardContent>
                            <div className="w-full h-96 rounded-lg overflow-hidden border">
                                <iframe
                                    width="100%"
                                    height="100%"
                                    style={{ border: 0 }}
                                    loading="lazy"
                                    allowFullScreen
                                    referrerPolicy="no-referrer-when-downgrade"
                                    src={mapUrl}>
                                </iframe>
                            </div>
                         </CardContent>
                    </Card>
                )}
            </div>

            <div className="lg:col-span-1">
                <div className="sticky top-24">
                     <LeadForm 
                        propertyId={property.id} 
                        propertyReference={property.referenceCode} 
                        source={`Página de Imóvel (${property.referenceCode})`}
                     />
                </div>
            </div>
        </div>
    </main>
  );
}
