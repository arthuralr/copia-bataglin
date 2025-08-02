'use client';

import { useState, useEffect } from 'react';
import { getDatabase, ref, onValue } from 'firebase/database';
import { app } from '@/lib/firebase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building, Images, LineChart } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminDashboardPage() {
  const [propertyCount, setPropertyCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const db = getDatabase(app);
    const propertiesRef = ref(db, 'properties');
    const unsubscribe = onValue(propertiesRef, (snapshot) => {
      if (snapshot.exists()) {
        setPropertyCount(Object.keys(snapshot.val()).length);
      } else {
        setPropertyCount(0);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);


  return (
    <>
      <div className="flex items-center mb-6">
        <h1 className="text-lg font-semibold md:text-2xl">Painel de Controle</h1>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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
            <CardTitle className="text-sm font-medium">Visitas ao Site</CardTitle>
            <LineChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+2350</div>
            <p className="text-xs text-muted-foreground">
              +180.1% do último mês
            </p>
             <Link href="#" className="text-sm font-medium mt-2 inline-block text-primary hover:underline">
              Ver relatórios
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Configurações</CardTitle>
            <Images className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Carrossel</div>
             <p className="text-xs text-muted-foreground">
              Personalize a página inicial
            </p>
            <Link href="/admin/site" className="text-sm font-medium mt-2 inline-block text-primary hover:underline">
              Acessar configurações
            </Link>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
