import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { formatRupiah } from '../utils/exportPdf';
import { 
  LayoutDashboard, 
  Receipt, 
  BookOpen, 
  CalendarDays, 
  Users, 
  Settings, 
  ShieldCheck, 
  ChevronLeft, 
  ChevronRight,
  TrendingUp,
  AlertTriangle,
  LogIn,
  LogOut,
  Sparkles,
  Layers,
  FileSpreadsheet,
  FileDown,
  Mail
} from 'lucide-react';
import { LoginModal } from './LoginModal';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isCollapsed: boolean;
  setIsCollapsed: (val: boolean) => void;
  onOpenQuickEntry: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isCollapsed,
  setIsCollapsed,
  onOpenQuickEntry
}) => {
  const { 
    profile, 
    budget, 
    expenses, 
    cashEntries, 
    activities, 
    members,
    remainingBudget,
    realizationPercentage,
    budgetStatus,
    currentCashBalance
  } = useData();

  const { currentUser, currentRole, firebaseUser, signOut } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);

  const navItems = [
    { 
      id: 'dashboard', 
      label: 'Dasbor Keuangan', 
      icon: LayoutDashboard, 
      badge: null,
      section: 'Utama'
    },
    { 
      id: 'lpj', 
      label: 'LPJ & Nota Belanja', 
      icon: Receipt, 
      badge: expenses.length > 0 ? `${expenses.length}` : null,
      section: 'Utama'
    },
    { 
      id: 'bku', 
      label: 'Buku Kas (BKU)', 
      icon: BookOpen, 
      badge: cashEntries.length > 0 ? `${cashEntries.length}` : null,
      section: 'Utama'
    },
    { 
      id: 'kegiatan', 
      label: 'Agenda Kegiatan', 
      icon: CalendarDays, 
      badge: activities.filter(a => a.status === 'berjalan' || a.status === 'rencana').length > 0 
        ? `${activities.filter(a => a.status === 'berjalan' || a.status === 'rencana').length}` 
        : null,
      section: 'Manajemen'
    },
    { 
      id: 'organisasi', 
      label: 'Struktur Organisasi', 
      icon: Users, 
      badge: `${members.length}`,
      section: 'Manajemen'
    },
    { 
      id: 'pengaturan', 
      label: 'Profil & KOP Surat', 
      icon: Settings, 
      badge: null,
      section: 'Manajemen'
    },
  ];

  return (
    <aside 
      className={`hidden md:flex flex-col bg-white border-r border-slate-200/90 transition-all duration-300 z-30 select-none ${
        isCollapsed ? 'w-20' : 'w-64 lg:w-72'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 px-4 border-b border-slate-100 flex items-center justify-between">
        {!isCollapsed ? (
          <div 
            onClick={() => setActiveTab('dashboard')} 
            className="flex items-center gap-3 cursor-pointer overflow-hidden"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shadow-xs shrink-0 tracking-wider">
              KT
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-bold text-slate-900 truncate leading-tight tracking-tight">
                {profile.name}
              </span>
              <span className="text-[11px] text-slate-500 font-medium truncate">
                TA {budget.fiscalYear} • {profile.subName}
              </span>
            </div>
          </div>
        ) : (
          <div 
            onClick={() => setActiveTab('dashboard')} 
            className="w-10 h-10 mx-auto rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shadow-xs cursor-pointer"
            title={profile.name}
          >
            KT
          </div>
        )}

        {/* Collapse toggle button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          title={isCollapsed ? 'Perluas Menu' : 'Ciutkan Menu'}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Quick Entry Action Button */}
      <div className="p-3 border-b border-slate-100">
        <button
          onClick={onOpenQuickEntry}
          className={`w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-semibold text-xs transition-all shadow-xs ${
            isCollapsed ? 'py-2.5 px-2' : 'py-2.5 px-4'
          }`}
          title="Catat Transaksi atau Kegiatan Baru"
        >
          <span className="text-base font-bold leading-none">+</span>
          {!isCollapsed && <span>Entri Transaksi Baru</span>}
        </button>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto py-3 px-3 space-y-5">
        {/* Section 1: Menu Utama */}
        <div className="space-y-1">
          {!isCollapsed && (
            <p className="px-3 text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">
              Menu Keuangan
            </p>
          )}
          {navItems.filter(i => i.section === 'Utama').map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id || 
              (item.id === 'lpj' && (activeTab === 'expenses' || activeTab === 'lpj')) ||
              (item.id === 'bku' && (activeTab === 'cashbook' || activeTab === 'bku'));

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors duration-150 ${
                  isActive
                    ? 'text-emerald-900'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
                title={item.label}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeSidebarIndicator"
                    className="absolute inset-0 bg-emerald-50 border border-emerald-200/80 rounded-xl shadow-xs"
                    transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                  />
                )}
                <div className="relative z-10 flex items-center gap-3 truncate">
                  <Icon className={`w-4 h-4 shrink-0 transition-colors ${isActive ? 'text-emerald-700' : 'text-slate-400'}`} />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </div>
                {!isCollapsed && item.badge && (
                  <span className={`relative z-10 px-2 py-0.5 rounded-full text-[10px] font-bold transition-colors ${
                    isActive ? 'bg-emerald-200/70 text-emerald-950' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Section 2: Manajemen */}
        <div className="space-y-1">
          {!isCollapsed && (
            <p className="px-3 text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">
              Administrasi & Organisasi
            </p>
          )}
          {navItems.filter(i => i.section === 'Manajemen').map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id || 
              (item.id === 'kegiatan' && (activeTab === 'activities' || activeTab === 'kegiatan')) ||
              (item.id === 'organisasi' && (activeTab === 'organization' || activeTab === 'organisasi')) ||
              (item.id === 'pengaturan' && (activeTab === 'settings' || activeTab === 'pengaturan'));

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors duration-150 ${
                  isActive
                    ? 'text-emerald-900'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
                title={item.label}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeSidebarIndicator"
                    className="absolute inset-0 bg-emerald-50 border border-emerald-200/80 rounded-xl shadow-xs"
                    transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                  />
                )}
                <div className="relative z-10 flex items-center gap-3 truncate">
                  <Icon className={`w-4 h-4 shrink-0 transition-colors ${isActive ? 'text-emerald-700' : 'text-slate-400'}`} />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </div>
                {!isCollapsed && item.badge && (
                  <span className={`relative z-10 px-2 py-0.5 rounded-full text-[10px] font-bold transition-colors ${
                    isActive ? 'bg-emerald-200/70 text-emerald-950' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Budget Health Micro Widget */}
        {!isCollapsed && (
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-700">Kesehatan Anggaran</span>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                budgetStatus === 'normal' 
                  ? 'bg-emerald-100 text-emerald-800' 
                  : budgetStatus === 'warning'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-rose-100 text-rose-800'
              }`}>
                {realizationPercentage}%
              </span>
            </div>

            <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${
                  budgetStatus === 'normal' ? 'bg-emerald-500' : budgetStatus === 'warning' ? 'bg-amber-500' : 'bg-rose-500'
                }`}
                style={{ width: `${Math.min(realizationPercentage, 100)}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5">
              <span>Sisa Pagu:</span>
              <span className="font-mono font-bold text-slate-800">{formatRupiah(remainingBudget)}</span>
            </div>
          </div>
        )}
      </div>

      {/* User Footer Profile */}
      <div className="p-3 border-t border-slate-100 bg-slate-50/50">
        {!isCollapsed ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center border border-emerald-200 shrink-0">
                {currentUser?.displayName ? currentUser.displayName.slice(0, 2).toUpperCase() : 'KT'}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-slate-800 truncate">
                  {currentUser?.displayName || 'Pengurus'}
                </span>
                <span className="text-[10px] font-semibold text-emerald-700 uppercase tracking-wider">
                  {currentRole}
                </span>
              </div>
            </div>

            {firebaseUser ? (
              <button
                onClick={signOut}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100 transition-colors"
                title="Keluar Akun"
              >
                <LogOut className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => setShowLoginModal(true)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-slate-100 transition-colors"
                title="Masuk dengan Email"
              >
                <Mail className="w-4 h-4" />
              </button>
            )}
          </div>
        ) : (
          <div className="flex justify-center">
            <div 
              onClick={() => !firebaseUser && setShowLoginModal(true)}
              className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center border border-emerald-200 cursor-pointer"
              title={`${currentUser?.displayName || 'Pengurus'} (${currentRole}) - Klik untuk autentikasi`}
            >
              {currentUser?.displayName ? currentUser.displayName.slice(0, 2).toUpperCase() : 'KT'}
            </div>
          </div>
        )}
      </div>

      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
      />
    </aside>
  );
};
