'use client';
import { format, startOfWeek, eachDayOfInterval, isToday, eachHourOfInterval, startOfDay, endOfDay, isSameDay } from 'date-fns';
import { Event } from '@/types';
import { cn } from '@/lib/utils';
import { EventPopover } from './event-popover';

interface WeekViewProps {
  currentDate: Date;
  events: Event[];
}

const priorityColors: { [key: string]: string } = {
    baixa: 'bg-blue-500 border-blue-700',
    media: 'bg-yellow-500 border-yellow-700',
    alta: 'bg-red-500 border-red-700',
};


export function WeekView({ currentDate, events }: WeekViewProps) {
  const weekStart = startOfWeek(currentDate);
  const weekDays = eachDayOfInterval({ start: weekStart, end: new Date(weekStart.getTime() + 6 * 24 * 60 * 60 * 1000) });
  const hours = eachHourOfInterval({ start: startOfDay(currentDate), end: endOfDay(currentDate) });

  const getEventsForSlot = (day: Date, hour: Date) => {
    return events.filter(e => {
        const eventDate = new Date(e.start);
        return isSameDay(eventDate, day) && eventDate.getHours() === hour.getHours();
    });
  };

  return (
    <div className="flex flex-col h-full">
       <div className="grid grid-cols-[auto_1fr] sticky top-0 bg-background z-10 shadow-sm">
         <div className="w-14"></div>
         <div className="grid grid-cols-7 border-l">
            {weekDays.map(day => (
                <div key={day.toString()} className={cn("text-center py-2 border-r", { 'text-primary font-bold': isToday(day)})}>
                    <p className="text-xs uppercase">{format(day, 'EEE')}</p>
                    <p className="text-2xl">{format(day, 'd')}</p>
                </div>
            ))}
         </div>
       </div>

      <div className="grid grid-cols-[auto_1fr] flex-1">
        {/* Hour markers */}
        <div className="w-14">
             {hours.map((hour, index) => (
              <div key={index} className="h-24 text-xs text-right text-muted-foreground pr-2 -mt-2">
                {format(hour, 'HH:mm')}
              </div>
            ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 border-l">
          {weekDays.map(day => (
            <div key={day.toString()} className="border-r relative">
              {hours.map((hour, hourIndex) => (
                   <div key={hourIndex} className="h-24 border-t"></div>
              ))}
               {/* Place events on top of the grid */}
               {events.filter(e => isSameDay(new Date(e.start), day)).map(event => {
                    const eventStart = new Date(event.start);
                    const eventEnd = new Date(event.end);
                    const top = (eventStart.getHours() * 60 + eventStart.getMinutes()) / (24 * 60) * 100;
                    const durationInMinutes = (eventEnd.getTime() - eventStart.getTime()) / (1000 * 60);
                    const height = (durationInMinutes / (24*60)) * 100;
                    
                    return (
                        <EventPopover key={event.id} event={event}>
                            <div 
                                className={cn(
                                    "absolute w-[calc(100%-0.5rem)] ml-1 p-2 text-xs rounded-lg text-white shadow-md z-10 overflow-hidden border-l-4",
                                    priorityColors[event.priority]
                                )}
                                style={{
                                    top: `${top}%`,
                                    height: `${height}%`,
                                    minHeight: '24px'
                                }}
                            >
                                <p className="font-bold truncate">{event.title}</p>
                                <p className="truncate">{format(eventStart, 'HH:mm')}</p>
                            </div>
                        </EventPopover>
                    );
               })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
