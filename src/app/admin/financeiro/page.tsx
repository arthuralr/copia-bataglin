'use client';

import { useState, useEffect, useMemo } from 'react';
import { getDatabase, ref, onValue, push } from 'firebase/database';
import { app } from '@/lib/firebase';
import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { FinancialSummary, type SummaryData } from '@/components/finance/financial-summary';
import { TransactionForm } from '@/components/finance/transaction-form';
import { TransactionsTable } from '@/components/finance/transactions-table';
import { FinancialCharts } from '@/components/finance/financial-charts';
import type { Transaction, Category, Property } from '@/types';

export default function FinancePage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const db = getDatabase(app);
    const transactionsRef = ref(db, 'transactions');
    const categoriesRef = ref(db, 'financialCategories');
    const propertiesRef = ref(db, 'properties');
    
    const ensureDefaultCategories = async (existingCategories: Category[]) => {
        const defaults = [
            { name: 'Venda de Imóvel', type: 'income' },
            { name: 'Custo Operacional', type: 'expense' }
        ];

        let updated = false;
        const currentCategories = [...existingCategories];

        for (const def of defaults) {
            const exists = currentCategories.some(c => c.name === def.name && c.type === def.type);
            if (!exists) {
                try {
                    const newCatRef = push(categoriesRef, def);
                    currentCategories.push({ ...def, id: newCatRef.key! });
                    updated = true;
                } catch (error) {
                    console.error(`Failed to add default category ${def.name}:`, error);
                }
            }
        }
        
        if (updated) {
            setCategories(currentCategories);
        }
    };


    const unsubscribeTransactions = onValue(transactionsRef, (snapshot) => {
      const data = snapshot.val();
      const loadedTransactions = data ? Object.keys(data).map(key => ({ id: key, ...data[key] })) : [];
      setTransactions(loadedTransactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      if (loading) setLoading(false);
    });

    const unsubscribeCategories = onValue(categoriesRef, (snapshot) => {
      const data = snapshot.val();
      const loadedCategories = data ? Object.keys(data).map(key => ({ id: key, ...data[key] })) : [];
      setCategories(loadedCategories);
      ensureDefaultCategories(loadedCategories);
    });
    
    const unsubscribeProperties = onValue(propertiesRef, (snapshot) => {
      const data = snapshot.val();
      const loadedProperties = data ? Object.keys(data).map(key => ({ id: key, ...data[key] })) : [];
      setProperties(loadedProperties);
    });

    return () => {
      unsubscribeTransactions();
      unsubscribeCategories();
      unsubscribeProperties();
    };
  }, []);

  const summaryData: SummaryData = useMemo(() => {
    return transactions.reduce((acc, t) => {
      if (t.type === 'income') {
        acc.totalIncome += t.amount;
      } else {
        acc.totalExpense += t.amount;
      }
      return acc;
    }, { totalIncome: 0, totalExpense: 0 });
  }, [transactions]);
  

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Painel Financeiro</h2>
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild>
                <Button>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Nova Transação
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                 <TransactionForm 
                    onFinished={() => setIsModalOpen(false)} 
                    categories={categories} 
                    properties={properties}
                />
            </DialogContent>
        </Dialog>
      </div>

      <FinancialSummary data={summaryData} loading={loading} />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <FinancialCharts transactions={transactions} loading={loading} />
      </div>

       <TransactionsTable
          transactions={transactions}
          categories={categories}
          properties={properties}
          loading={loading}
        />
    </div>
  );
}
