'use client';
import { format, startOfWeek, eachDayOfInterval, isToday, eachHourOfInterval, startOfDay, endOfDay } from 'date-fns';
import { Event } from '@/types';
import { cn } from '@/lib/utils';
import { EventPopover } from './event-popover';

interface WeekViewProps {
  currentDate: Date;
  events: Event[];
}

const calendarColors: { [key: string]: string } = {
    andre: 'bg-blue-500',
    aniversarios: 'bg-green-500',
    atende_facil: 'bg-yellow-500',
    tarefas: 'bg-red-500',
};


export function WeekView({ currentDate, events }: WeekViewProps) {
  const weekStart = startOfWeek(currentDate);
  const weekDays = eachDayOfInterval({ start: weekStart, end: new Date(weekStart.getTime() + 6 * 24 * 60 * 60 * 1000) });
  const hours = eachHourOfInterval({ start: startOfDay(currentDate), end: endOfDay(currentDate) });

  const getEventsForHour = (day: Date, hour: number) => {
      return events.filter(e => {
        const eventDate = new Date(e.start);
        return eventDate.getDate() === day.getDate() && 
               eventDate.getMonth() === day.getMonth() &&
               eventDate.getFullYear() === day.getFullYear() &&
               eventDate.getHours() === hour;
      })
  }

  return (
    <div className="flex flex-col">
       <div className="grid grid-cols-[auto_1fr] sticky top-0 bg-background z-10">
         <div className="w-14"></div>
         <div className="grid grid-cols-7 border-l">
            {weekDays.map(day => (
                <div key={day.toString()} className={cn("text-center py-2 border-r", { 'text-primary font-bold': isToday(day)})}>
                    <p className="text-xs">{format(day, 'EEE')}</p>
                    <p className="text-2xl">{format(day, 'd')}</p>
                </div>
            ))}
         </div>
       </div>

      <div className="grid grid-cols-[auto_1fr] flex-1">
        {/* Hour markers */}
        <div className="w-14">
             {hours.map((hour, index) => (
              <div key={index} className="h-20 text-xs text-right text-muted-foreground pr-2 pt-1">
                {format(hour, 'HH:mm')}
              </div>
            ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 border-l">
          {weekDays.map(day => (
            <div key={day.toString()} className="border-r">
              {hours.map((hour, hourIndex) => {
                const hourEvents = getEventsForHour(day, hour.getHours());
                return (
                   <div key={hourIndex} className="h-20 border-t p-1 relative">
                       {hourEvents.map(event => (
                           <EventPopover key={event.id} event={event}>
                             <div className={cn("text-xs p-1 rounded-md text-white truncate cursor-pointer", calendarColors[event.calendarId] || 'bg-gray-400')}>
                               {event.title}
                             </div>
                           </EventPopover>
                       ))}
                   </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}