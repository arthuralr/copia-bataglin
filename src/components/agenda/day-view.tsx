'use client';
import { format, startOfDay, endOfDay, eachHourOfInterval, isSameDay } from 'date-fns';
import { Event } from '@/types';
import { EventPopover } from './event-popover';
import { cn } from '@/lib/utils';


interface DayViewProps {
  currentDate: Date;
  events: Event[];
}

const priorityColors: { [key: string]: string } = {
    baixa: 'bg-blue-500 border-blue-700',
    media: 'bg-yellow-500 border-yellow-700',
    alta: 'bg-red-500 border-red-700',
};


export function DayView({ currentDate, events }: DayViewProps) {
  const dayStart = startOfDay(currentDate);
  const dayEnd = endOfDay(currentDate);
  const hours = eachHourOfInterval({ start: dayStart, end: dayEnd });

  const dayEvents = events.filter(e => isSameDay(new Date(e.start), currentDate));

  return (
    <div className="flex flex-col h-full">
      <div className="grid grid-cols-1 divide-y border-t bg-background">
        {hours.map((hour, index) => (
          <div key={index} className="h-24 relative grid grid-cols-[auto_1fr] gap-x-2">
            <div className="text-xs text-right text-muted-foreground pr-2 pt-1">
              {format(hour, 'HH:mm')}
            </div>
            <div className="border-l pl-2 relative">
                {dayEvents.filter(e => new Date(e.start).getHours() === hour.getHours()).map(event => {
                    const topPosition = (new Date(event.start).getMinutes() / 60) * 100;
                    const eventStartDate = new Date(event.start);
                    const eventEndDate = new Date(event.end);
                    const durationInMinutes = (eventEndDate.getTime() - eventStartDate.getTime()) / (1000 * 60);
                    const height = (durationInMinutes / 60) * 100; // Height as a percentage of the hour block (h-24 -> 96px)

                    return (
                        <EventPopover key={event.id} event={event}>
                             <div 
                                className={cn(
                                    "absolute w-[calc(100%-1rem)] p-2 text-xs rounded-lg text-white shadow-md z-10 overflow-hidden border-l-4",
                                    priorityColors[event.priority]
                                )}
                                style={{
                                    top: `${topPosition}%`,
                                    height: `${Math.max(height, 15)}%`, // min height
                                }}
                            >
                                <p className="font-bold truncate">{event.title}</p>
                                <p className="truncate">{format(eventStartDate, 'HH:mm')} - {format(eventEndDate, 'HH:mm')}</p>
                            </div>
                        </EventPopover>
                    )
                })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
