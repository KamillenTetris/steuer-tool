import React from 'react';
import { useTaxStore } from '../store/useTaxStore';
import { calculateTaxStats } from '../lib/calculations';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Euro, TrendingUp, AlertCircle, Home, Building2, Briefcase } from 'lucide-react';

export const Dashboard = () => {
  const { entries, expenses, settings } = useTaxStore();
  const stats = calculateTaxStats(entries, expenses, settings);

  const formatEuro = (val: number) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(val);

  return (
    <div className="space-y-6 pb-20">
      {/* Main Goal Progress */}
      <Card className="border-primary/20 bg-gradient-to-br from-background to-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-lg">
            <span>Fortschritt Werbungskosten</span>
            <TrendingUp className={stats.reachedThreshold ? "text-green-500" : "text-muted-foreground"} />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between items-end">
              <div>
                <span className="text-3xl font-bold">{formatEuro(stats.calculatedTotal)}</span>
                <span className="text-sm text-muted-foreground ml-2">aktuell</span>
              </div>
              <div className="text-right">
                <span className="text-sm font-medium block">Pauschale</span>
                <span className="text-sm text-muted-foreground">{formatEuro(settings.standardDeduction)}</span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="h-4 w-full bg-secondary rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-1000 ease-out ${stats.reachedThreshold ? 'bg-green-500' : 'bg-primary'}`}
                style={{ width: `${stats.progressPercent}%` }}
              />
            </div>

            <p className="text-sm text-muted-foreground">
              {stats.reachedThreshold 
                ? <span className="text-green-600 font-medium">Glückwunsch! Du hast die Pauschale überschritten. Jeder weitere Euro zählt voll.</span>
                : <span>Dir fehlen noch <span className="font-bold text-foreground">{formatEuro(stats.missingToThreshold)}</span> bis zur Steueroptimierung.</span>
              }
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Detail Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6 flex flex-col items-center text-center">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full text-blue-600 dark:text-blue-400 mb-2">
              <Building2 size={20} />
            </div>
            <span className="text-2xl font-bold">{stats.officeDays}</span>
            <span className="text-xs text-muted-foreground">Bürotage</span>
            <span className="text-xs font-medium text-blue-600 mt-1">{formatEuro(stats.commuteValue)}</span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6 flex flex-col items-center text-center">
            <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 rounded-full text-emerald-600 dark:text-emerald-400 mb-2">
              <Home size={20} />
            </div>
            <span className="text-2xl font-bold">{stats.homeOfficeDays}</span>
            <span className="text-xs text-muted-foreground">Homeoffice</span>
            <span className="text-xs font-medium text-emerald-600 mt-1">{formatEuro(stats.homeOfficeValue)}</span>
          </CardContent>
        </Card>

         <Card>
          <CardContent className="pt-6 flex flex-col items-center text-center">
            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full text-purple-600 dark:text-purple-400 mb-2">
              <Briefcase size={20} />
            </div>
            <span className="text-2xl font-bold">{stats.tripDays}</span>
            <span className="text-xs text-muted-foreground">Reisetage</span>
            <span className="text-xs font-medium text-purple-600 mt-1">{formatEuro(stats.tripReimbursementTotal)}</span>
          </CardContent>
        </Card>

         <Card>
          <CardContent className="pt-6 flex flex-col items-center text-center">
            <div className="p-3 bg-amber-100 dark:bg-amber-900/30 rounded-full text-amber-600 dark:text-amber-400 mb-2">
              <Euro size={20} />
            </div>
            <span className="text-2xl font-bold">{expenses.length}</span>
            <span className="text-xs text-muted-foreground">Ausgaben</span>
            <span className="text-xs font-medium text-amber-600 mt-1">{formatEuro(stats.expensesTotal)}</span>
          </CardContent>
        </Card>
      </div>

      <div className="text-xs text-muted-foreground text-center px-4">
        <AlertCircle size={14} className="inline mr-1 align-text-bottom" />
        Dies ist eine Schätzung basierend auf den Einstellungen. Keine Steuerberatung.
      </div>
    </div>
  );
};
