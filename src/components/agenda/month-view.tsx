'use client';

import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isToday, getDay } from 'date-fns';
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

const calendarColors: { [key: string]: string } = {
    andre: 'bg-blue-500',
    aniversarios: 'bg-green-500',
    atende_facil: 'bg-yellow-500',
    tarefas: 'bg-red-500',
};


export function MonthView({ currentDate, events }: MonthViewProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const days = eachDayOfInterval({ start: startDate, end: endDate });
  const weekDays = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB'];

  const handleDayClick = (day: Date) => {
    setSelectedDate(day);
    setIsModalOpen(true);
  }

  const getEventsForDay = (day: Date) => {
    return events.filter(e => getDay(new Date(e.start)) === getDay(day) && isSameMonth(new Date(e.start), day))
                 .sort((a,b) => new Date(a.start).getTime() - new Date(b.start).getTime());
  };

  return (
    <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <div className="grid grid-cols-7 border-t border-l">
        {weekDays.map(day => (
            <div key={day} className="text-center font-semibold text-xs py-2 border-r border-b">
            {day}
            </div>
        ))}
        {days.map((day, index) => {
            const dayEvents = getEventsForDay(day);
            return (
            <div
                key={index}
                className={cn('h-36 border-r border-b p-1 overflow-hidden flex flex-col', {
                'bg-muted/40': !isSameMonth(day, currentDate),
                })}
                onClick={() => handleDayClick(day)}
            >
                <span className={cn('font-medium', { 'text-primary font-bold': isToday(day) })}>
                {format(day, 'd')}
                </span>
                <div className="flex-1 overflow-y-auto space-y-1 mt-1 pr-1">
                    {dayEvents.map(event => (
                       <EventPopover key={event.id} event={event}>
                           <div 
                             onClick={(e) => e.stopPropagation()} 
                             className={cn("text-xs p-1 rounded-md text-white truncate", calendarColors[event.calendarId] || 'bg-gray-400')}
                           >
                            {format(new Date(event.start), 'HH:mm')} {event.title}
                           </div>
                       </EventPopover>
                    ))}
                </div>
            </div>
            );
        })}
        </div>
         <DialogContent>
            {selectedDate && <EventForm onFinished={() => setIsModalOpen(false)} event={{ start: selectedDate.toISOString() } as any} />}
        </DialogContent>
    </Dialog>
  );
}