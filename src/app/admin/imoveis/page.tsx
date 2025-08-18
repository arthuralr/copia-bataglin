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
import { PlusCircle, Trash2, Pencil, Archive, ArchiveRestore } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function AdminPropertiesPage() {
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
          .filter((prop) => prop.status !== 'arquivado')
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

  const handleArchiveToggle = async (property: Property) => {
    const newStatus = property.status === 'arquivado' ? 'ativo' : 'arquivado';
    const db = getDatabase(app);
    const propertyRef = ref(db, `properties/${property.id}`);
    
    try {
        await update(propertyRef, { status: newStatus });
        toast({
            title: `Imóvel ${newStatus === 'arquivado' ? 'Arquivado' : 'Restaurado'}!`,
            description: `O imóvel agora está ${newStatus === 'arquivado' ? 'oculto no site público' : 'visível no site público'}.`,
        });
    } catch (error) {
        console.error("Erro ao arquivar imóvel:", error);
        toast({ title: "Erro ao atualizar status", description: "Não foi possível alterar o status do imóvel.", variant: "destructive" });
    }
  };

  const handleDelete = async (propertyId: string) => {
    if (window.confirm('Tem certeza que deseja excluir este imóvel? Esta ação removerá também todas as imagens e documentos associados e não pode ser desfeita.')) {
        setLoading(true);
        const db = getDatabase(app);
        const propertyRef = ref(db, `properties/${propertyId}`);

        try {
            // 1. Get property data to find resources to delete
            const snapshot = await get(propertyRef);
            if (!snapshot.exists()) {
                toast({ title: "Erro", description: "Imóvel não encontrado.", variant: "destructive" });
                setLoading(false);
                return;
            }
            const propertyData = snapshot.val() as Property;

            // 2. Collect all public_ids for images and documents
            const publicIds: string[] = [];
            if (propertyData.imageUrls) {
                propertyData.imageUrls.forEach(img => {
                    if (img.public_id) publicIds.push(img.public_id);
                });
            }
            if (propertyData.documents) {
                Object.values(propertyData.documents).forEach(doc => {
                    if (doc.public_id) publicIds.push(doc.public_id);
                });
            }

            // 3. Call our backend to delete Cloudinary resources
            if (publicIds.length > 0) {
                 const deleteResponse = await fetch('/api/delete-resource', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ publicIds }),
                });

                if (!deleteResponse.ok) {
                    const errorData = await deleteResponse.json();
                    throw new Error(errorData.error || 'Falha ao deletar recursos no Cloudinary.');
                }
            }
           

            // 4. Delete the property from Realtime Database
            await remove(propertyRef);

            toast({ title: 'Sucesso!', description: 'Imóvel e todos os seus arquivos foram excluídos.' });
        } catch (error) {
            console.error("Erro ao excluir imóvel:", error);
            toast({ title: "Erro ao excluir", description: error instanceof Error ? error.message : "Ocorreu um erro inesperado.", variant: "destructive" });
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
                <CardTitle>Imóveis Ativos</CardTitle>
                <CardDescription>Gerencie todos os seus imóveis cadastrados e visíveis no site.</CardDescription>
              </div>
              <div className="flex gap-2">
                <Button asChild size="sm" variant="outline" className="ml-auto gap-1">
                    <Link href="/admin/imoveis/arquivados">
                        <Archive className="h-3.5 w-3.5" />
                        Ver Arquivados
                    </Link>
                </Button>
                <Button asChild size="sm" className="gap-1">
                    <Link href="/admin/imoveis/adicionar">
                        <PlusCircle className="h-3.5 w-3.5" />
                        Adicionar Imóvel
                    </Link>
                </Button>
              </div>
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
                  <TableHead>Transação</TableHead>
                  <TableHead>Preço</TableHead>
                  <TableHead>
                    <span className="sr-only">Ações</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {properties.length > 0 ? (
                  properties.map((prop) => (
                    <TableRow key={prop.id} className={cn(prop.status === 'arquivado' && 'bg-muted/50 hover:bg-muted/80')}>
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
                          <Badge variant={prop.status === 'arquivado' ? 'outline' : 'secondary'} className={cn(prop.status === 'arquivado' && 'text-amber-600 border-amber-500/50', 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20')}>
                            {prop.status === 'arquivado' ? 'Arquivado' : 'Ativo'}
                          </Badge>
                       </TableCell>
                       <TableCell>{prop.propertyType}</TableCell>
                      <TableCell className="hidden md:table-cell">{prop.neighborhood}, {prop.city}</TableCell>
                       <TableCell>
                          <Badge variant={prop.transactionType === 'venda' ? 'default' : 'secondary'}>
                            {prop.transactionType === 'venda' ? 'Venda' : 'Aluguel'}
                          </Badge>
                       </TableCell>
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
                              onClick={() => handleArchiveToggle(prop)}
                           >
                            {prop.status === 'arquivado' ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
                              <span className="sr-only">{prop.status === 'arquivado' ? 'Desarquivar' : 'Arquivar'}</span>
                           </Button>
                           <Button
                              aria-haspopup="true"
                              size="icon"
                              variant="ghost"
                              onClick={() => handleDelete(prop.id)}
                           >
                              <Trash2 className="h-4 w-4 text-destructive" />
                              <span className="sr-only">Excluir</span>
                           </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} className="h-24 text-center">
                      Nenhum imóvel cadastrado.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
        </CardContent>
    </Card>
  );
}
