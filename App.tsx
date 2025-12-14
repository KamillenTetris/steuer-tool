import React, { useState, useEffect } from 'react';
import { Calendar, LayoutDashboard, Settings as SettingsIcon, Receipt, Sun, Moon, ChevronRight } from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { CalendarView } from './components/CalendarView';
import { SettingsView } from './components/SettingsView';
import { ExpensesView } from './components/ExpensesView';
import { Button } from './components/ui/Button';

enum Tab {
  DASHBOARD = 'dashboard',
  CALENDAR = 'calendar',
  EXPENSES = 'expenses',
  SETTINGS = 'settings',
}

const App = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.DASHBOARD);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    // Initial check based on html class
    if (document.documentElement.classList.contains('dark')) {
      setIsDark(true);
    }
  }, []);

  const toggleTheme = () => {
    const html = document.documentElement;
    if (html.classList.contains('dark')) {
      html.classList.remove('dark');
      setIsDark(false);
    } else {
      html.classList.add('dark');
      setIsDark(true);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case Tab.DASHBOARD: return <Dashboard />;
      case Tab.CALENDAR: return <CalendarView />;
      case Tab.EXPENSES: return <ExpensesView />;
      case Tab.SETTINGS: return <SettingsView />;
      default: return <Dashboard />;
    }
  };

  const NavItem = ({ tab, icon: Icon, label }: { tab: Tab, icon: any, label: string }) => {
    const isActive = activeTab === tab;
    return (
      <button
        onClick={() => setActiveTab(tab)}
        className={`flex items-center gap-3 p-3 rounded-lg w-full transition-all group ${
          isActive 
            ? 'bg-primary text-primary-foreground shadow-md' 
            : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
        }`}
      >
        <Icon size={20} />
        <span className="font-medium text-sm">{label}</span>
        {isActive && <ChevronRight size={16} className="ml-auto opacity-50" />}
      </button>
    );
  };

  return (
    <div className="flex h-screen bg-background font-sans overflow-hidden">
      
      {/* SIDEBAR (Desktop only) */}
      <aside className="hidden md:flex w-64 flex-col border-r bg-card p-4 gap-6 z-20">
        {/* Logo Area (Text only) */}
        <div className="flex items-center gap-3 px-2 pt-2">
            <div className="flex flex-col">
              <h1 className="text-2xl font-bold tracking-tight leading-none">TaxTracker</h1>
              <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Germany</span>
            </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-2 mt-4">
          <NavItem tab={Tab.DASHBOARD} icon={LayoutDashboard} label="Dashboard" />
          <NavItem tab={Tab.CALENDAR} icon={Calendar} label="Kalender" />
          <NavItem tab={Tab.EXPENSES} icon={Receipt} label="Ausgaben" />
          <NavItem tab={Tab.SETTINGS} icon={SettingsIcon} label="Einstellungen" />
        </nav>

        {/* Footer / Theme Toggle */}
        <div className="border-t pt-4">
           <button 
             onClick={toggleTheme}
             className="flex items-center gap-3 p-3 w-full rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
           >
             {isDark ? <Sun size={20} /> : <Moon size={20} />}
             <span className="text-sm font-medium">{isDark ? 'Light Mode' : 'Dark Mode'}</span>
           </button>
        </div>
      </aside>

      {/* MAIN CONTENT WRAPPER */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        
        {/* Mobile Header (nur sichtbar auf kleinen Screens) */}
        <header className="md:hidden border-b bg-card sticky top-0 z-10 flex items-center justify-between p-4">
           <div className="flex items-center gap-2">
              <span className="font-bold text-lg">TaxTracker</span>
           </div>
           <Button variant="ghost" size="icon" onClick={toggleTheme}>
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </Button>
        </header>

        {/* Scrollable Content Area */}
        <main className="flex-1 overflow-auto p-4 md:p-8 scroll-smooth">
          <div className="max-w-5xl mx-auto h-full">
            {renderContent()}
          </div>
        </main>

        {/* Bottom Navigation (Mobile Only) */}
        <nav className="md:hidden border-t bg-card">
          <div className="flex justify-around p-2">
            <button onClick={() => setActiveTab(Tab.DASHBOARD)} className={`p-2 rounded-lg ${activeTab === Tab.DASHBOARD ? 'text-primary' : 'text-muted-foreground'}`}><LayoutDashboard size={24} /></button>
            <button onClick={() => setActiveTab(Tab.CALENDAR)} className={`p-2 rounded-lg ${activeTab === Tab.CALENDAR ? 'text-primary' : 'text-muted-foreground'}`}><Calendar size={24} /></button>
            <button onClick={() => setActiveTab(Tab.EXPENSES)} className={`p-2 rounded-lg ${activeTab === Tab.EXPENSES ? 'text-primary' : 'text-muted-foreground'}`}><Receipt size={24} /></button>
            <button onClick={() => setActiveTab(Tab.SETTINGS)} className={`p-2 rounded-lg ${activeTab === Tab.SETTINGS ? 'text-primary' : 'text-muted-foreground'}`}><SettingsIcon size={24} /></button>
          </div>
          <div className="h-safe-area-bottom bg-card" />
        </nav>
      </div>
    </div>
  );
};

export default App;