'use client';

import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isToday, getDay, isSameDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Event } from '@/types';
import { cn } from '@/lib/utils';
import { EventPopover } from './event-popover';
import { Dialog, DialogContent, DialogTrigger } from '../ui/dialog';
import { EventForm } from './event-form';
import { useState } from 'react';

interface MonthViewProps {
  currentDate: Date;
  events: Event[];
}

const priorityColors: { [key: string]: string } = {
    baixa: 'bg-blue-500 hover:bg-blue-600',
    media: 'bg-yellow-500 hover:bg-yellow-600',
    alta: 'bg-red-500 hover:bg-red-600',
};


export function MonthView({ currentDate, events }: MonthViewProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Partial<Event> | undefined>(undefined);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const days = eachDayOfInterval({ start: startDate, end: endDate });
  const weekDays = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB'];

  const handleDayClick = (day: Date) => {
    const formatForInput = (date: Date) => {
        const d = new Date(date);
        const tzoffset = d.getTimezoneOffset() * 60000;
        const localISOTime = (new Date(d.getTime() - tzoffset)).toISOString().slice(0, 16);
        return localISOTime;
    }
    setSelectedEvent({ start: day.toISOString(), end: day.toISOString() });
    setIsModalOpen(true);
  }
  
  const handleFinished = () => {
    setIsModalOpen(false);
    setSelectedEvent(undefined);
  }

  const getEventsForDay = (day: Date) => {
    return events.filter(e => isSameDay(new Date(e.start), day))
                 .sort((a,b) => new Date(a.start).getTime() - new Date(b.start).getTime());
  };

  return (
    <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <div className="grid grid-cols-7 border-t border-l bg-background">
        {weekDays.map(day => (
            <div key={day} className="text-center font-semibold text-xs py-2 border-r border-b text-muted-foreground">
            {day}
            </div>
        ))}
        {days.map((day, index) => {
            const dayEvents = getEventsForDay(day);
            return (
            <div
                key={index}
                className={cn('h-28 md:h-36 border-r border-b p-1 overflow-hidden flex flex-col cursor-pointer hover:bg-muted/50 transition-colors duration-200', {
                'bg-muted/30': !isSameMonth(day, currentDate),
                })}
                onClick={() => handleDayClick(day)}
            >
                <span className={cn('font-medium text-sm self-end md:self-start', { 'text-primary font-bold bg-primary/20 rounded-full h-6 w-6 flex items-center justify-center': isToday(day) })}>
                {format(day, 'd')}
                </span>
                <div className="flex-1 overflow-y-auto space-y-1 mt-1 pr-1">
                    {dayEvents.map(event => (
                       <EventPopover key={event.id} event={event}>
                           <div 
                             onClick={(e) => e.stopPropagation()} 
                             className={cn("text-xs p-1 rounded-md text-white truncate", priorityColors[event.priority] || 'bg-gray-400')}
                           >
                            <span className="hidden md:inline">{format(new Date(event.start), 'HH:mm')}</span> {event.title}
                           </div>
                       </EventPopover>
                    ))}
                </div>
            </div>
            );
        })}
        </div>
         <DialogContent>
            <EventForm onFinished={handleFinished} event={selectedEvent} />
        </DialogContent>
    </Dialog>
  );
}
