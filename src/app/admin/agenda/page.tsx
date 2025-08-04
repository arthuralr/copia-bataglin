'use client';

import { useState } from 'react';
import { add, sub, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { AgendaHeader } from '@/components/agenda/agenda-header';
import { AgendaSidebar } from '@/components/agenda/agenda-sidebar';
import { MonthView } from '@/components/agenda/month-view';
import { WeekView } from '@/components/agenda/week-view';
import { DayView } from '@/components/agenda/day-view';
import { Event } from '@/types';
import { getDatabase, ref, onValue } from 'firebase/database';
import { app } from '@/lib/firebase';
import { useEffect } from 'react';

export type ViewType = 'month' | 'week' | 'day';

export default function AgendaPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<ViewType>('month');
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCalendars, setSelectedCalendars] = useState<Record<string, boolean>>({
      'andre': true,
      'aniversarios': true,
      'atende_facil': true,
      'tarefas': true,
  });

   useEffect(() => {
    const db = getDatabase(app);
    const eventsRef = ref(db, 'events');
    const unsubscribe = onValue(eventsRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            const eventList = Object.keys(data).map(key => ({
                id: key,
                ...data[key]
            }));
            setEvents(eventList);
        } else {
            setEvents([]);
        }
        setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handlePrev = () => {
    if (view === 'month') setCurrentDate(sub(currentDate, { months: 1 }));
    if (view === 'week') setCurrentDate(sub(currentDate, { weeks: 1 }));
    if (view === 'day') setCurrentDate(sub(currentDate, { days: 1 }));
  };

  const handleNext = () => {
    if (view === 'month') setCurrentDate(add(currentDate, { months: 1 }));
    if (view === 'week') setCurrentDate(add(currentDate, { weeks: 1 }));
    if (view === 'day') setCurrentDate(add(currentDate, { days: 1 }));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };
  
  const filteredEvents = events.filter(event => selectedCalendars[event.calendarId]);

  const dateTitle = () => {
      if (view === 'month') return format(currentDate, "MMMM 'de' yyyy", { locale: ptBR });
      if (view === 'week') {
           const start = format(currentDate, 'd');
           const end = format(add(currentDate, { days: 6 }), 'd');
           const monthYear = format(currentDate, "MMMM 'de' yyyy", { locale: ptBR });
           return `${start} - ${end} de ${monthYear}`;
      }
      return format(currentDate, "d 'de' MMMM 'de' yyyy", { locale: ptBR });
  }

  return (
    <div className="flex h-full w-full bg-background text-foreground overflow-hidden">
      <AgendaSidebar 
        currentDate={currentDate} 
        onDateSelect={setCurrentDate}
        selectedCalendars={selectedCalendars}
        onCalendarToggle={setSelectedCalendars}
      />
      <div className="flex flex-1 flex-col overflow-hidden">
        <AgendaHeader
          currentDateTitle={dateTitle()}
          onPrev={handlePrev}
          onNext={handleNext}
          onToday={handleToday}
          view={view}
          onViewChange={setView}
        />
        <main className="flex-1 overflow-y-auto p-4">
          {view === 'month' && <MonthView currentDate={currentDate} events={filteredEvents} />}
          {view === 'week' && <WeekView currentDate={currentDate} events={filteredEvents} />}
          {view === 'day' && <DayView currentDate={currentDate} events={filteredEvents} />}
        </main>
      </div>
    </div>
  );
}