'use client';
import { useState, useEffect } from 'react';
import { getDatabase, ref, onValue, remove, update } from 'firebase/database';
import { app } from '@/lib/firebase';
import type { Client } from '@/types';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Trash2, User, Mail, Phone, Home, CheckSquare, Filter } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const db = getDatabase(app);
    const clientsRef = ref(db, 'clients');

    const unsubscribeLeads = onValue(clientsRef, (snapshot) => {
      const data = snapshot.val();
      const updates: { [key: string]: any } = {};
      const leadList: Client[] = [];
      
      if (data) {
        Object.keys(data).forEach(key => {
          const client = { id: key, ...data[key] };
          if (client.lead) {
            leadList.push(client);
            // Mark unread leads as read
            if (client.viewed === false) {
              updates[`clients/${key}/viewed`] = true;
            }
          }
        });
        
        leadList.sort((a, b) => b.createdAt - a.createdAt);
        setLeads(leadList);
        
        // Apply the updates to mark leads as viewed
        if (Object.keys(updates).length > 0) {
          update(ref(db), updates);
        }
      } else {
        setLeads([]);
      }
      setLoading(false);
    });

    return () => {
        unsubscribeLeads();
    }
  }, []);

  const handleDelete = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este lead?')) {
      const db = getDatabase(app);
      const clientRef = ref(db, `clients/${id}`);
      remove(clientRef);
    }
  };
  
  const getInterestText = (client: Client) => {
    if (client.interestPropertyId && client.interestPropertyReference) {
        return (
            <div className="flex items-center gap-2">
                <Home className='h-4 w-4'/>
                <Button variant="link" asChild className="p-0 h-auto">
                    <Link href={`/portal/imoveis/${client.interestPropertyId}`} target="_blank">
                        {client.interestPropertyReference}
                    </Link>
                </Button>
            </div>
        )
    }
    if (client.interestService) {
        return (
            <div className="flex items-center gap-2">
                <CheckSquare className='h-4 w-4' />
                <span>{client.interestService}</span>
            </div>
        )
    }
    return 'Nenhum interesse específico';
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
                <CardTitle>Leads Capturados</CardTitle>
                <CardDescription>Gerencie os leads capturados através do site.</CardDescription>
              </div>
          </div>
        </CardHeader>
        <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead className="hidden md:table-cell">Email</TableHead>
                  <TableHead className="hidden md:table-cell">Telefone</TableHead>
                  <TableHead>Interesse</TableHead>
                  <TableHead className="hidden lg:table-cell">Origem</TableHead>
                  <TableHead>
                    <span className="sr-only">Ações</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leads.length > 0 ? (
                  leads.map((lead) => (
                    <TableRow key={lead.id}>
                       <TableCell className="font-medium flex items-center gap-2"><User className='h-4 w-4 text-muted-foreground'/>{lead.name}</TableCell>
                       <TableCell className="hidden md:table-cell"><Mail className='h-4 w-4 text-muted-foreground inline-block mr-2'/>{lead.email}</TableCell>
                       <TableCell className="hidden md:table-cell"><Phone className='h-4 w-4 text-muted-foreground inline-block mr-2'/>{lead.phone}</TableCell>
                       <TableCell>
                         <div className="text-muted-foreground">
                            {getInterestText(lead)}
                         </div>
                        </TableCell>
                         <TableCell className="hidden lg:table-cell">
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <Filter className='h-4 w-4'/>
                                <span>{lead.source || 'Não especificada'}</span>
                            </div>
                        </TableCell>
                      <TableCell>
                        <div className='flex gap-2'>
                           <Button
                              aria-haspopup="true"
                              size="icon"
                              variant="ghost"
                              onClick={() => handleDelete(lead.id)}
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
                    <TableCell colSpan={6} className="h-24 text-center">
                      Nenhum lead capturado.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
        </CardContent>
    </Card>
  );
}
