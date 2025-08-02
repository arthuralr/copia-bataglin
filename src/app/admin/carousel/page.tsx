'use client';

import { useState, useEffect } from 'react';
import { getDatabase, ref, onValue, set } from 'firebase/database';
import { app } from '@/lib/firebase';
import type { Property } from '@/types';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ArrowLeft, Save } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';

export default function ManageCarouselPage() {
  const [allImages, setAllImages] = useState<{ url: string; propertyId: string }[]>([]);
  const [selectedImages, setSelectedImages] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const db = getDatabase(app);
    const propertiesRef = ref(db, 'properties');
    const carouselRef = ref(db, 'homepageCarouselImages');

    // Fetch all properties to get all images
    onValue(propertiesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const images = Object.keys(data).flatMap((key) =>
          data[key].imageUrls.map((url: string) => ({ url, propertyId: key }))
        );
        setAllImages(images);
      }
      setLoading(false);
    });

    // Fetch currently selected carousel images
    onValue(carouselRef, (snapshot) => {
      const data = snapshot.val();
      if (data && Array.isArray(data)) {
        setSelectedImages(new Set(data));
      }
    });
  }, []);

  const handleSelectImage = (url: string) => {
    setSelectedImages((prev) => {
      const newSelection = new Set(prev);
      if (newSelection.has(url)) {
        newSelection.delete(url);
      } else {
        newSelection.add(url);
      }
      return newSelection;
    });
  };

  const handleSaveChanges = async () => {
    setSaving(true);
    const db = getDatabase(app);
    const carouselRef = ref(db, 'homepageCarouselImages');
    try {
      await set(carouselRef, Array.from(selectedImages));
      toast({
        title: 'Sucesso!',
        description: 'As imagens do carrossel da página inicial foram atualizadas.',
      });
    } catch (error) {
      console.error('Failed to save carousel images:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível salvar as alterações. Tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };
  
  if (loading) {
    return (
        <div className="container mx-auto p-4">
            <Skeleton className="h-10 w-48 mb-4" />
            <Skeleton className="h-8 w-32 mb-8" />
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {[...Array(10)].map((_, i) => <Skeleton key={i} className="h-40 w-full" />)}
            </div>
        </div>
    )
  }

  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold font-headline">Gerenciar Carrossel</h1>
          <p className="text-muted-foreground">Selecione as imagens para exibir no carrossel da página inicial.</p>
        </div>
        <div className="flex items-center gap-4">
            <Button asChild variant="outline">
                <Link href="/admin">
                    <ArrowLeft className="mr-2"/>
                    Voltar
                </Link>
            </Button>
            <Button onClick={handleSaveChanges} disabled={saving}>
              {saving ? <Loader2 className="mr-2 animate-spin" /> : <Save className="mr-2"/>}
              {saving ? 'Salvando...' : 'Salvar Alterações'}
            </Button>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {allImages.map(({ url, propertyId }) => (
          <div key={url} className="relative group">
            <label htmlFor={url} className="cursor-pointer">
              <Image
                src={url}
                alt="Imagem de imóvel"
                width={300}
                height={300}
                className={`w-full h-40 object-cover rounded-lg transition-all ${
                  selectedImages.has(url) ? 'ring-4 ring-primary ring-offset-2' : 'ring-1 ring-border'
                }`}
              />
              <div
                className={`absolute inset-0 bg-black/50 flex items-center justify-center transition-opacity rounded-lg ${
                  selectedImages.has(url) ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                }`}
              >
                <Checkbox
                  id={url}
                  checked={selectedImages.has(url)}
                  onCheckedChange={() => handleSelectImage(url)}
                  className="h-6 w-6 border-white data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
              </div>
            </label>
          </div>
        ))}
      </div>
    </div>
  );
}
