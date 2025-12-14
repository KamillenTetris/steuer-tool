import { DayType, Settings, DayEntry, Expense } from '../types';

export const calculateCommuteValue = (distance: number, settings: Settings): number => {
  if (distance <= 0) return 0;
  
  // First 20km
  const firstZone = Math.min(distance, 20) * settings.commuteRateUnder21;
  
  // Above 20km
  const secondZone = Math.max(0, distance - 20) * settings.commuteRateOver20;
  
  // One way distance is used for the calculation per day? 
  // German tax law: "Entfernungspauschale" is per kilometer of distance (one-way) per working day.
  return firstZone + secondZone;
};

export const calculateTaxStats = (
  entries: Record<string, DayEntry>,
  expenses: Expense[],
  settings: Settings
) => {
  let homeOfficeDays = 0;
  let officeDays = 0;
  let tripDays = 0;
  let sickDays = 0;
  
  let tripReimbursementTotal = 0;

  Object.values(entries).forEach((entry) => {
    switch (entry.type) {
      case DayType.HOME:
        homeOfficeDays++;
        break;
      case DayType.OFFICE:
        officeDays++;
        break;
      case DayType.TRIP:
        tripDays++;
        if (entry.tripDetails?.reimbursement) {
            tripReimbursementTotal += Number(entry.tripDetails.reimbursement);
        }
        break;
      case DayType.SICK_VACATION:
        sickDays++;
        break;
    }
  });

  // Home Office Pauschale
  // Limited to max days (usually 210 in 2023+)
  const cappedHomeDays = Math.min(homeOfficeDays, settings.maxHomeOfficeDays);
  const homeOfficeValue = cappedHomeDays * settings.homeOfficeRate;

  // Pendlerpauschale (Office Days)
  const dailyCommuteValue = calculateCommuteValue(settings.distanceKm, settings);
  const commuteValue = officeDays * dailyCommuteValue;

  // Expenses Sum
  const expensesTotal = expenses.reduce((sum, exp) => sum + Number(exp.amount), 0);

  // Total
  const calculatedTotal = homeOfficeValue + commuteValue + tripReimbursementTotal + expensesTotal;
  
  const reachedThreshold = calculatedTotal >= settings.standardDeduction;
  const missingToThreshold = Math.max(0, settings.standardDeduction - calculatedTotal);
  
  // Progress percentage (capped at 100 for UI, but logic handles overflow)
  const progressPercent = Math.min(100, (calculatedTotal / settings.standardDeduction) * 100);

  return {
    homeOfficeDays,
    officeDays,
    tripDays,
    sickDays,
    cappedHomeDays,
    homeOfficeValue,
    commuteValue,
    dailyCommuteValue,
    expensesTotal,
    tripReimbursementTotal,
    calculatedTotal,
    reachedThreshold,
    missingToThreshold,
    progressPercent,
    standardDeduction: settings.standardDeduction
  };
};
