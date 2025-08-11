'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useParams, useRouter } from 'next/navigation';
import { Upload, Loader2, Building, Home, DollarSign, User, MapPin, X, File as FileIcon, Trash2, Archive } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { getDatabase, ref, update, get, remove as fbRemove, push as fbPush } from "firebase/database";
import { app } from '@/lib/firebase';
import type { Property, PropertyDocument, PropertyImage } from '@/types';
import { Skeleton } from './ui/skeleton';
import Image from 'next/image';
import Link from 'next/link';

const formSchema = z.object({
  // Identificação
  referenceCode: z.string().min(1, "A referência é obrigatória."),
  transactionType: z.enum(['venda', 'aluguel'], { required_error: "Selecione o tipo de transação." }),
  propertyType: z.enum(['terreno', 'casa', 'apartamento'], { required_error: "Selecione o tipo de imóvel." }),
  status: z.enum(['ativo', 'arquivado']).default('ativo'),
  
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
  files: z.instanceof(FileList).optional(),
});

type FormValues = z.infer<typeof formSchema>;

export function PropertyEditor() {
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [existingImages, setExistingImages] = useState<PropertyImage[]>([]);
  const [documents, setDocuments] = useState<PropertyDocument[]>([]);
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const { id: propertyId } = useParams() as { id: string };

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      status: 'ativo',
    },
  });

  useEffect(() => {
    if (!propertyId) return;

    const fetchProperty = async () => {
      const db = getDatabase(app);
      const propertyRef = ref(db, `properties/${propertyId}`);
      const snapshot = await get(propertyRef);
      if (snapshot.exists()) {
        const data = snapshot.val();
        form.reset({
          ...data,
          status: data.status || 'ativo',
          price: data.price ?? undefined,
          iptu: data.iptu ?? undefined,
          condoFee: data.condoFee ?? undefined,
          totalArea: data.totalArea ?? undefined,
          usefulArea: data.usefulArea ?? undefined,
          bedrooms: data.bedrooms ?? undefined,
          bathrooms: data.bathrooms ?? undefined,
          parkingSpaces: data.parkingSpaces ?? undefined,
          latitude: data.latitude ?? undefined,
          longitude: data.longitude ?? undefined,
          files: undefined,
        });
        setExistingImages(data.imageUrls || []);
        if (data.documents) {
            setDocuments(Object.keys(data.documents).map(key => ({ id: key, ...data.documents[key] })));
        } else {
            setDocuments([]);
        }
      } else {
         toast({ title: "Erro", description: "Imóvel não encontrado.", variant: "destructive" });
         router.push('/admin/imoveis');
      }
      setIsFetching(false);
    };

    fetchProperty();
  }, [propertyId, form, toast, router]);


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

    const response = await fetch(`https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/auto/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
       const errorData = await response.json();
       throw new Error(`Failed to upload file: ${errorData.error.message}`);
    }

    return response.json();
  };
  
  const handleRemoveImage = (imageToRemove: PropertyImage) => {
    // This just removes from the UI state. The actual deletion happens on form submit.
    setExistingImages(prev => prev.filter(img => img.url !== imageToRemove.url));
  };
  
  const handleDocumentUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;
    setIsUploadingDoc(true);

    try {
        for (const file of Array.from(files)) {
            const timestamp = Math.round(new Date().getTime() / 1000);
            const folder = `properties/${propertyId}/documents`;
            const { signature } = await getSignature({ timestamp, folder });
            const { secure_url, public_id } = await uploadToCloudinary(file, signature, timestamp, folder);

            const db = getDatabase(app);
            const documentsRef = ref(db, `properties/${propertyId}/documents`);
            const newDocData = { name: file.name, url: secure_url, public_id, createdAt: Date.now() };
            const newDocRef = await fbPush(documentsRef, newDocData);

            setDocuments(prev => [...prev, { id: newDocRef.key!, ...newDocData }]);
        }
        toast({ title: "Documento(s) enviado(s) com sucesso!" });
    } catch (error) {
        console.error("Error uploading document:", error);
        toast({ title: 'Erro de Upload', description: error instanceof Error ? error.message : 'Não foi possível enviar o documento.', variant: 'destructive' });
    } finally {
        setIsUploadingDoc(false);
        event.target.value = ""; // Reset file input
    }
  }

  const handleDocumentDelete = async (docToDelete: PropertyDocument) => {
     if (window.confirm('Tem certeza que deseja excluir este documento?')) {
        
        try {
            // Delete from Cloudinary
            const response = await fetch('/api/delete-resource', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ publicIds: [docToDelete.public_id] }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Falha ao deletar o documento do Cloudinary.');
            }

            // Delete from Firebase
            const db = getDatabase(app);
            const docRef = ref(db, `properties/${propertyId}/documents/${docToDelete.id}`);
            await fbRemove(docRef);

            setDocuments(prev => prev.filter(doc => doc.id !== docToDelete.id));
            toast({ title: 'Documento excluído.' });
        } catch (error) {
            console.error("Failed to delete document:", error);
            toast({ title: 'Erro', description: 'Não foi possível excluir o documento.', variant: 'destructive' });
        }
     }
  }


  const onSubmit = async (data: FormValues) => {
    const { files, ...propertyData } = data;
    setIsLoading(true);

    try {
        // 1. Get current property data to find out which images were removed from UI
        const db = getDatabase(app);
        const propertyRef = ref(db, `properties/${propertyId}`);
        const snapshot = await get(propertyRef);
        const currentData = snapshot.val() as Property;
        
        const imagesToRemove = currentData.imageUrls.filter(
            (img: PropertyImage) => !existingImages.some(exImg => exImg.url === img.url)
        );

        if (imagesToRemove.length > 0) {
            const publicIdsToRemove = imagesToRemove.map((img: PropertyImage) => img.public_id);
            const deleteResponse = await fetch('/api/delete-resource', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ publicIds: publicIdsToRemove }),
            });
            if (!deleteResponse.ok) {
                 console.warn("Could not delete some images from Cloudinary, proceeding with DB update.");
            }
        }
        
        // 2. Upload new images
        let newImageUrls: PropertyImage[] = [];
        if (files && files.length > 0) {
            const folder = `properties/${propertyId}/images`;
            for (const file of Array.from(files)) {
                if (!file.type.startsWith('image/')) {
                    toast({ title: "Arquivo Inválido", description: `O arquivo ${file.name} não é uma imagem.`, variant: "destructive" });
                    continue;
                }
                const timestamp = Math.round(new Date().getTime() / 1000);
                const { signature } = await getSignature({ timestamp, folder });
                const { secure_url, public_id } = await uploadToCloudinary(file, signature, timestamp, folder);
                newImageUrls.push({ url: secure_url, public_id });
            }
        }

        const finalImageUrls = [...existingImages, ...newImageUrls];

        if (finalImageUrls.length === 0) {
            toast({ title: 'Imagens Obrigatórias', description: 'O imóvel deve ter pelo menos uma imagem.', variant: 'destructive' });
            setIsLoading(false);
            return;
        }
      
        const sanitizedData = Object.entries(propertyData).reduce((acc, [key, value]) => {
            acc[key as keyof typeof propertyData] = value === '' || value === undefined ? null : value;
            return acc;
        }, {} as { [key: string]: any });

        const updatedPropertyData = {
            ...currentData,
            ...sanitizedData,
            imageUrls: finalImageUrls,
            name: `${propertyData.propertyType} em ${propertyData.neighborhood}`,
            location: `${propertyData.city}, ${propertyData.state}`,
            rooms: propertyData.bedrooms,
        };

        await update(propertyRef, updatedPropertyData);
      
        toast({
            title: "Imóvel Atualizado!",
            description: "As informações do imóvel foram salvas com sucesso.",
        });
        router.push('/admin/imoveis');

    } catch (error) {
      console.error('Error updating property:', error);
      toast({
        title: 'Erro ao Atualizar',
        description: error instanceof Error ? error.message : 'Não foi possível salvar as alterações.',
        variant: 'destructive',
      });
    } finally {
        setIsLoading(false);
    }
  };

  if (isFetching) {
    return <Card className="w-full max-w-4xl mx-auto"><CardContent className="p-6"><Skeleton className="h-[500px] w-full" /></CardContent></Card>
  }

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="text-center font-display text-3xl">Editar Imóvel</CardTitle>
        <CardDescription className="text-center">Modifique os campos abaixo e salve as alterações.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="space-y-4">
              <h3 className="text-xl font-semibold flex items-center gap-2 font-display"><Building className="h-5 w-5"/> Identificação do Imóvel</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 border rounded-lg">
                <FormField control={form.control} name="referenceCode" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Código/Referência</FormLabel>
                    <FormControl><Input placeholder="Ex: REF123" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}/>
                <FormField control={form.control} name="status" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="ativo">Ativo (Visível no site)</SelectItem>
                        <SelectItem value="arquivado">Arquivado (Oculto no site)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}/>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 border rounded-lg">
                <FormField control={form.control} name="transactionType" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de Transação</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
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
                    <Select onValueChange={field.onChange} value={field.value}>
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
            
            <div className="space-y-4 p-4 border rounded-lg">
                <h3 className="text-lg font-semibold font-display">Documentos do Imóvel</h3>
                 <div className="space-y-2">
                    <Input 
                        type="file"
                        multiple
                        className="h-auto py-2"
                        onChange={handleDocumentUpload}
                        disabled={isUploadingDoc}
                    />
                    {isUploadingDoc && <div className="flex items-center text-sm text-muted-foreground"><Loader2 className="mr-2 h-4 w-4 animate-spin" />Enviando documentos...</div>}
                </div>
                <div className="space-y-2">
                    {documents.map(doc => (
                        <div key={doc.id} className="flex items-center justify-between p-2 rounded-md border bg-muted/50">
                            <Link href={doc.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-primary hover:underline truncate">
                                <FileIcon className="h-4 w-4"/>
                                <span className="truncate">{doc.name}</span>
                            </Link>
                            <Button type="button" variant="ghost" size="icon" onClick={() => handleDocumentDelete(doc)} className="h-7 w-7">
                                <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                        </div>
                    ))}
                </div>
            </div>

            <div className="space-y-4 p-4 border rounded-lg">
                <h3 className="text-lg font-semibold font-display">Imagens Atuais</h3>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
                    {existingImages.map((img, index) => (
                        <div key={`${img.url}-${index}`} className="relative group">
                            <Image src={img.url} alt="Imagem do imóvel" width={150} height={150} className="rounded-md object-cover aspect-square" />
                            <Button 
                                type="button"
                                variant="destructive" 
                                size="icon" 
                                className="absolute -top-2 -right-2 h-7 w-7 rounded-full opacity-0 group-hover:opacity-100"
                                onClick={() => handleRemoveImage(img)}
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                    ))}
                </div>
            </div>

            <div className="space-y-2 p-4 border rounded-lg">
                <FormField
                control={form.control}
                name="files"
                render={({ field: { onChange, value, ...rest } }) => (
                    <FormItem>
                    <FormLabel>Adicionar Novas Imagens</FormLabel>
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
            
            <Button type="submit" disabled={isLoading || isUploadingDoc} size="lg" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-bold text-lg py-6 rounded-lg shadow-lg transition-transform transform hover:scale-105">
              {isLoading ? (
                <Loader2 className="mr-2 h-6 w-6 animate-spin" />
              ) : (
                <Upload className="mr-2 h-6 w-6" />
              )}
              {isLoading ? 'Salvando...' : 'Salvar Alterações'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
