'use client';

import Image from 'next/image';
import { DollarSign, Home, MapPin, CheckCircle2 } from 'lucide-react';
import type { Property } from '@/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Badge } from './ui/badge';

interface SuggestionCardProps {
  property: Property;
  matches: string[];
}

export function SuggestionCard({ property, matches }: SuggestionCardProps) {
  
  const mainImage = property.imageUrls && property.imageUrls.length > 0
    ? property.imageUrls[0]
    : 'https://placehold.co/400x400.png';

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
               <span className="text-lg">{property.price.toLocaleString('pt-BR')}</span>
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
        <CardFooter className="p-4 pt-0">
             <Button asChild className="w-full">
                <Link href={`/portal/imoveis/${property.id}`} target="_blank">Ver Detalhes</Link>
             </Button>
        </CardFooter>
    </Card>
  );
}
