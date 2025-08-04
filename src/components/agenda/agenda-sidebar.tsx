'use client';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Plus } from 'lucide-react';
import { EventForm } from './event-form';
import { useState } from 'react';
import { Dialog, DialogTrigger, DialogContent } from '../ui/dialog';

interface AgendaSidebarProps {
    currentDate: Date;
    onDateSelect: (date: Date) => void;
}

export function AgendaSidebar({ currentDate, onDateSelect }: AgendaSidebarProps) {
    const [isModalOpen, setIsModalOpen] = useState(false);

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
        </aside>
    )
}
