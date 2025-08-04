'use client';
import { useState, useEffect } from 'react';
import { getDatabase, ref, onValue, remove } from 'firebase/database';
import { app } from '@/lib/firebase';
import type { Client, Property } from '@/types';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { PlusCircle, Trash2, Pencil, User, Mail, Phone, Home } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [properties, setProperties] = useState<{[key: string]: Property}>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const db = getDatabase(app);
    const clientsRef = ref(db, 'clients');
    const propertiesRef = ref(db, 'properties');

    const unsubscribeClients = onValue(clientsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const clientList = Object.keys(data)
          .map((key) => ({
            id: key,
            ...data[key],
          }))
          .sort((a, b) => b.createdAt - a.createdAt);
        setClients(clientList);
      } else {
        setClients([]);
      }
      setLoading(false);
    });

    const unsubscribeProperties = onValue(propertiesRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            setProperties(data);
        } else {
            setProperties({});
        }
    });

    return () => {
        unsubscribeClients();
        unsubscribeProperties();
    }

  }, []);

  const handleDelete = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este cliente?')) {
      const db = getDatabase(app);
      const clientRef = ref(db, `clients/${id}`);
      remove(clientRef);
    }
  };
  
  const getPropertyName = (propertyId?: string) => {
    if(!propertyId || !properties[propertyId]) return 'Nenhum';
    const prop = properties[propertyId];
    return `${prop.referenceCode} - ${prop.propertyType} em ${prop.city}`
  }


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
                <CardTitle>Clientes</CardTitle>
                <CardDescription>Gerencie seus clientes e leads.</CardDescription>
              </div>
              <Button asChild size="sm" className="ml-auto gap-1">
                  <Link href="/admin/clientes/adicionar">
                      <PlusCircle className="h-3.5 w-3.5" />
                      Adicionar Cliente
                  </Link>
              </Button>
          </div>
        </CardHeader>
        <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead className="hidden md:table-cell">Email</TableHead>
                  <TableHead className="hidden md:table-cell">Telefone</TableHead>
                  <TableHead>Imóvel Associado</TableHead>
                  <TableHead>
                    <span className="sr-only">Ações</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {clients.length > 0 ? (
                  clients.map((client) => (
                    <TableRow key={client.id}>
                       <TableCell className="font-medium flex items-center gap-2"><User className='h-4 w-4 text-muted-foreground'/>{client.name}</TableCell>
                       <TableCell className="hidden md:table-cell"><Mail className='h-4 w-4 text-muted-foreground inline-block mr-2'/>{client.email}</TableCell>
                       <TableCell className="hidden md:table-cell"><Phone className='h-4 w-4 text-muted-foreground inline-block mr-2'/>{client.phone}</TableCell>
                       <TableCell>
                         <div className="flex items-center gap-2 text-muted-foreground">
                            <Home className='h-4 w-4'/>
                            <span>{getPropertyName(client.propertyId)}</span>
                         </div>
                        </TableCell>
                      <TableCell>
                        <div className='flex gap-2'>
                           <Button asChild aria-haspopup="true" size="icon" variant="ghost">
                              <Link href={`/admin/clientes/editar/${client.id}`}>
                                <Pencil className="h-4 w-4" />
                                <span className="sr-only">Editar</span>
                              </Link>
                           </Button>
                           <Button
                              aria-haspopup="true"
                              size="icon"
                              variant="ghost"
                              onClick={() => handleDelete(client.id)}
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
                    <TableCell colSpan={5} className="h-24 text-center">
                      Nenhum cliente cadastrado.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
        </CardContent>
    </Card>
  );
}
