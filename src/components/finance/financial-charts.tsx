'use client';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import type { Transaction } from "@/types";
import { Skeleton } from "../ui/skeleton";

interface FinancialChartsProps {
    transactions: Transaction[];
    loading: boolean;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A28DFF', '#FF82A9'];

export function FinancialCharts({ transactions, loading }: FinancialChartsProps) {

    const monthlyData = transactions.reduce((acc, t) => {
        const month = new Date(t.date).toLocaleString('default', { month: 'short', year: 'numeric' });
        if (!acc[month]) {
            acc[month] = { name: month, income: 0, expense: 0 };
        }
        if (t.type === 'income') {
            acc[month].income += t.amount;
        } else {
            acc[month].expense += t.amount;
        }
        return acc;
    }, {} as Record<string, {name: string, income: number, expense: number}>);

    const chartData = Object.values(monthlyData).reverse();

    const expenseByCategory = transactions
        .filter(t => t.type === 'expense')
        .reduce((acc, t) => {
            if (!acc[t.categoryId]) {
                acc[t.categoryId] = 0;
            }
            acc[t.categoryId] += t.amount;
            return acc;
        }, {} as Record<string, number>);

    const pieData = Object.keys(expenseByCategory).map(key => ({
        name: key, // In a real app, you'd look up the category name
        value: expenseByCategory[key]
    }));

    if (loading) {
        return (
            <>
                <Card className="col-span-4">
                     <CardHeader><CardTitle>Visão Geral Mensal</CardTitle></CardHeader>
                     <CardContent className="pl-2"><Skeleton className="h-[350px] w-full" /></CardContent>
                </Card>
                <Card className="col-span-3">
                     <CardHeader><CardTitle>Despesas por Categoria</CardTitle></CardHeader>
                     <CardContent><Skeleton className="h-[350px] w-full" /></CardContent>
                </Card>
            </>
        )
    }

    return (
        <>
            <Card className="col-span-4">
                <CardHeader><CardTitle>Visão Geral Mensal</CardTitle></CardHeader>
                <CardContent className="pl-2">
                    <ResponsiveContainer width="100%" height={350}>
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `R$${value}`} />
                            <Tooltip formatter={(value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)} />
                            <Legend />
                            <Bar dataKey="income" fill="hsl(var(--primary))" name="Receita" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="expense" fill="hsl(var(--destructive))" name="Despesa" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
            <Card className="col-span-3">
                <CardHeader><CardTitle>Despesas por Categoria</CardTitle></CardHeader>
                 <CardContent>
                    <ResponsiveContainer width="100%" height={350}>
                        <PieChart>
                            <Pie
                                data={pieData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                outerRadius={120}
                                fill="#8884d8"
                                dataKey="value"
                                label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                            >
                                {pieData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip formatter={(value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)} />
                             <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
        </>
    );
}
