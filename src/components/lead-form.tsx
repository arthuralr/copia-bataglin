'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { getDatabase, ref, push, serverTimestamp } from 'firebase/database';
import { app } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, Send } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

const formSchema = z.object({
  name: z.string().min(2, "O nome é obrigatório."),
  phone: z.string().regex(/^[0-9]{10,13}$/, "Formato de WhatsApp inválido. Use apenas números (ex: 5511999998888)."),
  email: z.string().email("Formato de e-mail inválido."),
});

type FormValues = z.infer<typeof formSchema>;

interface LeadFormProps {
    propertyId: string;
    propertyReference: string;
}

export function LeadForm({ propertyId, propertyReference }: LeadFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
    },
  });

  const onSubmit = async (data: FormValues) => {
    setIsLoading(true);
    const db = getDatabase(app);
    const clientsRef = ref(db, 'clients');

    const newLead = {
      ...data,
      createdAt: serverTimestamp(),
      interestPropertyId: propertyId,
      interestPropertyReference: propertyReference,
      lead: true, // Mark this entry as a lead
      viewed: false, // Mark as unread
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
        <Alert variant="default" className="bg-green-100 dark:bg-green-900 border-green-500">
          <AlertTitle className="font-bold text-green-800 dark:text-green-200">Enviado com Sucesso!</AlertTitle>
          <AlertDescription className="text-green-700 dark:text-green-300">
            Sua mensagem foi enviada. Em breve um de nossos corretores entrará em contato.
          </AlertDescription>
        </Alert>
    )
  }

  return (
    <Card className="border-primary/50 shadow-lg">
        <CardHeader>
            <CardTitle className='text-xl'>Tenho Interesse!</CardTitle>
            <CardDescription>Deixe seus dados para receber mais informações sobre este imóvel.</CardDescription>
        </CardHeader>
        <CardContent>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Nome Completo</FormLabel>
                                <FormControl>
                                    <Input placeholder="Seu nome" {...field} />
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
                                <FormLabel>WhatsApp</FormLabel>
                                <FormControl>
                                    <Input placeholder="Ex: 5511999998888" {...field} />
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
                                <FormLabel>E-mail</FormLabel>
                                <FormControl>
                                    <Input placeholder="seu@email.com" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <Button type="submit" disabled={isLoading} className="w-full">
                        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                        Quero mais informações
                    </Button>
                </form>
            </Form>
        </CardContent>
    </Card>
  )
}
