'use client';

import { ChevronLeft, ChevronRight, Search, Settings } from 'lucide-react';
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
}

export function AgendaHeader({ currentDateTitle, onPrev, onNext, onToday, view, onViewChange }: AgendaHeaderProps) {
  return (
    <header className="flex items-center justify-between border-b p-2">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-semibold capitalize">{currentDateTitle}</h1>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={onPrev}><ChevronLeft /></Button>
          <Button variant="outline" onClick={onToday}>Hoje</Button>
          <Button variant="ghost" size="icon" onClick={onNext}><ChevronRight /></Button>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon"><Search /></Button>
        <Select value={view} onValueChange={(value) => onViewChange(value as ViewType)}>
          <SelectTrigger className="w-[120px]">
            <SelectValue placeholder="Visualizar" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="day">Dia</SelectItem>
            <SelectItem value="week">Semana</SelectItem>
            <SelectItem value="month">Mês</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="ghost" size="icon"><Settings /></Button>
      </div>
    </header>
  );
}