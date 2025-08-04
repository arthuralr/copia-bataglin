'use client';
import { useState, useEffect } from 'react';
import { getDatabase, ref, onValue } from 'firebase/database';
import { app } from '@/lib/firebase';
import type { Client } from '@/types';
import { KanbanBoard } from '@/components/kanban/kanban-board';
import { Skeleton } from '@/components/ui/skeleton';

export default function KanbanPage() {
    const [clients, setClients] = useState<Client[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const db = getDatabase(app);
        const clientsRef = ref(db, 'clients');
        const unsubscribe = onValue(clientsRef, (snapshot) => {
            const data = snapshot.val();
            const loadedClients = data ? Object.keys(data).map(key => ({ id: key, ...data[key] })) : [];
            setClients(loadedClients);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    if (loading) {
        return (
            <div className="p-4 lg:p-6 space-y-4">
                 <Skeleton className="h-8 w-1/4" />
                 <div className="flex gap-4">
                    <Skeleton className="h-[60vh] w-1/4" />
                    <Skeleton className="h-[60vh] w-1/4" />
                    <Skeleton className="h-[60vh] w-1/4" />
                    <Skeleton className="h-[60vh] w-1/4" />
                 </div>
            </div>
        )
    }

    return (
        <div className="p-1 lg:p-2">
            <div className="mb-6">
                <h1 className="text-lg font-semibold md:text-2xl">Funil de Vendas</h1>
            </div>
            <KanbanBoard clients={clients} />
        </div>
    );
}
