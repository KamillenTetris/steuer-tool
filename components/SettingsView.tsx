import React, { useRef } from 'react';
import { useTaxStore } from '../store/useTaxStore';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Settings } from '../types';
import { Download, Save, Upload } from 'lucide-react';
import { Button } from './ui/Button';

export const SettingsView = () => {
  const { settings, entries, holidays, expenses, setSettings, resetData, importData } = useTaxStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (key: keyof Settings, value: string) => {
    const numValue = parseFloat(value);
    if (!isNaN(numValue)) {
      setSettings({ [key]: numValue });
    }
  };

  const handleJsonExport = () => {
    // Collect all data
    const exportData = {
      version: 1,
      timestamp: new Date().toISOString(),
      settings,
      entries,
      holidays,
      expenses
    };

    // Create Blob
    const dataStr = JSON.stringify(exportData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    // Trigger download
    const link = document.createElement('a');
    link.href = url;
    link.download = `tax_tracker_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportClick = () => {
    // Reset value to ensure the onChange event fires even if the same file is selected again
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
        fileInputRef.current.click();
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const result = e.target?.result;
        if (typeof result !== 'string') throw new Error('Failed to read file');

        const json = JSON.parse(result);
        
        // Simple validation
        if (json && typeof json === 'object') {
          if (confirm('Achtung: Dies überschreibt alle aktuellen Daten mit dem Backup. Fortfahren?')) {
            importData(json);
            alert('Daten erfolgreich importiert!');
          }
        } else {
          alert('Ungültiges Dateiformat.');
        }
      } catch (error) {
        alert('Fehler beim Importieren der Datei. Bitte stelle sicher, dass es eine gültige JSON-Datei ist.');
        console.error(error);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 pb-20">
      <Card>
        <CardHeader>
          <CardTitle>Dein Arbeitsweg</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            <label className="text-sm font-medium">Einfache Entfernung (km)</label>
            <input
              type="number"
              value={settings.distanceKm}
              onChange={(e) => handleChange('distanceKm', e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <p className="text-xs text-muted-foreground">Maßgeblich für die Entfernungspauschale.</p>
          </div>
          
          <div className="grid gap-2">
            <label className="text-sm font-medium">Arbeitstage pro Woche</label>
            <input
              type="number"
              value={settings.workDaysPerWeek}
              onChange={(e) => handleChange('workDaysPerWeek', e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Steuer-Parameter (2024/25)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div className="grid gap-2">
                <label className="text-sm font-medium">Homeoffice Pauschale (€/Tag)</label>
                <input
                  type="number"
                  step="0.10"
                  value={settings.homeOfficeRate}
                  onChange={(e) => handleChange('homeOfficeRate', e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
             </div>
             <div className="grid gap-2">
                <label className="text-sm font-medium">Maximal Homeoffice Tage</label>
                <input
                  type="number"
                  value={settings.maxHomeOfficeDays}
                  onChange={(e) => handleChange('maxHomeOfficeDays', e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
             </div>
             <div className="grid gap-2">
                <label className="text-sm font-medium">Pauschale &lt; 21km (€/km)</label>
                <input
                  type="number"
                  step="0.01"
                  value={settings.commuteRateUnder21}
                  onChange={(e) => handleChange('commuteRateUnder21', e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
             </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium">Pauschale &gt; 20km (€/km)</label>
                <input
                  type="number"
                  step="0.01"
                  value={settings.commuteRateOver20}
                  onChange={(e) => handleChange('commuteRateOver20', e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
             </div>
             <div className="grid gap-2 md:col-span-2">
                <label className="text-sm font-medium">Werbungskostenpauschale (Standard)</label>
                <input
                  type="number"
                  value={settings.standardDeduction}
                  onChange={(e) => handleChange('standardDeduction', e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
             </div>
           </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
           <CardTitle>Datenverwaltung</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
           <p className="text-sm text-muted-foreground">
             Daten exportieren (Backup) oder ein bestehendes Backup wiederherstellen.
           </p>
           <div className="flex flex-col sm:flex-row gap-4">
             <Button onClick={handleJsonExport} variant="outline" className="flex-1">
               <Save className="mr-2 h-4 w-4" />
               Backup speichern
             </Button>
             
             <input
               type="file"
               ref={fileInputRef}
               onChange={handleFileChange}
               accept=".json,application/json"
               style={{ display: 'none' }} 
             />
             <Button onClick={handleImportClick} variant="secondary" className="flex-1">
               <Upload className="mr-2 h-4 w-4" />
               Backup hochladen
             </Button>
           </div>
        </CardContent>
      </Card>

      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-destructive">Gefahrenzone</CardTitle>
        </CardHeader>
        <CardContent>
          <button 
            onClick={() => {
              if (confirm('Wirklich alle Daten löschen? Dies kann nicht rückgängig gemacht werden.')) {
                resetData();
              }
            }}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90 h-10 px-4 py-2 rounded-md text-sm font-medium w-full md:w-auto"
          >
            Alle Daten zurücksetzen
          </button>
        </CardContent>
      </Card>
    </div>
  );
};