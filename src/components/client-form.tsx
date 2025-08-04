'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useParams, useRouter } from 'next/navigation';
import { Loader2, Save, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { getDatabase, ref, push, update, get, serverTimestamp } from "firebase/database";
import { app } from '@/lib/firebase';
import type { Client, Property } from '@/types';
import { Skeleton } from './ui/skeleton';

const formSchema = z.object({
  name: z.string().min(2, "O nome deve ter pelo menos 2 caracteres."),
  email: z.string().email("Formato de e-mail inválido."),
  phone: z.string().min(8, "O telefone é obrigatório."),
  propertyId: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export function ClientForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [properties, setProperties] = useState<Property[]>([]);
  const { toast } = useToast();
  const params = useParams();
  const router = useRouter();
  const clientId = params.id as string;
  const isEditing = !!clientId;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        name: '',
        email: '',
        phone: '',
        propertyId: ''
    },
  });

  useEffect(() => {
    const db = getDatabase(app);
    const propertiesRef = ref(db, 'properties');

    // Fetch properties for the select dropdown
    get(propertiesRef).then((snapshot) => {
        if (snapshot.exists()) {
            const data = snapshot.val();
            const propertyList = Object.keys(data).map(key => ({ id: key, ...data[key] }));
            setProperties(propertyList);
        }
    });

    // If editing, fetch client data
    if (isEditing) {
      const clientRef = ref(db, `clients/${clientId}`);
      get(clientRef).then((snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.val();
          form.reset({
            ...data,
            propertyId: data.propertyId || ''
          });
        } else {
           toast({ title: "Erro", description: "Cliente não encontrado.", variant: "destructive" });
           router.push('/admin/clientes');
        }
        setIsFetching(false);
      });
    } else {
        setIsFetching(false);
    }
  }, [clientId, form, toast, router, isEditing]);


  const onSubmit = async (data: FormValues) => {
    setIsLoading(true);
    const db = getDatabase(app);

    try {
        if (isEditing) {
            const clientRef = ref(db, `clients/${clientId}`);
            await update(clientRef, data);
            toast({ title: "Cliente Atualizado!", description: "As informações do cliente foram salvas." });
        } else {
            const clientsRef = ref(db, 'clients');
            const newClient = { ...data, createdAt: serverTimestamp() };
            await push(clientsRef, newClient);
            toast({ title: "Cliente Adicionado!", description: "O novo cliente foi cadastrado." });
        }
        router.push('/admin/clientes');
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

            <FormField control={form.control} name="propertyId" render={({ field }) => (
              <FormItem>
                <FormLabel>Imóvel de Interesse (Opcional)</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                        <SelectValue placeholder="Nenhum" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {properties.map(prop => (
                        <SelectItem key={prop.id} value={prop.id}>
                            {prop.referenceCode} - {prop.propertyType} em {prop.city}
                        </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}/>
            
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
