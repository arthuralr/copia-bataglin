'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useParams, useRouter } from 'next/navigation';
import { Loader2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { getDatabase, ref, push, update, get, serverTimestamp } from "firebase/database";
import { app } from '@/lib/firebase';
import { Skeleton } from './ui/skeleton';
import type { Client } from '@/types';

const formSchema = z.object({
  name: z.string().min(2, "O nome deve ter pelo menos 2 caracteres."),
  email: z.string().email("Formato de e-mail inválido."),
  phone: z.string().min(8, "O telefone é obrigatório."),
  birthDate: z.string().optional(),
  interestType: z.enum(['', 'casa', 'apartamento', 'terreno']).optional(),
  interestBedrooms: z.coerce.number().optional(),
  interestArea: z.coerce.number().optional(),
  interestMinPrice: z.coerce.number().optional(),
  interestMaxPrice: z.coerce.number().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface ClientFormProps {
    client?: Client;
    onFinished?: () => void;
}

export function ClientForm({ client, onFinished }: ClientFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const { toast } = useToast();
  const router = useRouter();
  const { id: clientIdFromParams } = useParams() as { id: string };
  const clientId = client?.id || clientIdFromParams;
  const isEditing = !!clientId;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        name: '',
        email: '',
        phone: '',
        birthDate: '',
        interestType: '',
        interestBedrooms: undefined,
        interestArea: undefined,
        interestMinPrice: undefined,
        interestMaxPrice: undefined,
    },
  });

  const watchedInterestType = form.watch('interestType');

  useEffect(() => {
    const loadClientData = (data: Client) => {
        form.reset({
            ...data,
            birthDate: data.birthDate || '',
            interestType: data.interestType || '',
            interestBedrooms: data.interestBedrooms ?? undefined,
            interestArea: data.interestArea ?? undefined,
            interestMinPrice: data.interestMinPrice ?? undefined,
            interestMaxPrice: data.interestMaxPrice ?? undefined,
        });
    };

    if (client) {
        loadClientData(client);
        setIsFetching(false);
    } else if (isEditing) {
      const db = getDatabase(app);
      const clientRef = ref(db, `clients/${clientId}`);
      get(clientRef).then((snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.val();
          loadClientData(data);
        } else {
           toast({ title: "Erro", description: "Cliente não encontrado.", variant: "destructive" });
           router.push('/admin/clientes');
        }
        setIsFetching(false);
      });
    } else {
        setIsFetching(false);
    }
  }, [clientId, client, form, toast, router, isEditing]);


  const onSubmit = async (data: FormValues) => {
    setIsLoading(true);
    const db = getDatabase(app);

    try {
        const clientData: { [key: string]: any } = { ...data };

        // Convert undefined or empty strings to null for Firebase
        Object.keys(clientData).forEach(key => {
            if (clientData[key] === undefined || clientData[key] === '') {
                clientData[key] = null;
            }
        });
        
        // Specific logic for interest type
        if (clientData.interestType === 'terreno') {
            clientData.interestBedrooms = null;
        }

        if (isEditing) {
            const clientRef = ref(db, `clients/${clientId}`);
            await update(clientRef, clientData);
            toast({ title: "Cliente Atualizado!", description: "As informações do cliente foram salvas." });
        } else {
            const clientsRef = ref(db, 'clients');
            const newClient = { ...clientData, createdAt: serverTimestamp(), lead: false, pipelineStatus: 'novo-lead' };
            await push(clientsRef, newClient);
            toast({ title: "Cliente Adicionado!", description: "O novo cliente foi cadastrado." });
        }

        if (onFinished) {
            onFinished();
        } else {
            router.push('/admin/clientes');
        }

    } catch (error) {
        console.error('Error saving client:', error);
        toast({ title: 'Erro ao Salvar', description: 'Não foi possível salvar os dados do cliente.', variant: 'destructive' });
    } finally {
        setIsLoading(false);
    }
  };

  if (isFetching) {
    return <Card className="w-full max-w-2xl mx-auto"><CardContent className="p-6"><Skeleton className="h-[300px] w-full" /></CardContent></Card>
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{isEditing ? 'Editar Cliente' : 'Adicionar Cliente'}</CardTitle>
        <CardDescription>Preencha os dados abaixo.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            
            <FormField control={form.control} name="name" render={({ field }) => (
              <FormItem><FormLabel>Nome Completo</FormLabel><FormControl><Input placeholder="Ex: José da Silva" {...field} /></FormControl><FormMessage /></FormItem>
            )}/>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField control={form.control} name="email" render={({ field }) => (
                    <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" placeholder="Ex: jose.silva@email.com" {...field} /></FormControl><FormMessage /></FormItem>
                )}/>
                <FormField control={form.control} name="phone" render={({ field }) => (
                    <FormItem><FormLabel>Telefone</FormLabel><FormControl><Input placeholder="Ex: (11) 98765-4321" {...field} /></FormControl><FormMessage /></FormItem>
                )}/>
            </div>
             <FormField control={form.control} name="birthDate" render={({ field }) => (
              <FormItem><FormLabel>Data de Nascimento</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
            )}/>

            <div>
                <h3 className="text-lg font-medium mb-2">Preferências de Imóvel (Opcional)</h3>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4 border rounded-lg">
                    <FormField control={form.control} name="interestType" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Tipo de Imóvel</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value ?? ''}>
                            <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="casa">Casa</SelectItem>
                                <SelectItem value="apartamento">Apartamento</SelectItem>
                                <SelectItem value="terreno">Terreno</SelectItem>
                            </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}/>

                    { (watchedInterestType === 'casa' || watchedInterestType === 'apartamento') && (
                        <FormField control={form.control} name="interestBedrooms" render={({ field }) => (
                            <FormItem><FormLabel>Dormitórios</FormLabel><FormControl><Input type="number" placeholder="Ex: 3" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
                        )}/>
                    )}

                    <FormField control={form.control} name="interestArea" render={({ field }) => (
                        <FormItem><FormLabel>Área (m²)</FormLabel><FormControl><Input type="number" placeholder="Ex: 120" {...field} value={field.value ?? ''}/></FormControl><FormMessage /></FormItem>
                    )}/>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 mt-4 border rounded-lg">
                    <FormField control={form.control} name="interestMinPrice" render={({ field }) => (
                        <FormItem><FormLabel>Preço Mínimo (R$)</FormLabel><FormControl><Input type="number" placeholder="Ex: 300000" {...field} value={field.value ?? ''}/></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField control={form.control} name="interestMaxPrice" render={({ field }) => (
                        <FormItem><FormLabel>Preço Máximo (R$)</FormLabel><FormControl><Input type="number" placeholder="Ex: 500000" {...field} value={field.value ?? ''}/></FormControl><FormMessage /></FormItem>
                    )}/>
                 </div>
            </div>
            
            <Button type="submit" disabled={isLoading} size="lg" className="w-full">
              {isLoading ? ( <Loader2 className="mr-2 h-5 w-5 animate-spin" />) : (<Save className="mr-2 h-5 w-5" />)}
              {isLoading ? 'Salvando...' : 'Salvar Cliente'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
