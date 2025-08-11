'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Upload, Loader2, Building, Home, DollarSign, User, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { getDatabase, ref, push, serverTimestamp } from "firebase/database";
import { app } from '@/lib/firebase';
import type { Property, PropertyImage } from '@/types';
import Link from 'next/link';

const formSchema = z.object({
  // Identificação
  referenceCode: z.string().min(1, "A referência é obrigatória."),
  transactionType: z.enum(['venda', 'aluguel'], { required_error: "Selecione o tipo de transação." }),
  propertyType: z.enum(['terreno', 'casa', 'apartamento'], { required_error: "Selecione o tipo de imóvel." }),
  
  // Localização
  address: z.string().min(1, "O endereço é obrigatório."),
  neighborhood: z.string().min(1, "O bairro é obrigatório."),
  city: z.string().min(1, "A cidade é obrigatória."),
  state: z.string().min(2, "O estado é obrigatório.").max(2),
  zipCode: z.string().optional(),
  latitude: z.coerce.number().optional(),
  longitude: z.coerce.number().optional(),

  // Preços
  price: z.coerce.number().min(1, "O valor é obrigatório."),
  iptu: z.coerce.number().optional(),
  condoFee: z.coerce.number().optional(),

  // Características
  description: z.string().min(10, "A descrição deve ter pelo menos 10 caracteres."),
  totalArea: z.coerce.number().optional(),
  usefulArea: z.coerce.number().optional(),
  bedrooms: z.coerce.number().int().min(0, "O número de quartos não pode ser negativo."),
  bathrooms: z.coerce.number().int().min(1, "Pelo menos 1 banheiro é necessário."),
  parkingSpaces: z.coerce.number().int().optional(),

  // Contato
  realtorName: z.string().min(1, "O nome do corretor é obrigatório."),
  realtorPhone: z.string().min(1, "O telefone do corretor é obrigatório."),
  realtorEmail: z.string().email("Formato de e-mail inválido."),

  // Imagens
  files: z.instanceof(FileList).refine(files => files.length > 0, "Pelo menos uma imagem é obrigatória."),
});

type FormValues = z.infer<typeof formSchema>;

export function PropertyUploader() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      referenceCode: '',
      transactionType: undefined,
      propertyType: undefined,
      address: '',
      neighborhood: '',
      city: '',
      state: '',
      zipCode: '',
      price: undefined,
      bedrooms: undefined,
      bathrooms: undefined,
      description: '',
      files: undefined,
      realtorName: '',
      realtorEmail: '',
      realtorPhone: ''
    },
  });

  const getSignature = async (paramsToSign: object) => {
    const response = await fetch('/api/sign-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paramsToSign }),
    });
    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to get signature: ${errorText}`);
    }
    return response.json();
  }

  const uploadToCloudinary = async (file: File, signature: string, timestamp: number, folder: string): Promise<{secure_url: string, public_id: string}> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('signature', signature);
    formData.append('timestamp', timestamp.toString());
    formData.append('api_key', process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY!);
    formData.append('folder', folder);

    const response = await fetch(`https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
       const errorData = await response.json();
       console.error("Cloudinary upload failed:", errorData);
       throw new Error(`Failed to upload image to Cloudinary: ${errorData.error.message}`);
    }

    return response.json();
  };

  const onSubmit = async (data: FormValues) => {
    const { files, ...propertyData } = data;
    if (!files || files.length === 0) return;

    setIsLoading(true);

    try {
      const imageUrls: PropertyImage[] = [];
      const folder = `properties/${Date.now()}`; // Unique folder for this property upload

      for (const file of Array.from(files)) {
          if (!file.type.startsWith('image/')) {
            toast({
                title: "Invalid File Type",
                description: `O arquivo ${file.name} não é uma imagem.`,
                variant: "destructive",
            });
            continue;
          }

          const timestamp = Math.round(new Date().getTime() / 1000);
          const { signature } = await getSignature({ timestamp, folder });
          const { secure_url, public_id } = await uploadToCloudinary(file, signature, timestamp, folder);
          imageUrls.push({ url: secure_url, public_id });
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

      const sanitizedData = Object.entries(propertyData).reduce((acc, [key, value]) => {
        acc[key as keyof typeof propertyData] = value === '' || value === undefined ? null : value;
        return acc;
      }, {} as { [key: string]: any });
      
      const newProperty: Omit<Property, 'id' | 'createdAt'> & { createdAt: any } = {
        ...sanitizedData,
        imageUrls: imageUrls,
        createdAt: serverTimestamp(),
        // Support for old fields for compatibility
        name: `${propertyData.propertyType} em ${propertyData.neighborhood}`,
        location: `${propertyData.city}, ${propertyData.state}`,
        rooms: propertyData.bedrooms,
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
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="text-center font-display text-3xl">Adicionar Novo Imóvel</CardTitle>
        <CardDescription className="text-center">Preencha todos os campos para cadastrar uma nova propriedade.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

            {/* Identificação do Imóvel */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold flex items-center gap-2 font-display"><Building className="h-5 w-5"/> Identificação do Imóvel</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4 border rounded-lg">
                <FormField control={form.control} name="referenceCode" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Código/Referência</FormLabel>
                    <FormControl><Input placeholder="Ex: REF123" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}/>
                <FormField control={form.control} name="transactionType" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de Transação</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="venda">Venda</SelectItem>
                        <SelectItem value="aluguel">Aluguel</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}/>
                <FormField control={form.control} name="propertyType" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo do Imóvel</FormLabel>
                     <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="apartamento">Apartamento</SelectItem>
                        <SelectItem value="casa">Casa</SelectItem>
                        <SelectItem value="terreno">Terreno</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}/>
              </div>
            </div>

            {/* Localização */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold flex items-center gap-2 font-display"><MapPin className="h-5 w-5"/> Localização</h3>
              <div className="p-4 border rounded-lg space-y-4">
                <FormField control={form.control} name="address" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Endereço (Rua, Número)</FormLabel>
                    <FormControl><Input placeholder="Ex: Av. Brasil, 1234" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}/>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <FormField control={form.control} name="neighborhood" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bairro</FormLabel>
                      <FormControl><Input placeholder="Ex: Centro" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}/>
                  <FormField control={form.control} name="city" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cidade</FormLabel>
                      <FormControl><Input placeholder="Ex: São Paulo" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}/>
                  <FormField control={form.control} name="state" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Estado (UF)</FormLabel>
                      <FormControl><Input placeholder="Ex: SP" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}/>
                </div>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <FormField control={form.control} name="zipCode" render={({ field }) => (
                        <FormItem><FormLabel>CEP</FormLabel><FormControl><Input placeholder="Ex: 01000000" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField control={form.control} name="latitude" render={({ field }) => (
                        <FormItem><FormLabel>Latitude</FormLabel><FormControl><Input type="number" step="any" placeholder="Ex: -23.5505" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField control={form.control} name="longitude" render={({ field }) => (
                        <FormItem><FormLabel>Longitude</FormLabel><FormControl><Input type="number" step="any" placeholder="Ex: -46.6333" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
                    )}/>
                </div>
                <div className="space-y-2 pt-2">
                    <Button asChild variant="link" className="p-0 h-auto">
                        <Link href="https://www.google.com/maps" target="_blank">
                            <MapPin className="mr-2 h-4 w-4"/>
                            Encontrar Coordenadas no Google Maps
                        </Link>
                    </Button>
                    <p className="text-xs text-muted-foreground">
                        Dica: No Google Maps, procure o endereço, clique com o botão direito do mouse no local exato e o primeiro item que aparece no menu são as coordenadas. É só clicar nelas para copiar.
                    </p>
                </div>
              </div>
            </div>
            
            {/* Preços */}
            <div className="space-y-4">
                <h3 className="text-xl font-semibold flex items-center gap-2 font-display"><DollarSign className="h-5 w-5"/> Valores</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4 border rounded-lg">
                    <FormField control={form.control} name="price" render={({ field }) => (
                        <FormItem><FormLabel>Valor de Venda/Aluguel (R$)</FormLabel><FormControl><Input type="number" placeholder="Ex: 500000" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField control={form.control} name="condoFee" render={({ field }) => (
                        <FormItem><FormLabel>Condomínio (R$)</FormLabel><FormControl><Input type="number" placeholder="Ex: 500" {...field} value={field.value ?? ''}/></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField control={form.control} name="iptu" render={({ field }) => (
                        <FormItem><FormLabel>IPTU (R$)</FormLabel><FormControl><Input type="number" placeholder="Ex: 150" {...field} value={field.value ?? ''}/></FormControl><FormMessage /></FormItem>
                    )}/>
                </div>
            </div>

            {/* Características e Descrição */}
            <div className="space-y-4">
                <h3 className="text-xl font-semibold flex items-center gap-2 font-display"><Home className="h-5 w-5"/> Características</h3>
                <div className="p-4 border rounded-lg space-y-4">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField control={form.control} name="totalArea" render={({ field }) => (
                            <FormItem><FormLabel>Área Total (m²)</FormLabel><FormControl><Input type="number" placeholder="Ex: 120" {...field} value={field.value ?? ''}/></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="usefulArea" render={({ field }) => (
                            <FormItem><FormLabel>Área Útil (m²)</FormLabel><FormControl><Input type="number" placeholder="Ex: 90" {...field} value={field.value ?? ''}/></FormControl><FormMessage /></FormItem>
                        )}/>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <FormField control={form.control} name="bedrooms" render={({ field }) => (
                            <FormItem><FormLabel>Dormitórios</FormLabel><FormControl><Input type="number" min="0" placeholder="Ex: 3" {...field} value={field.value ?? ''}/></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="bathrooms" render={({ field }) => (
                            <FormItem><FormLabel>Banheiros</FormLabel><FormControl><Input type="number" min="1" placeholder="Ex: 2" {...field} value={field.value ?? ''}/></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="parkingSpaces" render={({ field }) => (
                            <FormItem><FormLabel>Vagas de Garagem</FormLabel><FormControl><Input type="number" min="0" placeholder="Ex: 2" {...field} value={field.value ?? ''}/></FormControl><FormMessage /></FormItem>
                        )}/>
                    </div>
                     <FormField control={form.control} name="description" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Descrição do Imóvel</FormLabel>
                          <FormControl><Textarea rows={5} placeholder="Descreva os detalhes do imóvel, diferenciais, etc..." {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}/>
                </div>
            </div>

             {/* Informações de Contato */}
            <div className="space-y-4">
                <h3 className="text-xl font-semibold flex items-center gap-2 font-display"><User className="h-5 w-5"/> Contato Responsável</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4 border rounded-lg">
                    <FormField control={form.control} name="realtorName" render={({ field }) => (
                        <FormItem><FormLabel>Nome do Corretor</FormLabel><FormControl><Input placeholder="Ex: João Silva" {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                     <FormField control={form.control} name="realtorEmail" render={({ field }) => (
                        <FormItem><FormLabel>Email de Contato</FormLabel><FormControl><Input type="email" placeholder="Ex: contato@imobiliaria.com" {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField control={form.control} name="realtorPhone" render={({ field }) => (
                        <FormItem><FormLabel>Telefone de Contato</FormLabel><FormControl><Input placeholder="Ex: (11) 99999-8888" {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                </div>
            </div>

            {/* Upload de Imagens */}
            <div className="space-y-2 p-4 border rounded-lg">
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
                        className="h-auto py-2"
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
            </div>
            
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
