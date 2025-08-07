'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, Save, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { getDatabase, ref, set } from "firebase/database";
import { app, auth } from '@/lib/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';

const formSchema = z.object({
  name: z.string().min(2, "O nome é obrigatório."),
  email: z.string().email("Formato de e-mail inválido."),
  password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres."),
  role: z.enum(['admin', 'colaborador'], { required_error: 'A permissão é obrigatória.'}),
});

type FormValues = z.infer<typeof formSchema>;

interface CollaboratorFormProps {
    onFinished: () => void;
}

export function CollaboratorForm({ onFinished }: CollaboratorFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      role: 'colaborador',
    },
  });

  const onSubmit = async (data: FormValues) => {
    setIsLoading(true);

    try {
      // Step 1: Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      const user = userCredential.user;

      // Step 2: Save user profile (with role) in Realtime Database
      const db = getDatabase(app);
      const userRef = ref(db, `users/${user.uid}`);
      await set(userRef, {
        name: data.name,
        email: data.email,
        role: data.role,
      });

      toast({ title: "Colaborador Adicionado!", description: "O novo usuário foi criado com sucesso." });
      onFinished();

    } catch (error: any) {
        console.error('Error creating user:', error);
        let errorMessage = 'Não foi possível criar o usuário.';
        if (error.code === 'auth/email-already-in-use') {
            errorMessage = 'Este e-mail já está em uso por outro colaborador.';
        } else if (error.code === 'auth/weak-password') {
            errorMessage = 'A senha é muito fraca. Use pelo menos 8 caracteres.';
        }
        toast({ title: 'Erro ao Criar Usuário', description: errorMessage, variant: 'destructive' });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Adicionar Novo Colaborador</DialogTitle>
        <DialogDescription>Preencha os dados para criar um novo acesso ao painel.</DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <FormField control={form.control} name="name" render={({ field }) => (
            <FormItem><FormLabel>Nome Completo</FormLabel><FormControl><Input placeholder="Ex: Maria da Silva" {...field} /></FormControl><FormMessage /></FormItem>
          )}/>

          <FormField control={form.control} name="email" render={({ field }) => (
            <FormItem><FormLabel>Email de Acesso</FormLabel><FormControl><Input type="email" placeholder="Ex: maria@email.com" {...field} /></FormControl><FormMessage /></FormItem>
          )}/>
          
          <FormField control={form.control} name="password" render={({ field }) => (
            <FormItem><FormLabel>Senha</FormLabel><FormControl><Input type="password" placeholder="Mínimo 8 caracteres" {...field} /></FormControl><FormMessage /></FormItem>
          )}/>

          <FormField control={form.control} name="role" render={({ field }) => (
              <FormItem>
                  <FormLabel>Permissão de Acesso</FormLabel>
                   <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                          <SelectTrigger>
                            <Shield className="h-4 w-4 mr-2 text-muted-foreground" />
                            <SelectValue placeholder="Selecione o nível de permissão" />
                          </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                          <SelectItem value="colaborador">Colaborador</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                  </Select>
                  <FormMessage />
              </FormItem>
          )}/>
          
          <Button type="submit" disabled={isLoading} className="w-full">
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Criar Colaborador
          </Button>
        </form>
      </Form>
    </>
  );
}
