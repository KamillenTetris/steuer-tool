import React, { useState, useMemo } from 'react';
import { useTaxStore } from '../store/useTaxStore';
import { ChevronLeft, ChevronRight, CheckSquare, Square, X, Calendar as CalendarIcon, Briefcase, Palmtree, Home, MapPin } from 'lucide-react';
import { DayDialog } from './DayDialog';
import { DAY_TYPE_COLORS } from '../constants';
import { DayType } from '../types';
import { Button } from './ui/Button';

const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

export const CalendarView = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDateStr, setSelectedDateStr] = useState<string | null>(null);
  
  // Multi-select state
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedDates, setSelectedDates] = useState<Set<string>>(new Set());

  const { entries, holidays, setDayEntry, removeDayEntry } = useTaxStore();

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const days = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay(); 
    const startDayIndex = firstDay === 0 ? 6 : firstDay - 1;
    return { days, startDayIndex };
  };

  const { days, startDayIndex } = getDaysInMonth(currentDate);

  // Jahres-Statistik
  const yearStats = useMemo(() => {
    const year = currentDate.getFullYear();
    let totalWeekdays = 0;
    let holidaysOnWeekdays = 0;
    let officeCount = 0;
    let homeCount = 0;
    let vacationSickCount = 0;
    let tripCount = 0;

    const startOfYear = new Date(year, 0, 1);
    const endOfYear = new Date(year, 11, 31);
    
    for (let d = new Date(startOfYear); d <= endOfYear; d.setDate(d.getDate() + 1)) {
      const dayOfWeek = d.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const dateStr = d.toISOString().split('T')[0];

      if (!isWeekend) {
        totalWeekdays++;
        if (holidays[dateStr]) holidaysOnWeekdays++;
      }

      const entry = entries[dateStr];
      if (entry) {
        if (entry.type === DayType.OFFICE) officeCount++;
        if (entry.type === DayType.HOME) homeCount++;
        if (entry.type === DayType.TRIP) tripCount++;
        if (entry.type === DayType.SICK_VACATION) vacationSickCount++;
      }
    }

    const potentialWorkDays = totalWeekdays - holidaysOnWeekdays;
    return {
      year,
      potentialWorkDays,
      officeCount,
      homeCount,
      tripCount,
      vacationSickCount
    };
  }, [currentDate.getFullYear(), entries, holidays]);

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  const handleDayClick = (day: number) => {
    const dateStr = new Date(currentDate.getFullYear(), currentDate.getMonth(), day, 12).toISOString().split('T')[0];
    if (isSelectionMode) {
      const newSelected = new Set(selectedDates);
      newSelected.has(dateStr) ? newSelected.delete(dateStr) : newSelected.add(dateStr);
      setSelectedDates(newSelected);
    } else {
      setSelectedDateStr(dateStr);
      setDialogOpen(true);
    }
  };

  const toggleSelectionMode = () => {
    setIsSelectionMode(!isSelectionMode);
    setSelectedDates(new Set());
  };

  const applyBulkAction = (type: DayType) => {
    selectedDates.forEach(date => setDayEntry(date, type));
    setSelectedDates(new Set());
    setIsSelectionMode(false);
  };

  const clearBulkSelection = () => {
    selectedDates.forEach(date => removeDayEntry(date));
    setSelectedDates(new Set());
    setIsSelectionMode(false);
  };

  const renderDays = () => {
    const dayElements = [];
    for (let i = 0; i < startDayIndex; i++) dayElements.push(<div key={`empty-${i}`} className="min-h-[60px] md:min-h-[100px] bg-secondary/5 border-r border-b border-border/50" />);

    for (let d = 1; d <= days; d++) {
      const dateObj = new Date(currentDate.getFullYear(), currentDate.getMonth(), d, 12);
      const dateStr = dateObj.toISOString().split('T')[0];
      const entry = entries[dateStr];
      const holidayName = holidays[dateStr];
      const isToday = new Date().toISOString().split('T')[0] === dateStr;
      const isSelectedInBulk = selectedDates.has(dateStr);
      const isWeekend = dateObj.getDay() === 0 || dateObj.getDay() === 6;

      let bgColor = 'hover:bg-secondary/50';
      if (isWeekend) bgColor = 'bg-muted/30';
      
      let contentColor = '';
      let badge = null;

      if (entry) {
        if (entry.type === DayType.OFFICE) { bgColor = 'bg-blue-500/10 hover:bg-blue-500/20'; contentColor = 'text-blue-600 dark:text-blue-400'; badge = 'Büro'; }
        if (entry.type === DayType.HOME) { bgColor = 'bg-emerald-500/10 hover:bg-emerald-500/20'; contentColor = 'text-emerald-600 dark:text-emerald-400'; badge = 'HO'; }
        if (entry.type === DayType.TRIP) { bgColor = 'bg-purple-500/10 hover:bg-purple-500/20'; contentColor = 'text-purple-600 dark:text-purple-400'; badge = 'Reise'; }
        if (entry.type === DayType.SICK_VACATION) { bgColor = 'bg-rose-500/10 hover:bg-rose-500/20'; contentColor = 'text-rose-600 dark:text-rose-400'; badge = 'Frei'; }
      } else if (isToday) {
        bgColor = 'bg-primary/5 ring-1 ring-inset ring-primary';
      }

      const selectionRing = isSelectedInBulk ? 'ring-2 ring-primary ring-inset z-10 bg-primary/10' : '';

      dayElements.push(
        <div
          key={d}
          onClick={() => handleDayClick(d)}
          className={`
            relative min-h-[60px] md:min-h-[100px] border-r border-b border-border/50 p-2 cursor-pointer transition-all
            flex flex-col
            ${bgColor} ${selectionRing}
          `}
        >
          <div className="flex justify-between items-start">
            <span className={`text-sm font-medium ${isToday ? 'text-primary font-bold' : ''} ${holidayName ? 'text-red-500' : ''}`}>
              {d}
            </span>
            {isSelectionMode && (
              <div className="opacity-80">
                {isSelectedInBulk ? <CheckSquare size={16} className="text-primary" /> : <Square size={16} className="text-muted-foreground" />}
              </div>
            )}
          </div>
          
          <div className="flex-1 flex flex-col justify-end gap-1">
             {holidayName && !entry && (
               <span className="text-[10px] text-red-500 truncate font-medium leading-tight">{holidayName}</span>
             )}
             
             {entry && (
               <div className={`text-xs font-bold truncate ${contentColor}`}>
                 {badge}
               </div>
             )}
          </div>
        </div>
      );
    }
    return dayElements;
  };

  return (
    <div className="flex flex-col md:flex-row gap-6 h-full pb-20 md:pb-0">
      
      {/* 1. SECTION: The Calendar Grid (Now First -> Left on Desktop) */}
      <div className="flex-1 bg-card rounded-xl border shadow-sm overflow-hidden flex flex-col h-fit">
        {/* Weekday Header */}
        <div className="grid grid-cols-7 border-b bg-secondary/30">
          {WEEKDAYS.map(day => (
            <div key={day} className="py-3 text-center text-sm font-semibold text-muted-foreground border-r last:border-r-0 border-border/50">
              {day}
            </div>
          ))}
        </div>
        {/* Days Grid */}
        <div className="grid grid-cols-7 select-none">
          {renderDays()}
        </div>
      </div>

      {/* 2. SECTION: Controls & Stats (Now Second -> Right on Desktop) */}
      <div className="w-full md:w-72 flex flex-col gap-6 shrink-0">
        
        {/* Navigation Card */}
        <div className="bg-card border rounded-xl p-4 shadow-sm space-y-4">
           <div className="flex items-center justify-between">
              <button onClick={prevMonth} className="p-2 hover:bg-secondary rounded-lg transition-colors"><ChevronLeft size={20} /></button>
              <div className="text-center">
                 <div className="text-lg font-bold">{currentDate.toLocaleDateString('de-DE', { month: 'long' })}</div>
                 <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{currentDate.getFullYear()}</div>
              </div>
              <button onClick={nextMonth} className="p-2 hover:bg-secondary rounded-lg transition-colors"><ChevronRight size={20} /></button>
           </div>
           
           <Button 
            variant={isSelectionMode ? "primary" : "outline"} 
            className="w-full justify-center" 
            onClick={toggleSelectionMode}
          >
            {isSelectionMode ? <CheckSquare className="mr-2 h-4 w-4" /> : <Square className="mr-2 h-4 w-4" />}
            {isSelectionMode ? 'Fertig' : 'Mehrfachauswahl'}
          </Button>

          {/* Bulk Action Menu */}
          {isSelectionMode && (
             <div className="pt-4 border-t grid grid-cols-2 gap-2 animate-in slide-in-from-top-2">
                 <button onClick={() => applyBulkAction(DayType.OFFICE)} className="bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 p-2 rounded text-xs font-bold text-center">Büro</button>
                 <button onClick={() => applyBulkAction(DayType.HOME)} className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 p-2 rounded text-xs font-bold text-center">Home</button>
                 <button onClick={() => applyBulkAction(DayType.TRIP)} className="bg-purple-500/10 hover:bg-purple-500/20 text-purple-600 p-2 rounded text-xs font-bold text-center">Reise</button>
                 <button onClick={() => applyBulkAction(DayType.SICK_VACATION)} className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 p-2 rounded text-xs font-bold text-center">Frei</button>
                 <button onClick={clearBulkSelection} className="col-span-2 border hover:bg-destructive hover:text-white p-2 rounded text-xs font-medium flex items-center justify-center gap-1 transition-colors"><X size={12}/> Auswahl Löschen</button>
             </div>
          )}
        </div>

        {/* Stats Summary Card */}
        <div className="bg-card border rounded-xl p-4 shadow-sm space-y-4">
           <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground pb-2 border-b">
              <CalendarIcon size={16} /> Übersicht {yearStats.year}
           </div>
           
           <div className="space-y-3">
             <div className="flex justify-between items-center text-sm">
               <div className="flex items-center gap-2 text-muted-foreground">
                 <Briefcase size={14} className="text-blue-500" /> Büro
               </div>
               <span className="font-bold">{yearStats.officeCount}</span>
             </div>
             
             <div className="flex justify-between items-center text-sm">
               <div className="flex items-center gap-2 text-muted-foreground">
                 <Home size={14} className="text-emerald-500" /> Homeoffice
               </div>
               <span className="font-bold">{yearStats.homeCount}</span>
             </div>

             <div className="flex justify-between items-center text-sm">
               <div className="flex items-center gap-2 text-muted-foreground">
                 <MapPin size={14} className="text-purple-500" /> Reise
               </div>
               <span className="font-bold">{yearStats.tripCount}</span>
             </div>
             
             <div className="pt-2 border-t flex justify-between items-center text-sm">
               <div className="flex items-center gap-2 text-muted-foreground">
                 <Palmtree size={14} className="text-rose-500" /> Urlaub/Krank
               </div>
               <span className="font-bold">{yearStats.vacationSickCount}</span>
             </div>
           </div>
           
           <div className="bg-secondary/30 rounded p-2 text-center mt-2">
             <div className="text-xs text-muted-foreground">Offene Arbeitstage</div>
             <div className="text-xl font-bold text-foreground">
                {yearStats.potentialWorkDays - (yearStats.officeCount + yearStats.homeCount + yearStats.tripCount + yearStats.vacationSickCount)}
             </div>
           </div>
        </div>

      </div>

      {selectedDateStr && !isSelectionMode && (
        <DayDialog
          isOpen={dialogOpen}
          onClose={() => setDialogOpen(false)}
          date={selectedDateStr}
          currentEntry={entries[selectedDateStr]}
          onSave={(type, details) => setDayEntry(selectedDateStr, type, details)}
          onClear={() => removeDayEntry(selectedDateStr)}
        />
      )}
    </div>
  );
};