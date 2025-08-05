'use client';
import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { getDatabase, ref, onValue } from 'firebase/database';
import { app } from '@/lib/firebase';
import { Card, CardContent } from '@/components/ui/card';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Skeleton } from './ui/skeleton';
import Autoplay from "embla-carousel-autoplay"

export function HeroCarousel() {
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const plugin = useRef(
    Autoplay({ delay: 4000, stopOnInteraction: true })
  )

  useEffect(() => {
    const db = getDatabase(app);
    const carouselRef = ref(db, 'homepageCarouselImages');

    const unsubscribe = onValue(carouselRef, (snapshot) => {
      const data = snapshot.val();
      if (data && Array.isArray(data) && data.length > 0) {
        setImageUrls(data);
      } else {
        // Fallback images if none are configured in the DB
        setImageUrls([
            'https://placehold.co/1600x900.png',
            'https://placehold.co/1600x900.png',
            'https://placehold.co/1600x900.png',
        ]);
      }
      setLoading(false);
    });

    // Cleanup subscription on component unmount
    return () => unsubscribe();
  }, []);

  if (loading) {
    return <Skeleton className="absolute inset-0 w-full h-full" />;
  }

  return (
    <Carousel
        plugins={[plugin.current]}
        className="w-full h-full absolute inset-0"
        onMouseEnter={plugin.current.stop}
        onMouseLeave={plugin.current.reset}
        opts={{ loop: true }}
    >
        <CarouselContent className="-ml-0 h-full">
        {imageUrls.map((url, index) => (
            <CarouselItem key={index} className="pl-0">
                <Image
                    src={url}
                    alt={`Imagem de fundo ${index + 1}`}
                    fill
                    className="w-full h-full object-cover"
                    priority={index === 0}
                    data-ai-hint="house interior"
                />
            </CarouselItem>
        ))}
        </CarouselContent>
    </Carousel>
  );
}
