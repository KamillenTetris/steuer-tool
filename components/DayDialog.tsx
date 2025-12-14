import React, { useEffect, useState } from 'react';
import { X, Check, CalendarDays } from 'lucide-react';
import { DayType, DayEntry } from '../types';
import { DAY_TYPE_COLORS, DAY_TYPE_ICONS, DAY_TYPE_LABELS } from '../constants';
import { Button } from './ui/Button';
import { useTaxStore } from '../store/useTaxStore';

interface DayDialogProps {
  isOpen: boolean;
  onClose: () => void;
  date: string;
  currentEntry?: DayEntry;
  onSave: (type: DayType, details?: any) => void;
  onClear: () => void;
}

export const DayDialog: React.FC<DayDialogProps> = ({
  isOpen,
  onClose,
  date,
  currentEntry,
  onSave,
  onClear,
}) => {
  // Allow null to represent "No work status selected"
  const [selectedType, setSelectedType] = useState<DayType | null>(DayType.OFFICE);
  const [tripReimbursement, setTripReimbursement] = useState('');
  
  // Holiday state
  const { holidays, setHoliday, removeHoliday } = useTaxStore();
  const [isHoliday, setIsHoliday] = useState(false);
  const [holidayName, setHolidayName] = useState('Feiertag');

  useEffect(() => {
    if (isOpen) {
      // Load Status
      if (currentEntry) {
        setSelectedType(currentEntry.type);
        setTripReimbursement(currentEntry.tripDetails?.reimbursement?.toString() || '');
      } else {
        // If opening a new day, default to OFFICE unless it's already a holiday in store
        // If it is a holiday, start with null selection
        const isAlreadyHoliday = !!holidays[date];
        setSelectedType(isAlreadyHoliday ? null : DayType.OFFICE);
        setTripReimbursement('');
      }

      // Load Holiday
      const existingHolidayName = holidays[date];
      if (existingHolidayName) {
        setIsHoliday(true);
        setHolidayName(existingHolidayName);
      } else {
        setIsHoliday(false);
        setHolidayName('Feiertag');
      }
    }
  }, [isOpen, currentEntry, date, holidays]);

  // Mutual exclusion logic
  const handleHolidayChange = (checked: boolean) => {
    setIsHoliday(checked);
    if (checked) {
      setSelectedType(null); // Clear work status if holiday is checked
    }
  };

  const handleTypeSelect = (type: DayType) => {
    setSelectedType(type);
    setIsHoliday(false); // Clear holiday if work status is selected
  };

  if (!isOpen) return null;

  const formattedDate = new Date(date).toLocaleDateString('de-DE', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handleSave = () => {
    // 1. Handle Holiday
    if (isHoliday) {
      setHoliday(date, holidayName || 'Feiertag');
    } else {
      removeHoliday(date);
    }

    // 2. Handle Work Entry
    if (selectedType) {
      // If a type is selected, save/update it
      let details = undefined;
      if (selectedType === DayType.TRIP) {
        details = {
          reimbursement: parseFloat(tripReimbursement) || 0,
        };
      }
      onSave(selectedType, details);
    } else {
      // If no type is selected (e.g. it's a holiday or user deselected), 
      // but there was an entry before, we must remove it.
      if (currentEntry) {
        onClear();
      }
    }
    
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-background rounded-lg shadow-lg w-full max-w-md border overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b">
          <h3 className="font-semibold">{formattedDate}</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X size={20} />
          </button>
        </div>
        
        <div className="p-4 space-y-6">
          {/* Work Status Selection */}
          <div>
            <label className="text-sm font-medium mb-3 block text-muted-foreground">Arbeitsstatus</label>
            <div className="grid grid-cols-2 gap-3">
              {Object.values(DayType).map((type) => {
                const Icon = DAY_TYPE_ICONS[type];
                const isSelected = selectedType === type;
                return (
                  <button
                    key={type}
                    onClick={() => handleTypeSelect(type)}
                    className={`
                      relative flex flex-col items-center justify-center p-4 rounded-lg border-2 transition-all
                      ${isSelected 
                        ? 'border-primary bg-primary/5' 
                        : 'border-transparent bg-secondary hover:bg-secondary/80'}
                    `}
                  >
                    <Icon className={`mb-2 ${isSelected ? 'text-primary' : 'text-muted-foreground'}`} size={24} />
                    <span className={`text-sm font-medium ${isSelected ? 'text-primary' : 'text-muted-foreground'}`}>
                      {DAY_TYPE_LABELS[type]}
                    </span>
                    {isSelected && (
                      <div className="absolute top-2 right-2 text-primary">
                        <Check size={14} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {selectedType === DayType.TRIP && (
            <div className="bg-secondary/30 p-3 rounded-md border space-y-2">
              <label className="text-sm font-medium">Reisekosten / Verpflegungsmehraufwand (€)</label>
              <input 
                type="number"
                value={tripReimbursement}
                onChange={(e) => setTripReimbursement(e.target.value)}
                placeholder="z.B. 28.00"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          )}

          {/* Holiday Section */}
          <div className="pt-4 border-t">
            <div className="flex items-center gap-3">
              <div className="flex items-center h-5">
                <input
                  id="holiday-checkbox"
                  type="checkbox"
                  checked={isHoliday}
                  onChange={(e) => handleHolidayChange(e.target.checked)}
                  className="h-5 w-5 rounded border-input text-primary focus:ring-primary"
                />
              </div>
              <div className="flex-1">
                <label htmlFor="holiday-checkbox" className="font-medium text-sm block cursor-pointer">
                  Ist dies ein Feiertag?
                </label>
                {isHoliday && (
                  <input
                    type="text"
                    value={holidayName}
                    onChange={(e) => setHolidayName(e.target.value)}
                    placeholder="Name des Feiertags"
                    className="mt-2 flex h-8 w-full rounded-md border border-input bg-background px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                )}
              </div>
              <CalendarDays className={isHoliday ? "text-red-500" : "text-muted-foreground"} size={20} />
            </div>
          </div>
        </div>

        <div className="p-4 border-t bg-secondary/20 flex gap-2 justify-end">
          {currentEntry && (
             <Button variant="destructive" onClick={() => { onClear(); onClose(); }} className="mr-auto">
               Eintrag Löschen
             </Button>
          )}
          <Button variant="outline" onClick={onClose}>Abbrechen</Button>
          <Button onClick={handleSave}>Speichern</Button>
        </div>
      </div>
    </div>
  );
};