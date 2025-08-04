'use client';

import { ChevronLeft, ChevronRight, Search, Settings, PanelLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ViewType } from '@/app/admin/agenda/page';

interface AgendaHeaderProps {
  currentDateTitle: string;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  view: ViewType;
  onViewChange: (view: ViewType) => void;
  isDesktop: boolean;
  onSidebarToggle: () => void;
}

export function AgendaHeader({ currentDateTitle, onPrev, onNext, onToday, view, onViewChange, isDesktop, onSidebarToggle }: AgendaHeaderProps) {
  return (
    <header className="flex items-center justify-between border-b p-2 flex-shrink-0">
      <div className="flex items-center gap-2 md:gap-4">
        {!isDesktop && (
           <Button variant="ghost" size="icon" onClick={onSidebarToggle}>
              <PanelLeft />
              <span className="sr-only">Abrir Menu</span>
           </Button>
        )}
        <h1 className="text-lg md:text-xl font-semibold capitalize w-32 md:w-auto truncate">{currentDateTitle}</h1>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={onPrev}><ChevronLeft /></Button>
          <Button variant="outline" size={isDesktop ? 'default' : 'sm'} onClick={onToday}>Hoje</Button>
          <Button variant="ghost" size="icon" onClick={onNext}><ChevronRight /></Button>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="hidden md:inline-flex"><Search /></Button>
        <Select value={view} onValueChange={(value) => onViewChange(value as ViewType)}>
          <SelectTrigger className="w-[100px] md:w-[120px]">
            <SelectValue placeholder="Visualizar" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="day">Dia</SelectItem>
            <SelectItem value="week">Semana</SelectItem>
            <SelectItem value="month">Mês</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="ghost" size="icon" className="hidden md:inline-flex"><Settings /></Button>
      </div>
    </header>
  );
}
