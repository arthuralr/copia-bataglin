'use client';
import { Droppable } from '@hello-pangea/dnd';
import { KanbanCard } from './kanban-card';
import type { Client } from '@/types';
import { ScrollArea } from '../ui/scroll-area';

interface KanbanColumnProps {
  columnId: string;
  title: string;
  clients: Client[];
}

export function KanbanColumn({ columnId, title, clients }: KanbanColumnProps) {
  return (
    <div className="w-72 flex-shrink-0">
        <div className="bg-muted rounded-t-lg p-3">
            <h2 className="font-semibold text-sm flex justify-between items-center">
                {title}
                <span className="text-xs font-normal bg-primary/20 text-primary-foreground px-2 py-0.5 rounded-full">
                    {clients.length}
                </span>
            </h2>
        </div>
        <Droppable droppableId={columnId}>
        {(provided, snapshot) => (
            <ScrollArea
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`bg-muted/50 p-2 rounded-b-lg transition-colors duration-200 ${snapshot.isDraggingOver ? 'bg-primary/10' : ''}`}
                style={{ height: 'calc(100vh - 220px)'}}
            >
                <div className="space-y-3">
                    {clients.map((client, index) => (
                        <KanbanCard key={client.id} client={client} index={index} />
                    ))}
                    {provided.placeholder}
                </div>
            </ScrollArea>
        )}
        </Droppable>
    </div>
  );
}
