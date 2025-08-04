
'use client';

import { useState, useEffect } from 'react';
import { getDatabase, ref, onValue, query, orderByChild, startAt } from 'firebase/database';
import { app } from '@/lib/firebase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building, Images, Users, CalendarCheck, Target } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
import type { Event, Client } from '@/types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function AdminDashboardPage() {
  const [propertyCount, setPropertyCount] = useState(0);
  const [clientCount, setClientCount] = useState(0);
  const [leadCount, setLeadCount] = useState(0);
  const [nextEvent, setNextEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const db = getDatabase(app);
    
    // Fetch properties
    const propertiesRef = ref(db, 'properties');
    const unsubscribeProperties = onValue(propertiesRef, (snapshot) => {
      if (snapshot.exists()) {
        setPropertyCount(Object.keys(snapshot.val()).length);
      } else {
        setPropertyCount(0);
      }
      setLoading(false);
    });

    // Fetch clients and leads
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
    
    // Fetch next event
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


    return () => {
        unsubscribeProperties();
        unsubscribeClients();
        unsubscribeEvents();
    };
  }, []);


  return (
    <>
      <div className="flex items-center mb-6">
        <h1 className="text-lg font-semibold md:text-2xl">Painel de Controle</h1>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
