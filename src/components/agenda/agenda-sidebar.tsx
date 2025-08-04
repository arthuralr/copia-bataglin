'use client';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Plus } from 'lucide-react';
import { EventForm } from './event-form';
import { useState } from 'react';
import { Dialog, DialogTrigger, DialogContent } from '../ui/dialog';

interface AgendaSidebarProps {
    currentDate: Date;
    onDateSelect: (date: Date) => void;
    selectedCalendars: Record<string, boolean>;
    onCalendarToggle: (calendars: Record<string, boolean>) => void;
}

const calendars = [
    { id: 'andre', label: 'André Luiz da Rosa', color: 'bg-blue-500' },
    { id: 'aniversarios', label: 'Aniversários', color: 'bg-green-500' },
    { id: 'atende_facil', label: 'Atende Fácil - André', color: 'bg-yellow-500' },
    { id: 'tarefas', label: 'Tarefas', color: 'bg-red-500' },
]

export function AgendaSidebar({ currentDate, onDateSelect, selectedCalendars, onCalendarToggle }: AgendaSidebarProps) {
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleToggle = (id: string) => {
        onCalendarToggle({
            ...selectedCalendars,
            [id]: !selectedCalendars[id],
        });
    };

    return (
        <aside className="w-64 border-r p-4 space-y-6">
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogTrigger asChild>
                    <Button size="lg" className="w-full">
                        <Plus className="mr-2" /> Criar Evento
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <EventForm onFinished={() => setIsModalOpen(false)} />
                </DialogContent>
            </Dialog>
            <div className="flex justify-center">
              <Calendar
                  mode="single"
                  selected={currentDate}
                  onSelect={(date) => date && onDateSelect(date)}
                  className="rounded-md border"
                  month={currentDate}
                  onMonthChange={onDateSelect}
              />
            </div>
            <div className="space-y-2">
                <h3 className="font-semibold text-sm">Minhas agendas</h3>
                {calendars.map(cal => (
                    <div key={cal.id} className="flex items-center space-x-2">
                        <Checkbox
                            id={cal.id}
                            checked={selectedCalendars[cal.id]}
                            onCheckedChange={() => handleToggle(cal.id)}
                            className={`data-[state=checked]:${cal.color}`}
                        />
                        <Label htmlFor={cal.id} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                            {cal.label}
                        </Label>
                    </div>
                ))}
            </div>
        </aside>
    )
}
