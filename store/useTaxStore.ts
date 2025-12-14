import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { TaxState, DayType, Settings, DayEntry } from '../types';
import { DEFAULT_SETTINGS } from '../constants';
import { v4 as uuidv4 } from 'uuid';

export const useTaxStore = create<TaxState>()(
  persist(
    (set) => ({
      entries: {},
      holidays: {},
      settings: DEFAULT_SETTINGS,
      expenses: [],

      setSettings: (newSettings) =>
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        })),

      setDayEntry: (date, type, details) =>
        set((state) => {
          const newEntry: DayEntry = {
            date,
            type,
            ...details,
          };
          return {
            entries: {
              ...state.entries,
              [date]: newEntry,
            },
          };
        }),

      removeDayEntry: (date) =>
        set((state) => {
          const newEntries = { ...state.entries };
          delete newEntries[date];
          return { entries: newEntries };
        }),

      setHoliday: (date, name) =>
        set((state) => ({
          holidays: {
            ...state.holidays,
            [date]: name,
          },
        })),

      removeHoliday: (date) =>
        set((state) => {
          const newHolidays = { ...state.holidays };
          delete newHolidays[date];
          return { holidays: newHolidays };
        }),

      addExpense: (expense) =>
        set((state) => ({
          expenses: [
            ...state.expenses,
            { ...expense, id: uuidv4() },
          ],
        })),

      removeExpense: (id) =>
        set((state) => ({
          expenses: state.expenses.filter((e) => e.id !== id),
        })),

      resetData: () => set({ entries: {}, expenses: [], holidays: {} }),

      importData: (data) => set({
        settings: data.settings || DEFAULT_SETTINGS,
        entries: data.entries || {},
        holidays: data.holidays || {},
        expenses: data.expenses || []
      }),
    }),
    {
      name: 'tax-tracker-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);