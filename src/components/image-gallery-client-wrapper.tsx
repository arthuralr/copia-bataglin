'use client';

import { useState, useEffect } from 'react';
import { getDatabase, ref, onValue, remove } from "firebase/database";
import { app } from '@/lib/firebase';
import type { Image } from '@/types';
import { ImageUploader } from '@/components/image-uploader';
import { ImageCard } from '@/components/image-card';
import { Separator } from '@/components/ui/separator';

export function ImageGalleryClientWrapper() {
  const [images, setImages] = useState<Image[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const db = getDatabase(app);
    const imagesRef = ref(db, 'images');
    onValue(imagesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const imageList = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        })).sort((a,b) => b.createdAt - a.createdAt);
        setImages(imageList);
      } else {
        setImages([]);
      }
    });
  }, []);

  const handleImageDelete = (id: string) => {
    const db = getDatabase(app);
    const imageRef = ref(db, `images/${id}`);
    remove(imageRef);
  };
  
  return (
    <div className="space-y-8 mt-12">
      <ImageUploader />
      <Separator />
      {isClient && images.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {images.map(image => (
            <ImageCard key={image.id} image={image} onDelete={handleImageDelete} />
          ))}
        </div>
      ) : (
         isClient && (
          <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/20 p-12 text-center h-80">
            <h3 className="mt-4 text-lg font-semibold text-muted-foreground">No images yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">Start by uploading your first image.</p>
          </div>
        )
      )}
    </div>
  );
}
