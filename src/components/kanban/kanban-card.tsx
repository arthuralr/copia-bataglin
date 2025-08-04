'use client';
import { Draggable } from '@hello-pangea/dnd';
import type { Client } from '@/types';
import { Card, CardContent } from '../ui/card';
import { Phone, Home, User, Pencil } from 'lucide-react';
import { Button } from '../ui/button';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface KanbanCardProps {
  client: Client;
  index: number;
}

export function KanbanCard({ client, index }: KanbanCardProps) {
  const router = useRouter();

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    router.push(`/admin/clientes/editar/${client.id}`);
  }

  return (
    <Draggable draggableId={client.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          style={{
            ...provided.draggableProps.style,
          }}
          className="group"
        >
            <Card className={`hover:shadow-md transition-shadow duration-200 ${snapshot.isDragging ? 'bg-card shadow-lg ring-2 ring-primary' : ''}`}>
                <CardContent className="p-3 space-y-2 relative">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="absolute top-1 right-1 h-7 w-7 opacity-0 group-hover:opacity-100"
                      onClick={handleEditClick}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>

                    <p className="font-semibold text-sm flex items-center gap-2 pr-6"><User className="h-4 w-4 text-primary" />{client.name}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-2"><Phone className="h-3 w-3"/>{client.phone}</p>
                    {client.interestPropertyReference && (
                       <div className="text-xs text-muted-foreground flex items-center gap-2">
                            <Home className="h-3 w-3"/>
                            <Button variant="link" asChild className="p-0 h-auto text-xs">
                                <Link href={`/imovel/${client.interestPropertyId}`} target="_blank">
                                    Ref: {client.interestPropertyReference}
                                </Link>
                            </Button>
                       </div>
                    )}
                </CardContent>
            </Card>
        </div>
      )}
    </Draggable>
  );
}
