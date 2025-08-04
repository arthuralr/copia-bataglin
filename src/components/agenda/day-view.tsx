'use client';
import { format, startOfDay, endOfDay, eachHourOfInterval, isSameDay } from 'date-fns';
import { Event } from '@/types';

interface DayViewProps {
  currentDate: Date;
  events: Event[];
}

export function DayView({ currentDate, events }: DayViewProps) {
  const dayStart = startOfDay(currentDate);
  const dayEnd = endOfDay(currentDate);
  const hours = eachHourOfInterval({ start: dayStart, end: dayEnd });

  const dayEvents = events.filter(e => isSameDay(new Date(e.start), currentDate));

  return (
    <div className="flex flex-col">
      <div className="grid grid-cols-1 divide-y border-t">
        {hours.map((hour, index) => (
          <div key={index} className="h-20 relative grid grid-cols-[auto_1fr] gap-x-2">
            <div className="text-xs text-right text-muted-foreground pr-2 pt-1">
              {format(hour, 'HH:mm')}
            </div>
            <div className="border-l pl-2 relative">
                {dayEvents.filter(e => new Date(e.start).getHours() === hour.getHours()).map(event => (
                    <div key={event.id} className="absolute w-full pr-2" style={{ top: `${new Date(event.start).getMinutes() / 60 * 100}%`}}>
                       <div className="bg-primary text-primary-foreground rounded-md p-2 text-sm shadow">
                            <p className="font-bold">{event.title}</p>
                            <p>{format(new Date(event.start), 'HH:mm')} - {format(new Date(event.end), 'HH:mm')}</p>
                        </div>
                    </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}