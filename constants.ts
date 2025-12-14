import { Settings, DayType } from './types';
import { Building2, Home, Train, Palmtree } from 'lucide-react';

export const DEFAULT_SETTINGS: Settings = {
  distanceKm: 15,
  workDaysPerWeek: 5,
  homeOfficeRate: 6.00,
  maxHomeOfficeDays: 210, // 2023 onwards
  commuteRateUnder21: 0.30,
  commuteRateOver20: 0.38,
  standardDeduction: 1230, // Werbungskostenpauschale 2023 onwards
};

export const DAY_TYPE_LABELS: Record<DayType, string> = {
  [DayType.OFFICE]: 'Büro',
  [DayType.HOME]: 'Homeoffice',
  [DayType.TRIP]: 'Dienstreise',
  [DayType.SICK_VACATION]: 'Urlaub/Krank',
};

export const DAY_TYPE_COLORS: Record<DayType, string> = {
  [DayType.OFFICE]: 'bg-blue-500 text-white',
  [DayType.HOME]: 'bg-emerald-500 text-white',
  [DayType.TRIP]: 'bg-purple-500 text-white',
  [DayType.SICK_VACATION]: 'bg-rose-400 text-white',
};

// Helper for icons mapping
export const DAY_TYPE_ICONS = {
  [DayType.OFFICE]: Building2,
  [DayType.HOME]: Home,
  [DayType.TRIP]: Train,
  [DayType.SICK_VACATION]: Palmtree,
};
