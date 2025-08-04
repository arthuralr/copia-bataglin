'use client';

import { Event } from '@/types';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar, Clock, MapPin, User, Home, Type, Edit, Trash2, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { getDatabase, ref, remove } from 'firebase/database';
import { app } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent } from '../ui/dialog';
import { EventForm } from './event-form';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface EventPopoverProps {
  event: Event;
  children: React.ReactNode;
}

const eventTypeLabels: { [key: string]: string } = {
  reuniao: 'Reunião com cliente',
  visita: 'Visita a imóvel',
  ligacao: 'Ligar para cliente',
  'follow-up': 'Follow-up',
  assinatura: 'Assinatura de contrato',
};

const priorityColors: { [key: string]: string } = {
    baixa: 'bg-blue-500 text-blue-500',
    media: 'bg-yellow-500 text-yellow-500',
    alta: 'bg-red-500 text-red-500',
};

const priorityLabels: { [key: string]: string } = {
    baixa: 'Baixa',
    media: 'Média',
    alta: 'Alta',
}

export function EventPopover({ event, children }: EventPopoverProps) {
  const { toast } = useToast();
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const handleDelete = () => {
    if (window.confirm('Tem certeza que deseja excluir este evento?')) {
      const db = getDatabase(app);
      const eventRef = ref(db, `events/${event.id}`);
      remove(eventRef).then(() => {
        toast({ title: 'Sucesso', description: 'Evento excluído.' });
        setIsPopoverOpen(false);
      }).catch(err => {
        toast({ title: 'Erro', description: 'Não foi possível excluir o evento.', variant: 'destructive' });
      });
    }
  };

  const handleEditClick = () => {
    setIsEditModalOpen(true);
    // No need to close popover here, it will be closed by the onFinished callback of the form
  }

  return (
    <>
      <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
        <PopoverTrigger asChild onClick={(e) => e.stopPropagation()}>{children}</PopoverTrigger>
        <PopoverContent className="w-80 p-0" onClick={(e) => e.stopPropagation()}>
            <div className="p-4 space-y-3">
                <div className="flex items-start justify-between">
                     <h3 className="text-lg font-semibold flex items-center gap-2">
                         {event.title}
                     </h3>
                     <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleEditClick}><Edit className="h-4 w-4"/></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleDelete}><Trash2 className="h-4 w-4 text-destructive"/></Button>
                     </div>
                </div>
                
                <p className="flex items-center gap-2 text-sm"><Clock className="h-4 w-4 text-muted-foreground" /> {format(new Date(event.start), 'd MMM, HH:mm', { locale: ptBR })} - {format(new Date(event.end), 'HH:mm')}</p>
                <p className="flex items-center gap-2 text-sm capitalize"><span className={cn("w-3 h-3 rounded-full", priorityColors[event.priority])}></span> {priorityLabels[event.priority]}</p>
                <p className="flex items-center gap-2 text-sm"><Type className="h-4 w-4 text-muted-foreground" /> {eventTypeLabels[event.eventType]}</p>
                {event.location && <p className="flex items-center gap-2 text-sm"><MapPin className="h-4 w-4 text-muted-foreground" /> {event.location}</p>}
                {event.clientId && <p className="flex items-center gap-2 text-sm"><User className="h-4 w-4 text-muted-foreground" /> Cliente ID: {event.clientId}</p>}
                {event.propertyId && <p className="flex items-center gap-2 text-sm"><Home className="h-4 w-4 text-muted-foreground" /> Imóvel ID: {event.propertyId}</p>}
                {event.description && <p className="text-sm text-muted-foreground pt-2 whitespace-pre-wrap">{event.description}</p>}
            </div>
        </PopoverContent>
      </Popover>
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
          <DialogContent>
              <EventForm event={event} onFinished={() => { setIsEditModalOpen(false); setIsPopoverOpen(false); }} />
          </DialogContent>
      </Dialog>
    </>
  );
}
