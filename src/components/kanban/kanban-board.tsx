'use client';
import { useState, useEffect } from 'react';
import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { KanbanColumn } from './kanban-column';
import type { Client, Transaction, Category, Property } from '@/types';
import { getDatabase, ref, update, onValue } from 'firebase/database';
import { app } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ClientForm } from '@/components/client-form';
import { TransactionForm } from '@/components/finance/transaction-form';

interface KanbanBoardProps {
    clients: Client[];
}

const columnsConfig = [
  { id: 'novo-lead', title: 'Novos Leads' },
  { id: 'em-contato', title: 'Em Contato' },
  { id: 'visita-agendada', title: 'Visita Agendada' },
  { id: 'proposta-enviada', title: 'Proposta Enviada' },
  { id: 'negociacao', title: 'Em Negociação' },
  { id: 'vendido', title: 'Vendido' },
  { id: 'perdido', title: 'Perdido' },
];

export function KanbanBoard({ clients: initialClients }: KanbanBoardProps) {
  const [clients, setClients] = useState(initialClients);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [transactionForClient, setTransactionForClient] = useState<Partial<Transaction> | undefined>(undefined);
  const [properties, setProperties] = useState<Property[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    setClients(initialClients);
  }, [initialClients]);
  
  useEffect(() => {
    const db = getDatabase(app);
    const propertiesRef = ref(db, 'properties');
    const categoriesRef = ref(db, 'financialCategories');

    const unsubProperties = onValue(propertiesRef, (snapshot) => {
        const data = snapshot.val();
        setProperties(data ? Object.keys(data).map(key => ({...data[key], id: key})) : []);
    });
    const unsubCategories = onValue(categoriesRef, (snapshot) => {
        const data = snapshot.val();
        setCategories(data ? Object.keys(data).map(key => ({...data[key], id: key})) : []);
    });

    return () => {
        unsubProperties();
        unsubCategories();
    }
  }, []);

  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) {
      return;
    }

    if (destination.droppableId === source.droppableId && destination.index === source.index) {
      return;
    }
    
    const movedClient = clients.find(c => c.id === draggableId);
    if (movedClient) {
        // Optimistic UI Update
        const updatedClients = clients.map(c => 
            c.id === draggableId ? { ...c, pipelineStatus: destination.droppableId } : c
        );
        setClients(updatedClients);

        // Prepare data for Firebase update
        const updates: { [key: string]: any } = {
            pipelineStatus: destination.droppableId,
        };

        if (source.droppableId === 'novo-lead' && destination.droppableId !== 'novo-lead') {
            updates.lead = false;
        }

        const hasNoPreferences = !movedClient.interestType && !movedClient.interestPropertyReference;
        if (destination.droppableId === 'visita-agendada' && hasNoPreferences) {
            setSelectedClient(movedClient);
            setIsClientModalOpen(true);
        }
        
        if (destination.droppableId === 'vendido') {
            setSelectedClient(movedClient);
            setTransactionForClient({
                type: 'income',
                description: `Comissão da venda para o cliente ${movedClient.name}`,
                propertyId: movedClient.interestPropertyId || undefined,
                date: new Date(),
            });
            setIsTransactionModalOpen(true);
        }

        const db = getDatabase(app);
        const clientRef = ref(db, `clients/${draggableId}`);
        update(clientRef, updates)
            .then(() => {
                toast({
                    title: "Status Atualizado!",
                    description: `Cliente movido para "${columnsConfig.find(c => c.id === destination.droppableId)?.title}".`
                })
            })
            .catch((error) => {
                console.error("Failed to update status:", error);
                toast({
                    title: "Erro na Atualização",
                    description: "Não foi possível atualizar o status. Revertendo.",
                    variant: "destructive"
                });
                setClients(initialClients);
            })
    }
  };
  
  const handleCloseModal = () => {
    setIsClientModalOpen(false);
    setSelectedClient(null);
  }
  
  const handleCloseTransactionModal = () => {
    setIsTransactionModalOpen(false);
    setTransactionForClient(undefined);
    setSelectedClient(null);
  }

  return (
    <>
        <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-4">
            {columnsConfig.map(column => (
            <KanbanColumn
                key={column.id}
                columnId={column.id}
                title={column.title}
                clients={clients.filter(c => (c.pipelineStatus || 'novo-lead') === column.id)}
            />
            ))}
        </div>
        </DragDropContext>
        
        <Dialog open={isClientModalOpen} onOpenChange={setIsClientModalOpen}>
            <DialogContent className="max-w-2xl">
                 {selectedClient && (
                    <>
                        <DialogHeader>
                            <DialogTitle>Adicionar Preferências do Cliente</DialogTitle>
                            <DialogDescription>
                                O cliente foi movido para "Visita Agendada". Adicione as preferências de imóvel para continuar.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="py-4">
                           <ClientForm client={selectedClient} onFinished={handleCloseModal} />
                        </div>
                    </>
                 )}
            </DialogContent>
        </Dialog>
        
        <Dialog open={isTransactionModalOpen} onOpenChange={setIsTransactionModalOpen}>
            <DialogContent className="max-w-2xl">
                 {transactionForClient && (
                    <TransactionForm 
                        transaction={transactionForClient} 
                        onFinished={handleCloseTransactionModal} 
                        categories={categories}
                        properties={properties}
                    />
                 )}
            </DialogContent>
        </Dialog>
    </>
  );
}
