'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { CalendarIcon, Loader2, Plus, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { getDatabase, ref, push, update, serverTimestamp, get, query, orderByChild, equalTo } from 'firebase/database';
import { app } from '@/lib/firebase';
import type { Transaction, Category, Property } from '@/types';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Calendar } from '../ui/calendar';
import { Textarea } from '../ui/textarea';
import { Label } from '@/components/ui/label';

const formSchema = z.object({
  type: z.enum(['income', 'expense'], { required_error: 'O tipo é obrigatório.' }),
  description: z.string().min(1, 'A descrição é obrigatória.'),
  amount: z.coerce.number().positive('O valor deve ser positivo.'),
  date: z.date({ required_error: 'A data é obrigatória.' }),
  categoryId: z.string().min(1, 'A categoria é obrigatória.'),
  propertyId: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface TransactionFormProps {
  transaction?: Partial<Transaction>;
  onFinished: () => void;
  categories: Category[];
  properties: Property[];
}

export function TransactionForm({ transaction, onFinished }: TransactionFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const { toast } = useToast();
  const isEditing = !!transaction?.id;
  const [localCategories, setLocalCategories] = useState<Category[]>([]);
  const [localProperties, setLocalProperties] = useState<Property[]>([]);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        type: 'expense',
        description: '',
        amount: '' as any, // Start with empty string to avoid uncontrolled to controlled error
        date: new Date(),
        categoryId: '',
        propertyId: '',
      }
  });

  useEffect(() => {
    const db = getDatabase(app);
    const categoriesRef = ref(db, 'financialCategories');
    const propertiesRef = ref(db, 'properties');

    const ensureDefaultCategories = async (existingCategories: Category[]) => {
        const defaults = [
            { name: 'Venda de Imóvel', type: 'income' },
            { name: 'Custo Operacional', type: 'expense' }
        ];

        for (const def of defaults) {
            const exists = existingCategories.some(c => c.name === def.name && c.type === def.type);
            if (!exists) {
                try {
                    const newCatRef = push(categoriesRef, def);
                    existingCategories.push({ ...def, id: newCatRef.key! });
                } catch (error) {
                    console.error(`Failed to add default category ${def.name}:`, error);
                }
            }
        }
        return existingCategories;
    };

    const fetchData = async () => {
        try {
            const [categoriesSnapshot, propertiesSnapshot] = await Promise.all([
                get(categoriesRef),
                get(propertiesRef)
            ]);

            let categoriesList: Category[] = [];
            if (categoriesSnapshot.exists()) {
                const data = categoriesSnapshot.val();
                categoriesList = Object.keys(data).map(key => ({ ...data[key], id: key }));
            }
            
            categoriesList = await ensureDefaultCategories(categoriesList);
            setLocalCategories(categoriesList);

            if (propertiesSnapshot.exists()) {
                const data = propertiesSnapshot.val();
                const list = Object.keys(data).map(key => ({ ...data[key], id: key }));
                setLocalProperties(list);
            }

        } catch (error) {
            console.error("Error fetching initial data for transaction form:", error);
            toast({ title: "Erro ao carregar dados", description: "Não foi possível buscar as categorias e imóveis.", variant: "destructive" });
        }
    };

    fetchData();
  }, [toast]);
  
  const transactionType = form.watch('type');
  
  useEffect(() => {
    // Reset category when type changes
    form.setValue('categoryId', '');
  }, [transactionType, form]);


  useEffect(() => {
    if (transaction) {
      form.reset({
        type: transaction.type || 'expense',
        description: transaction.description || '',
        amount: transaction.amount ?? ('' as any),
        date: transaction.date ? new Date(transaction.date) : new Date(),
        categoryId: transaction.categoryId || '',
        propertyId: transaction.propertyId || '',
      });
    }
  }, [transaction, form]);


  const filteredCategories = localCategories.filter(c => c.type === transactionType);

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;
    setIsLoading(true);
    const db = getDatabase(app);
    const categoriesRef = ref(db, 'financialCategories');
    
    try {
        const newCategory = {
            name: newCategoryName,
            type: transactionType
        };
        const newCategoryRef = await push(categoriesRef, newCategory);
        // Add new category to local state to make it available immediately
        setLocalCategories(prev => [...prev, { id: newCategoryRef.key!, name: newCategoryName, type: transactionType }]);
        form.setValue('categoryId', newCategoryRef.key!);
        toast({ title: 'Categoria Adicionada!' });
        setNewCategoryName('');
        setIsAddingCategory(false);
    } catch (error) {
        toast({ title: 'Erro', description: 'Não foi possível adicionar a categoria.', variant: 'destructive' });
    } finally {
        setIsLoading(false);
    }
  }

  const onSubmit = async (data: FormValues) => {
    setIsLoading(true);
    const db = getDatabase(app);

    const transactionData: any = {
      ...data,
      date: data.date.toISOString(),
      propertyId: data.propertyId || null,
    };
    
    if(!isEditing) {
        transactionData.createdAt = serverTimestamp();
    }

    try {
      if (isEditing) {
        const transactionRef = ref(db, `transactions/${transaction!.id}`);
        await update(transactionRef, transactionData);
        toast({ title: 'Transação Atualizada!', description: 'As informações foram salvas.' });
      } else {
        const transactionsRef = ref(db, 'transactions');
        await push(transactionsRef, transactionData);
        toast({ title: 'Transação Adicionada!', description: 'O registro foi salvo com sucesso.' });
      }
      onFinished();
    } catch (error) {
      console.error('Error saving transaction:', error);
      toast({ title: 'Erro ao Salvar', description: 'Não foi possível salvar a transação.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>{isEditing ? 'Editar Transação' : 'Nova Transação'}</DialogTitle>
        <DialogDescription>Preencha os detalhes do registro financeiro.</DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Tipo de Transação</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        <SelectItem value="expense">Custo / Despesa</SelectItem>
                        <SelectItem value="income">Entrada / Receita</SelectItem>
                    </SelectContent>
                    </Select>
                    <FormMessage />
                </FormItem>
                )}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                 <FormField
                    control={form.control}
                    name="amount"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Valor (R$)</FormLabel>
                        <FormControl>
                        <Input type="number" placeholder="Ex: 150,00" {...field} value={field.value ?? ''} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                    <FormItem className="flex flex-col">
                        <FormLabel>Data da Transação</FormLabel>
                        <Popover>
                        <PopoverTrigger asChild>
                            <FormControl>
                            <Button
                                variant={"outline"}
                                className={cn(
                                "pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                                )}
                            >
                                {field.value ? format(field.value, "PPP") : <span>Escolha uma data</span>}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                            </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                            initialFocus
                            />
                        </PopoverContent>
                        </Popover>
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
                    <FormLabel>Descrição</FormLabel>
                    <FormControl>
                        <Textarea placeholder="Ex: Comissão da venda do apartamento REF123" {...field} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )}/>
          
            {transactionType === 'income' && (
                <FormField
                    control={form.control}
                    name="propertyId"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Associar a um Imóvel (Opcional)</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value ?? ''}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Selecione um imóvel vendido..." /></SelectTrigger></FormControl>
                                <SelectContent>
                                    {localProperties.map(p => <SelectItem key={p.id} value={p.id}>{`${p.referenceCode} - ${p.propertyType}`}</SelectItem>)}
                                </SelectContent>
                            </Select>
                             <FormMessage />
                        </FormItem>
                    )}
                />
            )}
            
            <FormField
              control={form.control}
              name="categoryId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Categoria</FormLabel>
                  <div className="flex gap-2">
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Selecione uma categoria..." /></SelectTrigger></FormControl>
                      <SelectContent>
                        {filteredCategories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <Button type="button" variant="outline" size="icon" onClick={() => setIsAddingCategory(!isAddingCategory)}><Plus className="h-4 w-4"/></Button>
                  </div>
                   <FormMessage />
                </FormItem>
              )}
            />
            
            {isAddingCategory && (
                <div className="flex gap-2 items-end p-4 border rounded-lg">
                    <div className='flex-grow'>
                        <Label>Nova Categoria ({transactionType === 'income' ? 'Receita' : 'Despesa'})</Label>
                        <Input value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} placeholder="Ex: Marketing Digital"/>
                    </div>
                    <Button type="button" onClick={handleAddCategory} disabled={isLoading}>
                        {isLoading ? <Loader2 className="h-4 w-4 animate-spin"/> : 'Adicionar'}
                    </Button>
                </div>
            )}

          <Button type="submit" disabled={isLoading} className="w-full">
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            {isEditing ? 'Salvar Alterações' : 'Adicionar Transação'}
          </Button>
        </form>
      </Form>
    </>
  );
}
