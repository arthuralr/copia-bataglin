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

    onValue(carouselRef, (snapshot) => {
      const data = snapshot.val();
      if (data && Array.isArray(data)) {
        setImageUrls(data);
      } else {
        setImageUrls([]);
      }
      setLoading(false);
    });
  }, []);

  if (loading) {
    return <Skeleton className="w-full h-[550px]" />;
  }

  if (imageUrls.length === 0) {
    return null; // Don't render anything if there are no images
  }

  return (
    <section className="w-full py-6">
      <div className="container px-4 md:px-6">
        <Carousel
          plugins={[plugin.current]}
          className="w-full"
          onMouseEnter={plugin.current.stop}
          onMouseLeave={plugin.current.reset}
          opts={{ loop: true }}
        >
          <CarouselContent className="-ml-4 h-[550px]">
            {imageUrls.map((url, index) => (
              <CarouselItem key={index} className="pl-4">
                <div className="p-0">
                  <Card className='overflow-hidden rounded-2xl'>
                    <CardContent className="flex aspect-[16/9] items-center justify-center p-0">
                      <Image
                        src={url}
                        alt={`Imagem ${index + 1} do carrossel`}
                        width={1600}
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
          <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 z-10" />
          <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 z-10" />
        </Carousel>
      </div>
    </section>
  );
}
