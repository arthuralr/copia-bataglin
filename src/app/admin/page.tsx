'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/context/auth-context';
import { Building, Images, LogOut } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function AdminDashboardPage() {
  const { logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-3xl font-bold font-headline">Painel de Controle</h1>
          <p className="text-muted-foreground">Gerencie seu site e seus imóveis.</p>
        </div>
        <Button variant="outline" onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          Sair
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg font-medium">Imóveis</CardTitle>
                <Building className="h-6 w-6 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <CardDescription>
                    Adicione, edite e gerencie todos os seus imóveis cadastrados.
                </CardDescription>
                <Button asChild className="mt-4">
                    <Link href="/admin/imoveis">Acessar Imóveis</Link>
                </Button>
            </CardContent>
        </Card>
        
        <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg font-medium">Configurações do Site</CardTitle>
                <Images className="h-6 w-6 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <CardDescription>
                    Personalize elementos do seu site, como as imagens do carrossel da página inicial.
                </CardDescription>
                <Button asChild className="mt-4">
                    <Link href="/admin/site">Acessar Configurações</Link>
                </Button>
            </CardContent>
        </Card>

        {/* Futuros cards para CRM podem ser adicionados aqui */}
      </div>
    </div>
  );
}
