import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider, useData } from './context/DataContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { QuickEntryModal } from './components/QuickEntryModal';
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
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isQuickEntryOpen, setIsQuickEntryOpen] = useState<boolean>(false);
  
  const { profile, isSyncing } = useData();
  const { currentUser, currentRole } = useAuth();

  // Normalize tab for single component rendering
  const getNormalizedTabKey = (tab: string) => {
    if (tab === 'lpj' || tab === 'expenses') return 'lpj';
    if (tab === 'bku' || tab === 'cashbook') return 'bku';
    if (tab === 'kegiatan' || tab === 'activities') return 'kegiatan';
    if (tab === 'organisasi' || tab === 'organization') return 'organisasi';
    if (tab === 'pengaturan' || tab === 'settings') return 'pengaturan';
    return 'dashboard';
  };

  const normalizedKey = getNormalizedTabKey(currentTab);

  const renderActiveView = () => {
    switch (normalizedKey) {
      case 'dashboard':
        return <DashboardView setActiveTab={setCurrentTab} />;
      case 'lpj':
        return <ExpensesLPJView />;
      case 'bku':
        return <CashBookView />;
      case 'kegiatan':
        return <ActivitiesView />;
      case 'organisasi':
        return <OrganizationView />;
      case 'pengaturan':
        return <ProfileSettingsView />;
      default:
        return <DashboardView setActiveTab={setCurrentTab} />;
    }
  };

  const mobileNavItems = [
    { id: 'dashboard', label: 'Dasbor', icon: LayoutDashboard },
    { id: 'lpj', label: 'LPJ Nota', icon: Receipt },
    { id: 'bku', label: 'Buku Kas', icon: BookOpen },
    { id: 'kegiatan', label: 'Kegiatan', icon: CalendarDays },
    { id: 'organisasi', label: 'Struktur', icon: Users },
    { id: 'pengaturan', label: 'Profil', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-800 flex flex-row font-sans antialiased selection:bg-emerald-500 selection:text-white">
      {/* Left Desktop Sidebar Navigation */}
      <Sidebar
        activeTab={currentTab}
        setActiveTab={setCurrentTab}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
        onOpenQuickEntry={() => setIsQuickEntryOpen(true)}
      />

      {/* Main Content View Container */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Top Header */}
        <Header
          activeTab={currentTab}
          setActiveTab={setCurrentTab}
          onOpenQuickEntry={() => setIsQuickEntryOpen(true)}
        />

        {/* Scrollable View Area with Smooth Page/Menu Transitions */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7 relative">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={normalizedKey}
              initial={{ opacity: 0, y: 10, filter: 'blur(2px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -8, filter: 'blur(2px)' }}
              transition={{ 
                duration: 0.22, 
                ease: [0.22, 1, 0.36, 1] 
              }}
              className="max-w-7xl mx-auto w-full"
            >
              {renderActiveView()}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Bottom Status & Info Bar */}
        <footer className="hidden md:flex px-6 py-2.5 bg-white border-t border-slate-200/90 items-center justify-between text-xs text-slate-500 shrink-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">Sistem Informasi LPJ Karang Taruna</span>
            <span>•</span>
            <span>{profile.name}</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className={`w-2 h-2 rounded-full ${isSyncing ? 'bg-amber-500 animate-ping' : 'bg-emerald-500'}`} />
              <span className="font-medium text-slate-600">{isSyncing ? 'Menyinkronkan ke Firestore...' : 'Database Cloud Siap'}</span>
            </div>
            <span>Masuk sebagai: <strong className="text-slate-800 capitalize">{currentUser?.displayName || currentRole}</strong></span>
          </div>
        </footer>
      </div>

      {/* Mobile Bottom Navigation Bar with Smooth Active Slider */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-2 py-1.5 flex items-center justify-around shadow-lg">
        {mobileNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = normalizedKey === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              className="relative flex flex-col items-center py-1.5 px-2.5 rounded-xl text-[10px] font-semibold transition-colors flex-1"
            >
              {isActive && (
                <motion.span
                  layoutId="activeMobileNavPill"
                  className="absolute inset-0 bg-emerald-50 border border-emerald-200/80 rounded-xl"
                  transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                />
              )}
              <Icon className={`w-4 h-4 mb-0.5 relative z-10 transition-transform ${isActive ? 'text-emerald-700 scale-110' : 'text-slate-500'}`} />
              <span className={`relative z-10 text-[10px] leading-tight ${isActive ? 'text-emerald-800 font-bold' : 'text-slate-500'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Global Quick Entry Modal */}
      <QuickEntryModal
        isOpen={isQuickEntryOpen}
        onClose={() => setIsQuickEntryOpen(false)}
      />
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
