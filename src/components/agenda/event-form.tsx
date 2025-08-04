'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { getDatabase, ref, push, update, get } from "firebase/database";
import { app } from '@/lib/firebase';
import type { Event, Client, Property } from '@/types';

const formSchema = z.object({
  title: z.string().min(1, "O título é obrigatório."),
  eventType: z.enum(['reuniao', 'visita', 'ligacao', 'follow-up', 'assinatura']),
  clientId: z.string().optional(),
  propertyId: z.string().optional(),
  start: z.string().refine((val) => !isNaN(Date.parse(val)), "Data/Hora de início inválida."),
  end: z.string().refine((val) => !isNaN(Date.parse(val)), "Data/Hora de fim inválida."),
  location: z.string().optional(),
  description: z.string().optional(),
  priority: z.enum(['baixa', 'media', 'alta']).default('media'),
});

type FormValues = z.infer<typeof formSchema>;

interface EventFormProps {
    event?: Partial<Event>;
    onFinished: () => void;
}

export function EventForm({ event, onFinished }: EventFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [clients, setClients] = useState<Client[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const { toast } = useToast();
  const isEditing = !!event?.id;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      eventType: 'reuniao',
      clientId: '',
      propertyId: '',
      start: '',
      end: '',
      location: '',
      description: '',
      priority: 'media',
    },
  });
  
  // Effect to populate form when editing or creating
  useEffect(() => {
     if (event) {
        // Helper to format date to yyyy-MM-ddThh:mm which is required by datetime-local input
        const formatForInput = (dateString: string | undefined) => {
            if (!dateString) return '';
            const d = new Date(dateString);
            if (isNaN(d.getTime())) return '';
            // Adjust for timezone offset before slicing
            const tzoffset = d.getTimezoneOffset() * 60000;
            const localISOTime = (new Date(d.getTime() - tzoffset)).toISOString().slice(0, 16);
            return localISOTime;
        }

        form.reset({
          title: event.title || '',
          eventType: event.eventType || 'reuniao',
          clientId: event.clientId || '',
          propertyId: event.propertyId || '',
          start: formatForInput(event.start),
          end: formatForInput(event.end),
          location: event.location || '',
          description: event.description || '',
          priority: event.priority || 'media',
        });
     }
  }, [event, form]);


  useEffect(() => {
    const db = getDatabase(app);
    const clientsRef = ref(db, 'clients');
    const propertiesRef = ref(db, 'properties');

    get(clientsRef).then(snapshot => {
        if(snapshot.exists()) {
            const data = snapshot.val();
            const clientList = Object.keys(data).map(key => ({ ...data[key], id: key }));
            setClients(clientList);
        }
    });
    get(propertiesRef).then(snapshot => {
        if(snapshot.exists()) {
            const data = snapshot.val();
            const propertyList = Object.keys(data).map(key => ({ ...data[key], id: key }));
            setProperties(propertyList);
        }
    });
  }, []);



  const onSubmit = async (data: FormValues) => {
    setIsLoading(true);
    const db = getDatabase(app);

    const eventData = {
        ...data,
        start: new Date(data.start).toISOString(),
        end: new Date(data.end).toISOString(),
    };

    try {
        if (isEditing) {
            const eventRef = ref(db, `events/${event!.id}`);
            await update(eventRef, eventData);
            toast({ title: "Evento Atualizado!", description: "As informações do evento foram salvas." });
        } else {
            const eventsRef = ref(db, 'events');
            await push(eventsRef, eventData);
            toast({ title: "Evento Criado!", description: "O novo evento foi adicionado à sua agenda." });
        }
        onFinished();
    } catch (error) {
        console.error('Error saving event:', error);
        toast({ title: 'Erro ao Salvar', description: 'Não foi possível salvar os dados do evento.', variant: 'destructive' });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>{isEditing ? 'Editar Evento' : 'Criar Novo Evento'}</DialogTitle>
        <DialogDescription>Preencha os detalhes abaixo.</DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <FormField control={form.control} name="title" render={({ field }) => (
            <FormItem><FormLabel>Título</FormLabel><FormControl><Input placeholder="Ex: Reunião com João da Silva" {...field} /></FormControl><FormMessage /></FormItem>
          )}/>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField control={form.control} name="start" render={({ field }) => (
                <FormItem><FormLabel>Início</FormLabel><FormControl><Input type="datetime-local" {...field} /></FormControl><FormMessage /></FormItem>
            )}/>
             <FormField control={form.control} name="end" render={({ field }) => (
                <FormItem><FormLabel>Fim</FormLabel><FormControl><Input type="datetime-local" {...field} /></FormControl><FormMessage /></FormItem>
            )}/>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField control={form.control} name="eventType" render={({ field }) => (
              <FormItem>
                  <FormLabel>Tipo de Evento</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger></FormControl>
                      <SelectContent>
                          <SelectItem value="reuniao">Reunião com cliente</SelectItem>
                          <SelectItem value="visita">Visita a imóvel</SelectItem>
                          <SelectItem value="ligacao">Ligar para cliente</SelectItem>
                          <SelectItem value="follow-up">Follow-up</SelectItem>
                          <SelectItem value="assinatura">Assinatura de contrato</SelectItem>
                      </SelectContent>
                  </Select>
                  <FormMessage />
              </FormItem>
            )}/>
             <FormField control={form.control} name="priority" render={({ field }) => (
              <FormItem>
                  <FormLabel>Prioridade</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger></FormControl>
                      <SelectContent>
                          <SelectItem value="baixa">Baixa</SelectItem>
                          <SelectItem value="media">Média</SelectItem>
                          <SelectItem value="alta">Alta</SelectItem>
                      </SelectContent>
                  </Select>
                  <FormMessage />
              </FormItem>
            )}/>
          </div>
            
          <FormField control={form.control} name="clientId" render={({ field }) => (
            <FormItem>
                <FormLabel>Cliente</FormLabel>
                 <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Selecione um cliente (opcional)" /></SelectTrigger></FormControl>
                    <SelectContent>
                        {clients.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                    </SelectContent>
                </Select>
                <FormMessage />
            </FormItem>
          )}/>

          <FormField control={form.control} name="propertyId" render={({ field }) => (
            <FormItem>
                <FormLabel>Imóvel</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Selecione um imóvel (opcional)" /></SelectTrigger></FormControl>
                    <SelectContent>
                        {properties.map(p => <SelectItem key={p.id} value={p.id}>{`${p.referenceCode} - ${p.propertyType} em ${p.neighborhood}`}</SelectItem>)}
                    </SelectContent>
                </Select>
                <FormMessage />
            </FormItem>
          )}/>

          <FormField control={form.control} name="location" render={({ field }) => (
            <FormItem><FormLabel>Local</FormLabel><FormControl><Input placeholder="Ex: Escritório" {...field} /></FormControl><FormMessage /></FormItem>
          )}/>

          <FormField control={form.control} name="description" render={({ field }) => (
            <FormItem><FormLabel>Descrição</FormLabel><FormControl><Textarea placeholder="Adicione notas, links, etc." {...field} /></FormControl><FormMessage /></FormItem>
          )}/>
          
          <Button type="submit" disabled={isLoading} className="w-full">
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            {isEditing ? 'Salvar Alterações' : 'Criar Evento'}
          </Button>
        </form>
      </Form>
    </>
  );
}
