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
import { useMediaQuery } from '@/hooks/use-media-query';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { PanelLeft } from 'lucide-react';

export type ViewType = 'month' | 'week' | 'day';

export default function AgendaPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<ViewType>('month');
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const isDesktop = useMediaQuery('(min-width: 1024px)');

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
  
  const dateTitle = (short = false) => {
      if (view === 'month') {
        return format(currentDate, short ? 'MMM yyyy' : "MMMM 'de' yyyy", { locale: ptBR });
      }
      if (view === 'week') {
           const start = format(currentDate, 'd');
           const end = format(add(currentDate, { days: 6 }), 'd MMM');
           const monthYear = format(currentDate, "MMMM 'de' yyyy", { locale: ptBR });
           return short ? `${start} - ${end}` : `${start} - ${format(add(currentDate, { days: 6 }), "d 'de' MMMM 'de' yyyy", { locale: ptBR })}`;
      }
      return format(currentDate, short ? "d MMM yyyy" : "d 'de' MMMM 'de' yyyy", { locale: ptBR });
  }

  const sidebarContent = (
      <AgendaSidebar 
        currentDate={currentDate} 
        onDateSelect={(date) => {
          setCurrentDate(date);
          if (!isDesktop) setIsSidebarOpen(false);
        }}
      />
  );

  return (
    <div className="flex h-full w-full flex-col">
       <AgendaHeader
          currentDateTitle={dateTitle(!isDesktop)}
          onPrev={handlePrev}
          onNext={handleNext}
          onToday={handleToday}
          view={view}
          onViewChange={setView}
          isDesktop={isDesktop}
          onSidebarToggle={() => setIsSidebarOpen(true)}
        />
      <div className="flex flex-1 overflow-hidden">
        {isDesktop ? (
          sidebarContent
        ) : (
          <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
             <SheetContent side="left" className="p-0 w-80">
                {sidebarContent}
             </SheetContent>
          </Sheet>
        )}
        <main className="flex-1 overflow-y-auto p-2 md:p-4">
          {loading ? (
            <div className="w-full h-full flex items-center justify-center">Carregando...</div>
          ) : (
            <>
              {view === 'month' && <MonthView currentDate={currentDate} events={events} />}
              {view === 'week' && <WeekView currentDate={currentDate} events={events} />}
              {view === 'day' && <DayView currentDate={currentDate} events={events} />}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
