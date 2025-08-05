'use client';

import { useState, useEffect, useMemo } from 'react';
import { getDatabase, ref, onValue } from 'firebase/database';
import { app } from '@/lib/firebase';
import type { Client } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

interface LeadSourceData {
    name: string;
    value: number;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A28DFF', '#FF82A9'];
const RADIAN = Math.PI / 180;
const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index, name }: any) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
      {`${name} (${(percent * 100).toFixed(0)}%)`}
    </text>
  );
};


export default function ReportsPage() {
    const [leads, setLeads] = useState<Client[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const db = getDatabase(app);
        const clientsRef = ref(db, 'clients');
        const unsubscribe = onValue(clientsRef, (snapshot) => {
            const data = snapshot.val();
            const clientList: Client[] = data ? Object.values(data) : [];
            setLeads(clientList.filter(c => c.lead));
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const leadSourceData: LeadSourceData[] = useMemo(() => {
        if (loading || leads.length === 0) return [];
        
        const sourceCounts = leads.reduce((acc, lead) => {
            const source = lead.source || 'Não especificada';
            acc[source] = (acc[source] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        return Object.entries(sourceCounts).map(([name, value]) => ({ name, value }));

    }, [leads, loading]);

    return (
        <div className="space-y-6">
             <div className="flex items-center">
                <h1 className="text-lg font-semibold md:text-2xl">Relatórios e Análises</h1>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Análise de Origem de Leads</CardTitle>
                    <CardDescription>Visualização da quantidade de leads por canal de origem.</CardDescription>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <Skeleton className="h-[400px] w-full" />
                    ) : leadSourceData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={400}>
                            <PieChart>
                                <Pie
                                    data={leadSourceData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={renderCustomizedLabel}
                                    outerRadius={150}
                                    fill="#8884d8"
                                    dataKey="value"
                                    nameKey="name"
                                >
                                    {leadSourceData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value) => [`${value} leads`, 'Quantidade']} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                         <div className="flex flex-col items-center justify-center h-[400px]">
                            <p className="text-muted-foreground">Nenhum dado de origem de lead para exibir.</p>
                         </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
