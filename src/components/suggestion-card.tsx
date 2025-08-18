'use client';

import Image from 'next/image';
import { DollarSign, Home, MapPin, CheckCircle2, MessageSquare } from 'lucide-react';
import type { Property, Client, PropertyImage } from '@/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Badge } from './ui/badge';
import { FaWhatsapp } from 'react-icons/fa';

interface SuggestionCardProps {
  property: Property;
  matches: string[];
  client: Client;
}

export function SuggestionCard({ property, matches, client }: SuggestionCardProps) {
  
  const getImageUrl = (img: string | PropertyImage): string => {
    if (typeof img === 'string') return img;
    return img.url;
  }

  const mainImage = property.imageUrls && property.imageUrls.length > 0
    ? getImageUrl(property.imageUrls[0])
    : 'https://placehold.co/400x300.png';

  const propertyUrl = typeof window !== 'undefined' ? `${window.location.origin}/portal/imoveis/${property.id}` : '';

  const whatsappMessage = encodeURIComponent(
    `Olá ${client.name}, tudo bem? Encontrei um imóvel que pode te interessar. Dê uma olhada: ${propertyUrl}`
  );
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };
  
  // Remove non-digits from phone number
  const cleanPhoneNumber = client.phone.replace(/\D/g, '');
  const whatsappLink = `https://wa.me/${cleanPhoneNumber}?text=${whatsappMessage}`;


  return (
    <Card className="flex flex-col">
        <CardHeader className="p-0">
             <Link href={`/portal/imoveis/${property.id}`} className="group block w-full overflow-hidden rounded-t-xl" target="_blank">
                <Image
                    src={mainImage}
                    alt={property.propertyType || 'Imagem do imóvel'}
                    width={400}
                    height={300}
                    className="aspect-video object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
                    data-ai-hint="gallery photo"
                />
            </Link>
        </CardHeader>
        <CardContent className="p-4 flex-grow">
            <CardTitle className="text-base font-bold truncate flex items-center gap-2 mb-1">
                <Home className="h-4 w-4" />{property.propertyType}
            </CardTitle>
            <p className="text-sm text-muted-foreground truncate flex items-center gap-2 mb-2">
                <MapPin className="h-4 w-4" />{property.neighborhood}, {property.city}
            </p>
             <div className="flex items-center gap-1 text-primary font-bold mb-4">
               <DollarSign className="h-4 w-4" />
               <span className="text-lg">{formatCurrency(property.price)}</span>
            </div>
            
            <div>
                <h4 className="text-xs font-semibold text-muted-foreground mb-2">Correspondências:</h4>
                <div className="flex flex-wrap gap-1">
                    {matches.map(match => (
                        <Badge key={match} variant="secondary" className="text-emerald-600 border-emerald-500/50 gap-1">
                            <CheckCircle2 className="h-3 w-3"/>
                            {match}
                        </Badge>
                    ))}
                </div>
            </div>
        </CardContent>
        <CardFooter className="p-4 pt-0 flex flex-col gap-2">
             <Button asChild className="w-full" variant="outline">
                <Link href={`/portal/imoveis/${property.id}`} target="_blank">Ver Detalhes</Link>
             </Button>
             <Button asChild className="w-full bg-green-500 hover:bg-green-600">
                <Link href={whatsappLink} target="_blank">
                    <FaWhatsapp className="mr-2 h-4 w-4"/>
                    Compartilhar
                </Link>
             </Button>
        </CardFooter>
    </Card>
  );
}
