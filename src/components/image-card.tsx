'use client';

import Image from 'next/image';
import { X, Bot } from 'lucide-react';
import type { Image as ImageType } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface ImageCardProps {
  image: ImageType;
  onDelete: (id: string) => void;
}

export function ImageCard({ image, onDelete }: ImageCardProps) {
  const handleDeleteClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation(); 
    e.preventDefault(); 
    onDelete(image.id);
  }

  return (
    <Link href={`/imovel/${image.id}`} className="group block w-full overflow-hidden rounded-xl">
        <Card className="relative w-full overflow-hidden rounded-xl shadow-md transition-all duration-300 ease-in-out group-hover:shadow-2xl group-hover:!scale-105">
        <CardContent className="p-0">
            <Image
            src={image.src}
            alt={image.name || 'Imagem do imóvel'}
            width={400}
            height={400}
            className="aspect-square object-cover transition-transform duration-300 ease-in-out"
            data-ai-hint="gallery photo"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
            
            <div className="absolute bottom-0 left-0 p-4">
                <h3 className="text-lg font-bold text-white shadow-sm">{image.name}</h3>
                <p className="text-sm text-white/90 shadow-sm">{image.location}</p>
            </div>

            <Button
            variant="destructive"
            size="icon"
            className="absolute top-2 right-2 h-8 w-8 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100 bg-black/50 hover:bg-destructive"
            onClick={handleDeleteClick}
            >
            <X className="h-4 w-4" />
            <span className="sr-only">Delete image</span>
            </Button>
        </CardContent>
        </Card>
    </Link>
  );
}
