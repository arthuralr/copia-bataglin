'use client';
import { useState, useEffect } from 'react';
import { getDatabase, ref, onValue, remove } from 'firebase/database';
import { app } from '@/lib/firebase';
import type { Property } from '@/types';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { PlusCircle, Trash2, Edit, Images } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/context/auth-context';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';

export default function AdminPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const db = getDatabase(app);
    const propertiesRef = ref(db, 'properties');
    onValue(propertiesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const propertyList = Object.keys(data)
          .map((key) => ({
            id: key,
            ...data[key],
          }))
          .sort((a, b) => b.createdAt - a.createdAt);
        setProperties(propertyList);
      } else {
        setProperties([]);
      }
      setLoading(false);
    });
  }, []);

  const handleDelete = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este imóvel?')) {
      const db = getDatabase(app);
      const propertyRef = ref(db, `properties/${id}`);
      remove(propertyRef);
    }
  };
  
  const handleLogout = async () => {
    await logout();
    router.push('/login');
  }

  if (authLoading || loading) {
    return (
      <div className="container mx-auto p-4">
        <Skeleton className="h-10 w-40 mb-4" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold font-headline">Painel de Administração</h1>
        <div className="flex items-center gap-4">
          <Button asChild>
            <Link href="/admin/adicionar">
              <PlusCircle className="mr-2 h-4 w-4" /> Adicionar Imóvel
            </Link>
          </Button>
           <Button asChild variant="secondary">
            <Link href="/admin/carousel">
              <Images className="mr-2 h-4 w-4" /> Gerenciar Carrossel
            </Link>
          </Button>
          <Button variant="outline" onClick={handleLogout}>Sair</Button>
        </div>
      </div>
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Imagem</TableHead>
              <TableHead>Referência</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Localização</TableHead>
              <TableHead>Transação</TableHead>
              <TableHead>Preço</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {properties.length > 0 ? (
              properties.map((prop) => (
                <TableRow key={prop.id}>
                  <TableCell>
                    {prop.imageUrls && prop.imageUrls.length > 0 && (
                      <Image
                        src={prop.imageUrls[0]}
                        alt={prop.propertyType || 'Imagem do imóvel'}
                        width={64}
                        height={64}
                        className="rounded-md object-cover"
                      />
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{prop.referenceCode}</TableCell>
                   <TableCell>{prop.propertyType}</TableCell>
                  <TableCell>{prop.neighborhood}, {prop.city}</TableCell>
                   <TableCell>
                      <Badge variant={prop.transactionType === 'venda' ? 'default' : 'secondary'}>
                        {prop.transactionType === 'venda' ? 'Venda' : 'Aluguel'}
                      </Badge>
                   </TableCell>
                  <TableCell>R$ {prop.price.toLocaleString('pt-BR')}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(prop.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                      <span className="sr-only">Excluir</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  Nenhum imóvel cadastrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
