'use client';
import { useState, useEffect } from 'react';
import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { KanbanColumn } from './kanban-column';
import type { Client } from '@/types';
import { getDatabase, ref, update } from 'firebase/database';
import { app } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';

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
  const { toast } = useToast();

  useEffect(() => {
    setClients(initialClients);
  }, [initialClients]);

  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) {
      return;
    }

    if (destination.droppableId === source.droppableId && destination.index === source.index) {
      return;
    }
    
    // Optimistic UI Update
    const movedClient = clients.find(c => c.id === draggableId);
    if (movedClient) {
        const updatedClients = clients.map(c => 
            c.id === draggableId ? { ...c, pipelineStatus: destination.droppableId } : c
        );
        setClients(updatedClients);

        // Prepare data for Firebase update
        const updates: { [key: string]: any } = {
            pipelineStatus: destination.droppableId,
        };

        // If moved from "novo-lead", convert to client
        if (source.droppableId === 'novo-lead' && destination.droppableId !== 'novo-lead') {
            updates.lead = false;
        }

        // Update Firebase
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
                // Revert optimistic update
                setClients(initialClients);
            })
    }
  };

  return (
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
  );
}
