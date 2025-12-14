export enum DayType {
  OFFICE = 'OFFICE',
  HOME = 'HOME',
  TRIP = 'TRIP',
  SICK_VACATION = 'SICK_VACATION',
}

export interface Settings {
  distanceKm: number;
  workDaysPerWeek: number;
  homeOfficeRate: number; // e.g., 6.00
  maxHomeOfficeDays: number; // e.g., 210
  commuteRateUnder21: number; // e.g., 0.30
  commuteRateOver20: number; // e.g., 0.38
  standardDeduction: number; // e.g., 1230
}

export interface TripDetails {
  startLocation: string;
  endLocation: string;
  durationHours: number; // Used to calculate Verpflegungsmehraufwand manually or just track
  reimbursement: number; // EUR amount if calculated manually
}

export interface DayEntry {
  date: string; // ISO YYYY-MM-DD
  type: DayType;
  note?: string;
  tripDetails?: TripDetails;
}

export interface Expense {
  id: string;
  name: string;
  date: string;
  amount: number;
  category: string;
}

export interface TaxState {
  entries: Record<string, DayEntry>;
  holidays: Record<string, string>; // date (YYYY-MM-DD) -> name
  settings: Settings;
  expenses: Expense[];
  
  // Actions
  setSettings: (settings: Partial<Settings>) => void;
  setDayEntry: (date: string, type: DayType, details?: Partial<DayEntry>) => void;
  removeDayEntry: (date: string) => void;
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  removeExpense: (id: string) => void;
  setHoliday: (date: string, name: string) => void;
  removeHoliday: (date: string) => void;
  resetData: () => void;
  importData: (data: any) => void;
}