'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Upload, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { getDatabase, ref, push, serverTimestamp } from "firebase/database";
import { app } from '@/lib/firebase';
import type { Property } from '@/types';

const formSchema = z.object({
  name: z.string().min(1, { message: "O nome é obrigatório." }),
  location: z.string().min(1, { message: "A localização é obrigatória." }),
  price: z.coerce.number().min(1, { message: "O preço deve ser positivo." }),
  rooms: z.coerce.number().min(1, { message: "Pelo menos 1 cômodo é necessário." }),
  description: z.string().min(10, { message: "A descrição deve ter pelo menos 10 caracteres." }),
  files: z.instanceof(FileList).refine(files => files.length > 0, "Pelo menos uma imagem é obrigatória."),
});

type FormValues = z.infer<typeof formSchema>;

export function PropertyUploader() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      location: '',
      price: undefined,
      rooms: undefined,
      description: '',
      files: undefined,
    },
  });

  const getSignature = async () => {
    const response = await fetch('/api/sign-image');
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
       console.error("Cloudinary upload failed:", errorData);
       throw new Error(`Failed to upload image to Cloudinary: ${errorData.error.message}`);
    }

    const data = await response.json();
    return data.secure_url;
  };

  const onSubmit = async (data: FormValues) => {
    const { files } = data;
    if (!files || files.length === 0) return;

    setIsLoading(true);

    try {
      const imageUrls: string[] = [];
      for (const file of Array.from(files)) {
          if (!file.type.startsWith('image/')) {
            toast({
                title: "Invalid File Type",
                description: `O arquivo ${file.name} não é uma imagem.`,
                variant: "destructive",
            });
            continue;
          }
          const { signature, timestamp } = await getSignature();
          const cloudinaryUrl = await uploadToCloudinary(file, signature, timestamp);
          imageUrls.push(cloudinaryUrl);
      }

      if(imageUrls.length === 0) {
        toast({
          title: 'Nenhuma imagem válida',
          description: 'Nenhuma imagem foi enviada com sucesso.',
          variant: 'destructive',
        });
        setIsLoading(false);
        return;
      }
      
      const db = getDatabase(app);
      const propertiesRef = ref(db, 'properties');
      
      const newProperty: Omit<Property, 'id' | 'createdAt'> & { createdAt: any } = {
        name: data.name,
        location: data.location,
        rooms: data.rooms,
        price: data.price,
        description: data.description,
        imageUrls: imageUrls,
        createdAt: serverTimestamp()
      };

      await push(propertiesRef, newProperty);
      
      toast({
          title: "Imóvel Adicionado!",
          description: "Seu novo imóvel está na galeria.",
      });
      form.reset();

    } catch (error) {
      console.error('Error uploading image:', error);
      toast({
        title: 'Upload Error',
        description: error instanceof Error ? error.message : 'Could not upload the image.',
        variant: 'destructive',
      });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="text-center font-headline text-2xl">Adicionar Novo Imóvel</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome do Imóvel</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Casa de Praia Aconchegante" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Localização</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Florianópolis, SC" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Preço (R$)</FormLabel>
                    <FormControl>
                        <Input type="number" min="0" placeholder="Ex: 500000" {...field} value={field.value ?? ''} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="rooms"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Número de Cômodos</FormLabel>
                    <FormControl>
                        <Input type="number" min="1" {...field} value={field.value ?? ''}/>
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição do Imóvel</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Descreva os detalhes do imóvel..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="files"
              render={({ field: { onChange, value, ...rest } }) => (
                  <FormItem>
                  <FormLabel>Imagens do Imóvel</FormLabel>
                  <FormControl>
                    <Input 
                      type="file" 
                      accept="image/*"
                      multiple
                      onChange={(e) => {
                        onChange(e.target.files);
                      }}
                      {...rest}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <Button type="submit" disabled={isLoading} size="lg" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-bold text-lg py-6 rounded-lg shadow-lg transition-transform transform hover:scale-105">
              {isLoading ? (
                <Loader2 className="mr-2 h-6 w-6 animate-spin" />
              ) : (
                <Upload className="mr-2 h-6 w-6" />
              )}
              {isLoading ? 'Enviando...' : 'Adicionar Imóvel'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
