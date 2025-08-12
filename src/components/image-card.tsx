'use client';

import Image from 'next/image';
import { X, DollarSign, Home, MapPin } from 'lucide-react';
import type { Property, PropertyImage } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface PropertyCardProps {
  property: Property;
  onDelete?: (id: string) => void;
  showDelete?: boolean;
}

export function PropertyCard({ property, onDelete, showDelete = false }: PropertyCardProps) {
  const handleDeleteClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation(); 
    e.preventDefault(); 
    if (onDelete) {
      onDelete(property.id);
    }
  }

  const getImageUrl = (img: string | PropertyImage): string => {
    if (typeof img === 'string') {
        return img;
    }
    return img.url;
  }
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };


  const mainImage = property.imageUrls && property.imageUrls.length > 0
    ? getImageUrl(property.imageUrls[0])
    : 'https://placehold.co/400x400.png'; // Fallback image

  return (
    <Link href={`/portal/imoveis/${property.id}`} className="group block w-full overflow-hidden rounded-xl">
        <Card className="relative w-full overflow-hidden rounded-xl shadow-md transition-all duration-300 ease-in-out group-hover:shadow-2xl group-hover:!scale-105">
        <CardContent className="p-0">
            <Image
              src={mainImage}
              alt={property.propertyType || 'Imagem do imóvel'}
              width={400}
              height={400}
              className="aspect-square object-cover transition-transform duration-300 ease-in-out"
              data-ai-hint="gallery photo"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
            
            <div className="absolute bottom-0 left-0 p-4 w-full">
                <h3 className="text-lg font-bold text-white shadow-sm truncate flex items-center gap-2"><Home className="h-4 w-4" />{property.propertyType}</h3>
                <p className="text-sm text-white/90 shadow-sm truncate flex items-center gap-2"><MapPin className="h-4 w-4" />{property.neighborhood}, {property.city}</p>
                <div className="flex items-center gap-1 text-white font-bold mt-2">
                   <DollarSign className="h-4 w-4" />
                   <span>{formatCurrency(property.price)}</span>
                </div>
            </div>

            {showDelete && onDelete && (
              <Button
                variant="destructive"
                size="icon"
                className="absolute top-2 right-2 h-8 w-8 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100 bg-black/50 hover:bg-destructive"
                onClick={handleDeleteClick}
                >
                <X className="h-4 w-4" />
                <span className="sr-only">Delete image</span>
              </Button>
            )}
        </CardContent>
        </Card>
    </Link>
  );
}
