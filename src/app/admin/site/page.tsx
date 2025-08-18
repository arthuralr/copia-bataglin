'use client';

import { useState, useEffect, useRef } from 'react';
import { getDatabase, ref, onValue, set, push, remove as fbRemove, get } from 'firebase/database';
import { app } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save, Upload, Trash2, Instagram, MessageCircle, Facebook, Eye, Linkedin } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import type { PropertyImage as TPropertyImage } from '@/types';


interface CarouselImage {
    url: string;
    source: 'property' | 'custom';
    id: string; 
}

interface SiteContacts {
    instagram: string;
    whatsapp: string;
    facebook: string;
    linkedin: string;
}


export default function ManageSitePage() {
  // Carousel States
  const [allImages, setAllImages] = useState<CarouselImage[]>([]);
  const [selectedImages, setSelectedImages] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Contacts States
  const [contacts, setContacts] = useState<SiteContacts>({ 
    instagram: 'https://www.instagram.com/paulo.bataglin_assessoria/', 
    whatsapp: 'https://wa.me/5551985632393', 
    facebook: 'https://www.facebook.com/paulobataglinconsultoriamobiliaria', 
    linkedin: 'https://www.linkedin.com/in/paulo-bataglin-8a1928152/?originalSubdomain=br' 
  });
  const [savingContacts, setSavingContacts] = useState(false);

  const { toast } = useToast();
  
  const getImageUrl = (img: string | TPropertyImage): string => {
    if (typeof img === 'string') {
        return img;
    }
    return img.url;
  }


  // Effect for Carousel data
  useEffect(() => {
    const db = getDatabase(app);
    const propertiesRef = ref(db, 'properties');
    const carouselRef = ref(db, 'homepageCarouselImages');
    const customImagesRef = ref(db, 'carouselCustomImages');
    const contactsRef = ref(db, 'siteSettings/contacts');

    const unsubs: (()=>void)[] = [];

    unsubs.push(onValue(propertiesRef, (snapshot) => {
      const data = snapshot.val();
      const propertyImages: CarouselImage[] = [];
      if (data) {
        Object.keys(data).forEach((key) => {
           if (data[key].imageUrls && Array.isArray(data[key].imageUrls)) {
                data[key].imageUrls.forEach((img: string | TPropertyImage) => {
                    const url = getImageUrl(img);
                    propertyImages.push({ url: url, source: 'property', id: url });
                });
           }
        });
      }
       setAllImages(prev => [...propertyImages, ...prev.filter(img => img.source !== 'property')]);
    }));
    
    unsubs.push(onValue(customImagesRef, (snapshot) => {
        const data = snapshot.val();
        const customImages: CarouselImage[] = [];
        if (data) {
            Object.keys(data).forEach(key => {
                customImages.push({ url: data[key].url, source: 'custom', id: key });
            });
        }
        setAllImages(prev => [...customImages, ...prev.filter(img => img.source !== 'custom')]);
        setLoading(false);
    }));

    unsubs.push(onValue(carouselRef, (snapshot) => {
      const data = snapshot.val();
      if (data && Array.isArray(data)) {
        setSelectedImages(new Set(data));
      }
    }));
    
    // Fetch contacts and merge with defaults
    get(contactsRef).then((snapshot) => {
        if (snapshot.exists()) {
            setContacts(prev => ({ ...prev, ...snapshot.val() }));
        }
    });

    return () => {
        unsubs.forEach(unsub => unsub());
    }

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

  const handleSaveCarouselChanges = async () => {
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

  const handleSaveContactChanges = async () => {
    setSavingContacts(true);
    const db = getDatabase(app);
    const contactsRef = ref(db, 'siteSettings/contacts');
    try {
      await set(contactsRef, contacts);
      toast({
        title: 'Sucesso!',
        description: 'As informações de contato foram atualizadas.',
      });
    } catch (error) {
       console.error('Failed to save contacts:', error);
       toast({
        title: 'Erro',
        description: 'Não foi possível salvar as informações de contato.',
        variant: 'destructive',
      });
    } finally {
        setSavingContacts(false);
    }
  };

  const handleContactChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setContacts(prev => ({...prev, [name]: value }));
  };


  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files;
      if (!files || files.length === 0) return;

      setUploading(true);

      const getSignature = async (paramsToSign: object) => {
        const response = await fetch('/api/sign-image', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ paramsToSign }),
        });
        if (!response.ok) {
            throw new Error('Failed to get signature');
        }
        return response.json();
      }

      const uploadToCloudinary = async (file: File, signature: string, timestamp: number): Promise<string> => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('signature', signature);
        formData.append('timestamp', timestamp.toString());
        formData.append('api_key', process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY!);

        const response = await fetch(`https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`, {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(`Failed to upload image: ${errorData.error.message}`);
        }

        const data = await response.json();
        return data.secure_url;
      };

      try {
          for (const file of Array.from(files)) {
              if (!file.type.startsWith('image/')) {
                  toast({ title: "Arquivo Inválido", description: `O arquivo ${file.name} não é uma imagem.`, variant: "destructive" });
                  continue;
              }
              const timestamp = Math.round((new Date).getTime()/1000);
              const { signature } = await getSignature({ timestamp });
              const cloudinaryUrl = await uploadToCloudinary(file, signature, timestamp);
              
              const db = getDatabase(app);
              const customImagesRef = ref(db, 'carouselCustomImages');
              await push(customImagesRef, { url: cloudinaryUrl, createdAt: Date.now() });
          }
           toast({ title: "Upload Concluído", description: "As novas imagens foram adicionadas." });
           if(fileInputRef.current) fileInputRef.current.value = ""; 

      } catch (error) {
          console.error("Error uploading carousel image:", error);
          toast({ title: 'Erro de Upload', description: error instanceof Error ? error.message : 'Não foi possível enviar a imagem.', variant: 'destructive' });
      } finally {
          setUploading(false);
      }
  }
  
  const handleDeleteCustomImage = async (image: CarouselImage) => {
    if (window.confirm('Tem certeza que deseja excluir esta imagem personalizada?')) {
        const db = getDatabase(app);
        const imageRef = ref(db, `carouselCustomImages/${image.id}`);
        try {
            await fbRemove(imageRef);
            // Also remove from selection if it was selected
            if (selectedImages.has(image.url)) {
                const newSelection = new Set(selectedImages);
                newSelection.delete(image.url);
                setSelectedImages(newSelection);
                const carouselRef = ref(db, 'homepageCarouselImages');
                await set(carouselRef, Array.from(newSelection));
            }
            toast({ title: 'Sucesso', description: 'Imagem personalizada removida.' });
        } catch (error) {
            console.error('Failed to delete custom image:', error);
            toast({ title: 'Erro', description: 'Não foi possível remover a imagem.', variant: 'destructive' });
        }
    }
  }


  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
        <h1 className="text-lg font-semibold md:text-2xl">Configurações do Site</h1>
        <Button asChild>
            <Link href="/portal" target="_blank">
                <Eye className="mr-2 h-4 w-4" />
                Ver Site
            </Link>
        </Button>
      </div>
      
      <Tabs defaultValue="carousel">
        <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="carousel">Carrossel</TabsTrigger>
            <TabsTrigger value="contacts">Contatos</TabsTrigger>
        </TabsList>
        <TabsContent value="carousel">
            <Card>
                <CardHeader>
                    <div className='flex justify-between items-start'>
                        <div>
                            <CardTitle>Gerenciar Carrossel da Página Inicial</CardTitle>
                            <CardDescription>
                                Selecione as imagens para o carrossel. Você pode usar imagens de imóveis ou fazer upload de imagens personalizadas.
                            </CardDescription>
                        </div>
                        <Button onClick={handleSaveCarouselChanges} disabled={saving || uploading}>
                          {saving ? <Loader2 className="mr-2 animate-spin" /> : <Save className="mr-2"/>}
                          {saving ? 'Salvando...' : 'Salvar Carrossel'}
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div>
                        <h3 className="font-semibold text-sm mb-2">Adicionar Imagens Personalizadas</h3>
                        <div className="flex items-center gap-4">
                            <Input 
                                ref={fileInputRef}
                                type="file" 
                                accept="image/*"
                                multiple
                                className="max-w-xs"
                                onChange={handleFileUpload}
                                disabled={uploading}
                            />
                            {uploading && <Loader2 className="animate-spin text-primary" />}
                        </div>
                    </div>
                    
                    <div>
                        <h3 className="font-semibold text-sm mb-2">Selecionar Imagens</h3>
                        {loading ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                {[...Array(10)].map((_, i) => <Skeleton key={i} className="h-40 w-full" />)}
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                {allImages.map((image) => (
                                <div key={image.url} className="relative group">
                                    <label htmlFor={image.url} className="cursor-pointer">
                                    <Image
                                        src={image.url}
                                        alt="Imagem para carrossel"
                                        width={300}
                                        height={300}
                                        className={`w-full h-40 object-cover rounded-lg transition-all ${
                                        selectedImages.has(image.url) ? 'ring-4 ring-primary ring-offset-2' : 'ring-1 ring-border'
                                        }`}
                                    />
                                    <div
                                        className={`absolute inset-0 bg-black/50 flex items-center justify-center transition-opacity rounded-lg ${
                                        selectedImages.has(image.url) ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                                        }`}
                                    >
                                        <Checkbox
                                        id={image.url}
                                        checked={selectedImages.has(image.url)}
                                        onCheckedChange={() => handleSelectImage(image.url)}
                                        className="h-6 w-6 border-white data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                                        />
                                    </div>
                                    </label>
                                    {image.source === 'custom' && (
                                        <Button 
                                            variant="destructive" 
                                            size="icon" 
                                            className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100"
                                            onClick={() => handleDeleteCustomImage(image)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>
                                ))}
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="contacts">
            <Card>
                <CardHeader>
                    <div className='flex justify-between items-start'>
                        <div>
                            <CardTitle>Gerenciar Informações de Contato</CardTitle>
                            <CardDescription>
                                Insira os links para suas redes sociais e contatos que serão exibidos no site.
                            </CardDescription>
                        </div>
                         <Button onClick={handleSaveContactChanges} disabled={savingContacts}>
                            {savingContacts ? <Loader2 className="mr-2 animate-spin" /> : <Save className="mr-2"/>}
                            {savingContacts ? 'Salvando...' : 'Salvar Contatos'}
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="whatsapp" className='flex items-center gap-2'><MessageCircle className='h-4 w-4'/>WhatsApp</Label>
                        <Input id="whatsapp" name="whatsapp" placeholder="https://wa.me/5511999998888" value={contacts.whatsapp} onChange={handleContactChange} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="instagram" className='flex items-center gap-2'><Instagram className='h-4 w-4'/>Instagram</Label>
                        <Input id="instagram" name="instagram" placeholder="https://instagram.com/seu_usuario" value={contacts.instagram} onChange={handleContactChange} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="facebook" className='flex items-center gap-2'><Facebook className='h-4 w-4'/>Facebook</Label>
                        <Input id="facebook" name="facebook" placeholder="https://facebook.com/sua_pagina" value={contacts.facebook} onChange={handleContactChange} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="linkedin" className='flex items-center gap-2'><Linkedin className='h-4 w-4'/>LinkedIn</Label>
                        <Input id="linkedin" name="linkedin" placeholder="https://linkedin.com/in/seu_usuario" value={contacts.linkedin} onChange={handleContactChange} />
                    </div>
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
