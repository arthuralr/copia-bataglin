'use client';

import { DollarSign, TrendingUp, TrendingDown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export interface SummaryData {
  totalIncome: number;
  totalExpense: number;
}

interface FinancialSummaryProps {
  data: SummaryData;
  loading: boolean;
}

export function FinancialSummary({ data, loading }: FinancialSummaryProps) {
  const { totalIncome, totalExpense } = data;
  const balance = totalIncome - totalExpense;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const summaryCards = [
    {
      title: 'Receita Total',
      amount: formatCurrency(totalIncome),
      icon: TrendingUp,
      color: 'text-emerald-500',
    },
    {
      title: 'Despesa Total',
      amount: formatCurrency(totalExpense),
      icon: TrendingDown,
      color: 'text-rose-500',
    },
    {
      title: 'Saldo Atual',
      amount: formatCurrency(balance),
      icon: DollarSign,
      color: 'text-primary',
    },
  ];

  if (loading) {
    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
        </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {summaryCards.map((card, index) => (
        <Card key={index}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
            <card.icon className={`h-4 w-4 text-muted-foreground ${card.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.amount}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
