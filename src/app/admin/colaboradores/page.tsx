'use client';
import { useState, useEffect } from 'react';
import { getDatabase, ref, onValue, remove } from 'firebase/database';
import { app } from '@/lib/firebase';
import type { UserProfile } from '@/types';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { PlusCircle, Trash2, Shield, User as UserIcon } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { CollaboratorForm } from '@/components/collaborator-form';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/context/auth-context';

export default function AdminCollaboratorsPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { user } = useAuth();


  useEffect(() => {
    const db = getDatabase(app);
    const usersRef = ref(db, 'users');

    const unsubscribeUsers = onValue(usersRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const userList = Object.keys(data).map((key) => ({
          uid: key,
          ...data[key],
        }));
        setUsers(userList);
      } else {
        setUsers([]);
      }
      setLoading(false);
    });

    return () => unsubscribeUsers();
  }, []);

  const handleDelete = (uid: string) => {
    // Note: This only removes the user from the database, not from Firebase Auth.
    // A proper implementation would require a backend function to delete the auth user.
    if (window.confirm('Tem certeza que deseja remover este colaborador? Esta ação não pode ser desfeita.')) {
      if (uid === user?.uid) {
        alert("Você não pode remover a si mesmo.");
        return;
      }
      const db = getDatabase(app);
      const userRef = ref(db, `users/${uid}`);
      remove(userRef);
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
            <CardTitle>Colaboradores</CardTitle>
            <CardDescription>Gerencie os usuários e suas permissões.</CardDescription>
          </div>
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="ml-auto gap-1">
                <PlusCircle className="h-3.5 w-3.5" />
                Adicionar Colaborador
              </Button>
            </DialogTrigger>
            <DialogContent>
                <CollaboratorForm onFinished={() => setIsModalOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Permissão</TableHead>
              <TableHead>
                <span className="sr-only">Ações</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length > 0 ? (
              users.map((u) => (
                <TableRow key={u.uid}>
                  <TableCell className="font-medium flex items-center gap-2">
                    <UserIcon className='h-4 w-4 text-muted-foreground' />{u.name}
                  </TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>
                    <Badge variant={u.role === 'admin' ? 'default' : 'secondary'}>
                      <Shield className="h-3 w-3 mr-1" />
                      {u.role === 'admin' ? 'Admin' : 'Colaborador'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className='flex gap-2'>
                      {user?.uid !== u.uid && (
                         <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleDelete(u.uid)}
                         >
                            <Trash2 className="h-4 w-4 text-destructive" />
                            <span className="sr-only">Excluir</span>
                         </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center">
                  Nenhum colaborador encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
