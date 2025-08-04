
'use client';

import { useState, useEffect } from 'react';
import { getDatabase, ref, onValue, query, orderByChild, startAt } from 'firebase/database';
import { app } from '@/lib/firebase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building, Images, Users, CalendarCheck, Target, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
import type { Event, Client, Transaction } from '@/types';
import { format, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function AdminDashboardPage() {
  const [propertyCount, setPropertyCount] = useState(0);
  const [clientCount, setClientCount] = useState(0);
  const [leadCount, setLeadCount] = useState(0);
  const [nextEvent, setNextEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);

  // Financial State
  const [monthlyIncome, setMonthlyIncome] = useState(0);
  const [monthlyExpense, setMonthlyExpense] = useState(0);
  const [loadingFinancial, setLoadingFinancial] = useState(true);

  useEffect(() => {
    const db = getDatabase(app);
    
    const propertiesRef = ref(db, 'properties');
    const unsubscribeProperties = onValue(propertiesRef, (snapshot) => {
      setPropertyCount(snapshot.exists() ? Object.keys(snapshot.val()).length : 0);
      setLoading(false); // General loading
    });

    const clientsRef = ref(db, 'clients');
    const unsubscribeClients = onValue(clientsRef, (snapshot) => {
        if (snapshot.exists()) {
            const allClients = Object.values(snapshot.val() as {[key: string]: Client});
            const actualClients = allClients.filter(c => !c.lead);
            const actualLeads = allClients.filter(c => c.lead);
            setClientCount(actualClients.length);
            setLeadCount(actualLeads.length);
        } else {
            setClientCount(0);
            setLeadCount(0);
        }
    });
    
    const eventsRef = query(ref(db, 'events'), orderByChild('start'), startAt(new Date().toISOString()));
    const unsubscribeEvents = onValue(eventsRef, (snapshot) => {
        if(snapshot.exists()) {
            const data = snapshot.val();
            const upcomingEvents = Object.keys(data)
                .map(key => ({ id: key, ...data[key] }))
                .sort((a,b) => new Date(a.start).getTime() - new Date(b.start).getTime());
            setNextEvent(upcomingEvents[0] || null);
        } else {
            setNextEvent(null);
        }
    });

    const transactionsRef = ref(db, 'transactions');
    const unsubscribeTransactions = onValue(transactionsRef, (snapshot) => {
        const now = new Date();
        const monthStart = startOfMonth(now);
        const monthEnd = endOfMonth(now);
        let income = 0;
        let expense = 0;

        if (snapshot.exists()) {
            const allTransactions: Transaction[] = Object.values(snapshot.val());
            allTransactions.forEach(t => {
                const transactionDate = new Date(t.date);
                if (isWithinInterval(transactionDate, { start: monthStart, end: monthEnd })) {
                    if (t.type === 'income') {
                        income += t.amount;
                    } else {
                        expense += t.amount;
                    }
                }
            });
        }
        setMonthlyIncome(income);
        setMonthlyExpense(expense);
        setLoadingFinancial(false);
    });


    return () => {
        unsubscribeProperties();
        unsubscribeClients();
        unsubscribeEvents();
        unsubscribeTransactions();
    };
  }, []);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <>
      <div className="flex items-center mb-6">
        <h1 className="text-lg font-semibold md:text-2xl">Painel de Controle</h1>
      </div>
      
       <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-xl">Resumo do Mês Atual</CardTitle>
          <CardDescription>Balanço de receitas e despesas para {format(new Date(), 'MMMM', { locale: ptBR })}.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 sm:grid-cols-3">
          <div className="flex items-center gap-4">
            <TrendingUp className="h-10 w-10 text-emerald-500" />
            <div>
              <p className="text-sm text-muted-foreground">Receita do Mês</p>
              {loadingFinancial ? <Skeleton className="h-7 w-32 mt-1" /> : <p className="text-2xl font-bold">{formatCurrency(monthlyIncome)}</p>}
            </div>
          </div>
           <div className="flex items-center gap-4">
            <TrendingDown className="h-10 w-10 text-rose-500" />
            <div>
              <p className="text-sm text-muted-foreground">Despesa do Mês</p>
              {loadingFinancial ? <Skeleton className="h-7 w-32 mt-1" /> : <p className="text-2xl font-bold">{formatCurrency(monthlyExpense)}</p>}
            </div>
          </div>
           <div className="flex items-center gap-4">
            <DollarSign className="h-10 w-10 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Saldo do Mês</p>
              {loadingFinancial ? <Skeleton className="h-7 w-32 mt-1" /> : <p className="text-2xl font-bold">{formatCurrency(monthlyIncome - monthlyExpense)}</p>}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Imóveis Cadastrados
            </CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
               <Skeleton className="h-8 w-16" />
            ) : (
               <div className="text-2xl font-bold">{propertyCount}</div>
            )}
            <p className="text-xs text-muted-foreground">
              Total de imóveis na sua carteira
            </p>
            <Link href="/admin/imoveis" className="text-sm font-medium mt-2 inline-block text-primary hover:underline">
              Ver todos os imóveis
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Total de Leads
            </CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
               <Skeleton className="h-8 w-16" />
            ) : (
               <div className="text-2xl font-bold">{leadCount}</div>
            )}
            <p className="text-xs text-muted-foreground">
              Total de potenciais clientes
            </p>
            <Link href="/admin/leads" className="text-sm font-medium mt-2 inline-block text-primary hover:underline">
              Ver todos os leads
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Total de Clientes
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
               <Skeleton className="h-8 w-16" />
            ) : (
               <div className="text-2xl font-bold">{clientCount}</div>
            )}
            <p className="text-xs text-muted-foreground">
              Total de clientes na carteira
            </p>
            <Link href="/admin/clientes" className="text-sm font-medium mt-2 inline-block text-primary hover:underline">
              Ver todos os clientes
            </Link>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Próxima Tarefa</CardTitle>
            <CalendarCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
                <div className="space-y-2">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                </div>
            ) : nextEvent ? (
                <>
                    <div className="text-lg font-bold truncate">{nextEvent.title}</div>
                    <p className="text-xs text-muted-foreground">
                        {format(new Date(nextEvent.start), "PPP 'às' HH:mm", { locale: ptBR })}
                    </p>
                </>
            ) : (
                <div className="text-lg font-bold">Nenhuma tarefa</div>
            )}
            <Link href="/admin/agenda" className="text-sm font-medium mt-2 inline-block text-primary hover:underline">
              Acessar agenda
            </Link>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
