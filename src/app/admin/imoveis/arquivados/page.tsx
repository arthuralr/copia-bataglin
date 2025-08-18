
'use client';
import { useState, useEffect } from 'react';
import { getDatabase, ref, onValue, remove, get, update } from 'firebase/database';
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
import { Trash2, Pencil, ArchiveRestore, Package } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function AdminArchivedPropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const db = getDatabase(app);
    const propertiesRef = ref(db, 'properties');
    const unsubscribe = onValue(propertiesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const propertyList = Object.keys(data)
          .map((key) => ({
            id: key,
            ...data[key],
          }))
          .filter((prop) => prop.status === 'arquivado') // Only show archived properties
          .sort((a, b) => b.createdAt - a.createdAt);
        setProperties(propertyList);
      } else {
        setProperties([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const handleUnarchive = async (property: Property) => {
    const db = getDatabase(app);
    const propertyRef = ref(db, `properties/${property.id}`);
    
    try {
        await update(propertyRef, { status: 'ativo' });
        toast({
            title: "Imóvel Restaurado!",
            description: "O imóvel agora está visível no site público e na lista de ativos.",
        });
    } catch (error) {
        console.error("Erro ao desarquivar imóvel:", error);
        toast({ title: "Erro ao restaurar", description: "Não foi possível restaurar o imóvel.", variant: "destructive" });
    }
  };

  const handleDelete = async (propertyId: string) => {
    if (window.confirm('Tem certeza que deseja excluir PERMANENTEMENTE este imóvel? Esta ação não pode ser desfeita.')) {
        setLoading(true);
        const db = getDatabase(app);
        const propertyRef = ref(db, `properties/${propertyId}`);
        // Similar deletion logic as the main page, can be abstracted to a helper function later
        try {
            const snapshot = await get(propertyRef);
            if (!snapshot.exists()) {
                toast({ title: "Erro", description: "Imóvel não encontrado.", variant: "destructive" });
                setLoading(false);
                return;
            }
            await remove(propertyRef);
            toast({ title: 'Sucesso!', description: 'Imóvel excluído permanentemente.' });
        } catch (error) {
            toast({ title: "Erro ao excluir", description: "Ocorreu um erro inesperado.", variant: "destructive" });
        } finally {
            setLoading(false);
        }
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-96 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
        <CardHeader>
          <div className="flex justify-between items-start gap-4">
              <div>
                <CardTitle>Imóveis Arquivados</CardTitle>
                <CardDescription>Imóveis ocultos do site público. Você pode restaurá-los ou excluí-los.</CardDescription>
              </div>
               <Button asChild size="sm" variant="outline" className="ml-auto gap-1">
                  <Link href="/admin/imoveis">
                      <Package className="h-3.5 w-3.5" />
                      Ver Imóveis Ativos
                  </Link>
              </Button>
          </div>
        </CardHeader>
        <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="hidden w-[100px] sm:table-cell">
                    <span className="sr-only">Imagem</span>
                  </TableHead>
                  <TableHead>Referência</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Tipo</TableHead>
                   <TableHead className="hidden md:table-cell">Localização</TableHead>
                  <TableHead>Preço</TableHead>
                  <TableHead>
                    <span className="sr-only">Ações</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {properties.length > 0 ? (
                  properties.map((prop) => (
                    <TableRow key={prop.id} className="bg-muted/50 hover:bg-muted/80">
                       <TableCell className="hidden sm:table-cell">
                        {prop.imageUrls && prop.imageUrls.length > 0 && prop.imageUrls[0].url && (
                          <Image
                            src={prop.imageUrls[0].url}
                            alt={prop.propertyType || 'Imagem do imóvel'}
                            width={80}
                            height={80}
                            className="aspect-square rounded-md object-cover"
                          />
                        )}
                      </TableCell>
                      <TableCell className="font-medium">{prop.referenceCode}</TableCell>
                       <TableCell>
                          <Badge variant={'outline'} className={'text-amber-600 border-amber-500/50'}>
                            Arquivado
                          </Badge>
                       </TableCell>
                       <TableCell>{prop.propertyType}</TableCell>
                      <TableCell className="hidden md:table-cell">{prop.neighborhood}, {prop.city}</TableCell>
                      <TableCell>{formatCurrency(prop.price)}</TableCell>
                      <TableCell>
                        <div className='flex gap-2'>
                           <Button asChild aria-haspopup="true" size="icon" variant="ghost">
                              <Link href={`/admin/imoveis/editar/${prop.id}`}>
                                <Pencil className="h-4 w-4" />
                                <span className="sr-only">Editar</span>
                              </Link>
                           </Button>
                           <Button
                              aria-haspopup="true"
                              size="icon"
                              variant="ghost"
                              onClick={() => handleUnarchive(prop)}
                           >
                            <ArchiveRestore className="h-4 w-4 text-green-600" />
                              <span className="sr-only">Desarquivar</span>
                           </Button>
                           <Button
                              aria-haspopup="true"
                              size="icon"
                              variant="ghost"
                              onClick={() => handleDelete(prop.id)}
                           >
                              <Trash2 className="h-4 w-4 text-destructive" />
                              <span className="sr-only">Excluir Permanentemente</span>
                           </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                      Nenhum imóvel arquivado.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
        </CardContent>
    </Card>
  );
}

