import React, { useState } from 'react';
import { useTaxStore } from '../store/useTaxStore';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { Trash2, Plus, Download } from 'lucide-react';
import { calculateTaxStats } from '../lib/calculations';

export const ExpensesView = () => {
  const { expenses, addExpense, removeExpense, entries, settings } = useTaxStore();
  const [newName, setNewName] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newAmount) return;

    addExpense({
      name: newName,
      amount: parseFloat(newAmount),
      date: newDate,
      category: 'Arbeitsmittel'
    });
    setNewName('');
    setNewAmount('');
  };

  const handleExport = () => {
    const stats = calculateTaxStats(entries, expenses, settings);
    
    // Create CSV Content
    const rows = [
      ['Zusammenfassung TaxTrackerDE', ''],
      ['', ''],
      ['Berechnet am', new Date().toLocaleDateString('de-DE')],
      ['', ''],
      ['Bürotage', stats.officeDays],
      ['Entfernungspauschale Summe', stats.commuteValue.toFixed(2).replace('.', ',')],
      ['', ''],
      ['Homeoffice Tage', stats.homeOfficeDays],
      ['Homeoffice Pauschale Summe', stats.homeOfficeValue.toFixed(2).replace('.', ',')],
      ['', ''],
      ['Reisetage', stats.tripDays],
      ['Reisekosten Erstattung', stats.tripReimbursementTotal.toFixed(2).replace('.', ',')],
      ['', ''],
      ['Ausgaben Arbeitsmittel', stats.expensesTotal.toFixed(2).replace('.', ',')],
      ['', ''],
      ['GESAMT WERBUNGSKOSTEN', stats.calculatedTotal.toFixed(2).replace('.', ',')],
      ['Standard Pauschale', settings.standardDeduction.toFixed(2).replace('.', ',')],
      ['Status', stats.reachedThreshold ? 'Pauschale überschritten' : 'Unter Pauschale'],
      ['', ''],
      ['--- EINZELLISTE AUSGABEN ---', ''],
      ['Datum', 'Beschreibung', 'Betrag'],
      ...expenses.map(exp => [
        exp.date, 
        exp.name, 
        exp.amount.toFixed(2).replace('.', ',')
      ])
    ];

    const csvContent = "data:text/csv;charset=utf-8," 
        + rows.map(e => e.join(";")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "tax_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-20">
      <Card>
        <CardHeader>
          <CardTitle>Arbeitsmittel hinzufügen</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                type="text"
                placeholder="Bezeichnung (z.B. Fachbuch)"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <input
                type="number"
                step="0.01"
                placeholder="Betrag (€)"
                value={newAmount}
                onChange={(e) => setNewAmount(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <Button type="submit" className="w-full md:w-auto self-end">
              <Plus size={16} className="mr-2" /> Hinzufügen
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Deine Ausgaben</CardTitle>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download size={16} className="mr-2" /> CSV Export
          </Button>
        </CardHeader>
        <CardContent>
          {expenses.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Noch keine Ausgaben eingetragen.
            </div>
          ) : (
            <div className="divide-y">
              {expenses.map(item => (
                <div key={item.id} className="py-3 flex justify-between items-center">
                  <div>
                    <div className="font-medium">{item.name}</div>
                    <div className="text-xs text-muted-foreground">{new Date(item.date).toLocaleDateString('de-DE')}</div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-semibold">{item.amount.toFixed(2).replace('.', ',')} €</span>
                    <button 
                      onClick={() => removeExpense(item.id)}
                      className="text-muted-foreground hover:text-destructive transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
