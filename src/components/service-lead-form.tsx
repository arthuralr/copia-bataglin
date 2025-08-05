'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { getDatabase, ref, push, serverTimestamp } from 'firebase/database';
import { app } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, Send } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

const formSchema = z.object({
  name: z.string().min(2, "O nome é obrigatório."),
  phone: z.string().min(10, "Formato de telefone inválido.").max(15, "Formato de telefone inválido."),
  email: z.string().email("Formato de e-mail inválido."),
  interestService: z.string().min(1, "Selecione um serviço de interesse."),
});

type FormValues = z.infer<typeof formSchema>;

interface ServiceLeadFormProps {
    services: string[];
    selectedService: string;
    onFinished: () => void;
}

export function ServiceLeadForm({ 
    services,
    selectedService,
    onFinished,
}: ServiceLeadFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      interestService: selectedService,
    },
  });

  useEffect(() => {
    form.setValue('interestService', selectedService);
  }, [selectedService, form]);


  const onSubmit = async (data: FormValues) => {
    setIsLoading(true);
    const db = getDatabase(app);
    const clientsRef = ref(db, 'clients');

    const newLead = {
      ...data,
      createdAt: serverTimestamp(),
      lead: true,
      viewed: false, 
      pipelineStatus: 'novo-lead',
    };

    try {
      await push(clientsRef, newLead);
      setIsSubmitted(true);
    } catch (error) {
      console.error("Error submitting lead:", error);
      toast({
        title: "Erro",
        description: "Não foi possível enviar sua mensagem. Tente novamente mais tarde.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isSubmitted) {
    return (
        <div className="flex flex-col items-center justify-center p-6 text-center">
            <Alert variant="default" className="bg-green-100 dark:bg-green-900 border-green-500">
            <AlertTitle className="font-bold text-green-800 dark:text-green-200">Enviado com Sucesso!</AlertTitle>
            <AlertDescription className="text-green-700 dark:text-green-300">
                Sua mensagem foi enviada. Em breve um de nossos corretores entrará em contato.
            </AlertDescription>
            </Alert>
            <Button onClick={onFinished} className="mt-4">Fechar</Button>
        </div>
    )
  }

  return (
    <>
        <DialogHeader>
            <DialogTitle className='text-xl font-headline'>Fale conosco agora!</DialogTitle>
            <DialogDescription>Preencha seus dados para receber um contato de nossos especialistas.</DialogDescription>
        </DialogHeader>
        <div className="py-4">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Nome Completo</FormLabel>
                                <FormControl>
                                    <Input placeholder="Seu nome completo" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Seu melhor e-mail</FormLabel>
                                <FormControl>
                                    <Input placeholder="seu@email.com" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="phone"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Telefone / WhatsApp</FormLabel>
                                <FormControl>
                                    <Input placeholder="(XX) XXXXX-XXXX" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="interestService"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Serviço de Interesse</FormLabel>
                                 <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selecione um serviço..." />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {services.map(service => (
                                            <SelectItem key={service} value={service}>{service}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <Button type="submit" disabled={isLoading} className="w-full">
                        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                        Enviar Solicitação
                    </Button>
                </form>
            </Form>
        </div>
    </>
  )
}
