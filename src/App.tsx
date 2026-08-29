import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider, useData } from './context/DataContext';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { ExpensesLPJView } from './components/ExpensesLPJView';
import { CashBookView } from './components/CashBookView';
import { ActivitiesView } from './components/ActivitiesView';
import { OrganizationView } from './components/OrganizationView';
import { ProfileSettingsView } from './components/ProfileSettingsView';
import { 
  LayoutDashboard, 
  Receipt, 
  BookOpen, 
  CalendarDays, 
  Users, 
  Settings
} from 'lucide-react';

const MainAppContent: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const { profile, isSyncing, lastSyncedAt } = useData();
  const { currentUser, currentRole } = useAuth();

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-200 flex flex-col font-sans antialiased selection:bg-indigo-500 selection:text-white">
      {/* Top High-Density Navbar */}
      <Navbar 
        activeTab={currentTab} 
        setActiveTab={setCurrentTab} 
        isDarkMode={isDarkMode} 
        setIsDarkMode={setIsDarkMode} 
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-5 lg:p-6">
        {/* Render View by Active Tab */}
        {currentTab === 'dashboard' && <DashboardView setActiveTab={setCurrentTab} />}
        {(currentTab === 'lpj' || currentTab === 'expenses') && <ExpensesLPJView />}
        {currentTab === 'bku' && <CashBookView />}
        {(currentTab === 'kegiatan' || currentTab === 'activities') && <ActivitiesView />}
        {(currentTab === 'organisasi' || currentTab === 'organization') && <OrganizationView />}
        {(currentTab === 'pengaturan' || currentTab === 'settings') && <ProfileSettingsView />}
      </main>

      {/* Mobile Bottom Navigation Bar in High Density Theme */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#1E293B]/95 backdrop-blur-md border-t border-slate-800 px-2 py-1 flex items-center justify-around shadow-2xl">
        <button
          onClick={() => setCurrentTab('dashboard')}
          className={`flex flex-col items-center py-1 px-2 rounded text-[10px] font-medium transition-colors ${
            currentTab === 'dashboard'
              ? 'text-indigo-400 font-bold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <LayoutDashboard className="w-4 h-4 mb-0.5" />
          <span>Dasbor</span>
        </button>

        <button
          onClick={() => setCurrentTab('lpj')}
          className={`flex flex-col items-center py-1 px-2 rounded text-[10px] font-medium transition-colors ${
            currentTab === 'lpj' || currentTab === 'expenses'
              ? 'text-indigo-400 font-bold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Receipt className="w-4 h-4 mb-0.5" />
          <span>LPJ Nota</span>
        </button>

        <button
          onClick={() => setCurrentTab('bku')}
          className={`flex flex-col items-center py-1 px-2 rounded text-[10px] font-medium transition-colors ${
            currentTab === 'bku'
              ? 'text-indigo-400 font-bold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-4 h-4 mb-0.5" />
          <span>Buku Kas</span>
        </button>

        <button
          onClick={() => setCurrentTab('kegiatan')}
          className={`flex flex-col items-center py-1 px-2 rounded text-[10px] font-medium transition-colors ${
            currentTab === 'kegiatan' || currentTab === 'activities'
              ? 'text-indigo-400 font-bold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <CalendarDays className="w-4 h-4 mb-0.5" />
          <span>Kegiatan</span>
        </button>

        <button
          onClick={() => setCurrentTab('organisasi')}
          className={`flex flex-col items-center py-1 px-2 rounded text-[10px] font-medium transition-colors ${
            currentTab === 'organisasi' || currentTab === 'organization'
              ? 'text-indigo-400 font-bold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Users className="w-4 h-4 mb-0.5" />
          <span>Struktur</span>
        </button>

        <button
          onClick={() => setCurrentTab('pengaturan')}
          className={`flex flex-col items-center py-1 px-2 rounded text-[10px] font-medium transition-colors ${
            currentTab === 'pengaturan' || currentTab === 'settings'
              ? 'text-indigo-400 font-bold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Settings className="w-4 h-4 mb-0.5" />
          <span>Profil</span>
        </button>
      </div>

      {/* High Density Footer */}
      <footer className="px-6 py-2.5 bg-[#1E293B] border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center text-[10px] text-slate-400 gap-2 mb-14 md:mb-0">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-300">Build v2.4.0-stable</span>
          <span>|</span>
          <span>{profile.name} • Terintegrasi Google Cloud Firestore</span>
        </div>
        <div className="flex items-center gap-4 uppercase tracking-widest text-[9px] text-slate-400">
          <div className="flex items-center gap-1.5">
            <div className={`w-2 h-2 rounded-full ${isSyncing ? 'bg-amber-400 animate-ping' : 'bg-emerald-500'}`} />
            <span>{isSyncing ? 'Syncing...' : 'Firebase Synced'}</span>
          </div>
          <span>User: <strong className="text-slate-200">{currentUser?.displayName || currentRole}</strong></span>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <MainAppContent />
      </DataProvider>
    </AuthProvider>
  );
}
