import React, { useState, useRef, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { 
  LayoutDashboard, 
  Receipt, 
  BookOpen, 
  CalendarDays, 
  Users, 
  Settings, 
  Moon, 
  Sun, 
  Bell, 
  Cloud, 
  Check, 
  Shield, 
  LogOut, 
  LogIn, 
  Sparkles,
  AlertTriangle,
  Info,
  X,
  Menu
} from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, isDarkMode, setIsDarkMode }) => {
  const { profile, budget, notifications, isSyncing, lastSyncedAt, markNotificationAsRead, markAllNotificationsAsRead, budgetStatus, realizationPercentage } = useData();
  const { currentUser, currentRole, setCurrentRole, firebaseUser, signInWithGoogle, signOut } = useAuth();

  const [showNotifs, setShowNotifs] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);

  const unreadNotifs = notifications.filter((n) => !n.read);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifs(false);
      }
      if (roleRef.current && !roleRef.current.contains(e.target as Node)) {
        setShowRoleMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems = [
    { id: 'dashboard', label: 'Dasbor Keuangan', icon: LayoutDashboard },
    { id: 'lpj', label: 'LPJ & Pengeluaran', icon: Receipt },
    { id: 'bku', label: 'Buku Kas (BKU)', icon: BookOpen },
    { id: 'kegiatan', label: 'Jadwal & Agenda', icon: CalendarDays },
    { id: 'organisasi', label: 'Struktur Organisasi', icon: Users },
    { id: 'pengaturan', label: 'Profil & Setting', icon: Settings },
  ];

  const roleLabels: Record<UserRole, { label: string; badge: string; color: string }> = {
    ketua: { label: 'Ketua / Admin', badge: 'Full Akses', color: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800' },
    bendahara: { label: 'Bendahara Umum', badge: 'Keuangan & Nota', color: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800' },
    sekretaris: { label: 'Sekretaris', badge: 'Agenda & Absensi', color: 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800' },
    anggota: { label: 'Anggota Karang Taruna', badge: 'Transparansi', color: 'bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-200 dark:border-slate-800' },
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#1E293B] border-b border-slate-800 text-slate-200 shadow-sm">
      {/* Top Notice Bar if Budget is High */}
      {budgetStatus !== 'normal' && (
        <div className={`py-1 px-4 text-xs font-semibold flex items-center justify-between transition-colors ${
          budgetStatus === 'overbudget' 
            ? 'bg-rose-500/20 text-rose-300 border-b border-rose-500/30' 
            : budgetStatus === 'critical'
              ? 'bg-amber-500/20 text-amber-300 border-b border-amber-500/30'
              : 'bg-indigo-500/20 text-indigo-300 border-b border-indigo-500/30'
        }`}>
          <div className="flex items-center gap-2 max-w-7xl mx-auto w-full">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-rose-400 animate-pulse" />
            <span className="truncate text-[11px]">
              {budgetStatus === 'overbudget' && `PERHATIAN: Realisasi belanja melebihi total anggaran tahunan (100%+). Segera evaluasi pos pengeluaran!`}
              {budgetStatus === 'critical' && `PERINGATAN KRITIS: Anggaran telah terealisasi ${realizationPercentage}% (Mendekati batas 95%). Sisa dana terbatas.`}
              {budgetStatus === 'warning' && `NOTIFIKASI ANGGARAN: Realisasi belanja tahun berjalan mencapai ${realizationPercentage}% (Batas waspada 80%).`}
            </span>
            <button
              onClick={() => setActiveTab('lpj')}
              className="ml-auto text-indigo-400 hover:text-indigo-300 underline text-[11px] font-bold shrink-0"
            >
              Lihat Rincian
            </button>
          </div>
        </div>
      )}

      {/* Main Header Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">
          
          {/* Brand & Organization Title */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-500 rounded flex items-center justify-center font-bold text-white text-xs shadow-sm">
              KT
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-100 leading-tight">
                  {profile.name}
                </span>
                <span className="hidden sm:inline-flex items-center px-1.5 py-0.2 rounded text-[9px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  TA {budget.fiscalYear}
                </span>
              </div>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider">
                Sistem Informasi Manajemen Keuangan
              </span>
            </div>
          </div>

          {/* Desktop Nav Items */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id || 
                (item.id === 'lpj' && activeTab === 'expenses') ||
                (item.id === 'kegiatan' && activeTab === 'activities') ||
                (item.id === 'organisasi' && activeTab === 'organization') ||
                (item.id === 'pengaturan' && activeTab === 'settings');
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium transition-all ${
                    isActive
                      ? 'text-indigo-400 bg-indigo-500/10 font-bold border border-indigo-500/20'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Action Icons & Controls */}
          <div className="flex items-center gap-3">
            {/* Sync Cloud Indicator in High Density style */}
            <div className="hidden sm:flex items-center gap-2 border-l border-slate-700/80 pl-4 py-1">
              <div className={`w-2 h-2 rounded-full ${isSyncing ? 'bg-amber-400 animate-ping' : 'bg-emerald-500'}`} />
              <span className="text-[11px] text-slate-400">{isSyncing ? 'Syncing...' : 'Firebase Synced'}</span>
            </div>

            {/* Notification Bell Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setShowNotifs(!showNotifs)}
                className="relative p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors border border-slate-700"
                title="Pemberitahuan & Notifikasi Anggaran"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifs.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-[#1E293B] animate-pulse" />
                )}
              </button>

              {/* Notification Drawer */}
              {showNotifs && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#1E293B] rounded-lg shadow-2xl border border-slate-800 py-3 z-50 animate-fadeIn">
                  <div className="px-4 pb-2 border-b border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-xs uppercase tracking-wider text-slate-200">Notifikasi Anggaran</h4>
                      {unreadNotifs.length > 0 && (
                        <span className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                          {unreadNotifs.length} Baru
                        </span>
                      )}
                    </div>
                    {unreadNotifs.length > 0 && (
                      <button
                        onClick={markAllNotificationsAsRead}
                        className="text-[11px] text-indigo-400 hover:underline"
                      >
                        Tandai Semua Dibaca
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-800 p-2 space-y-1">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-center text-xs text-slate-400">Tidak ada notifikasi baru</p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => {
                            markNotificationAsRead(n.id);
                            if (n.linkTab) setActiveTab(n.linkTab);
                            setShowNotifs(false);
                          }}
                          className={`p-2.5 rounded cursor-pointer transition-colors ${
                            n.read
                              ? 'bg-transparent hover:bg-slate-800/50 opacity-75'
                              : 'bg-indigo-950/30 hover:bg-indigo-950/50 border border-indigo-900/40'
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            {n.type === 'danger' || n.type === 'warning' ? (
                              <div className={`p-1 rounded shrink-0 ${n.type === 'danger' ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-500/20 text-amber-400'}`}>
                                <AlertTriangle className="w-3.5 h-3.5" />
                              </div>
                            ) : (
                              <div className="p-1 rounded bg-indigo-500/20 text-indigo-400 shrink-0">
                                <Info className="w-3.5 h-3.5" />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-xs text-slate-200">{n.title}</p>
                              <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{n.message}</p>
                              <span className="text-[9px] text-slate-500 mt-1 block font-mono">{n.timestamp}</span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Role & User Profile Switcher */}
            <div className="relative" ref={roleRef}>
              <button
                onClick={() => setShowRoleMenu(!showRoleMenu)}
                className="flex items-center gap-2 pl-2 pr-2.5 py-1 rounded bg-slate-800/90 border border-slate-700 text-xs text-slate-200 hover:bg-slate-700/80 transition-all"
              >
                <div className="w-5 h-5 rounded bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold">
                  {currentRole.charAt(0).toUpperCase()}
                </div>
                <div className="text-left hidden md:block">
                  <p className="leading-none text-[11px] font-bold capitalize">{roleLabels[currentRole].label.split('/')[0]}</p>
                  <p className="text-[9px] text-slate-400">{roleLabels[currentRole].badge}</p>
                </div>
              </button>

              {/* Role Dropdown */}
              {showRoleMenu && (
                <div className="absolute right-0 mt-2 w-72 bg-[#1E293B] rounded-lg shadow-2xl border border-slate-800 py-2.5 z-50 animate-fadeIn">
                  <div className="px-3 pb-2 border-b border-slate-800">
                    <p className="text-[9px] uppercase tracking-wider font-bold text-slate-400">Pengguna & Hak Akses</p>
                    <p className="font-bold text-xs text-slate-100 mt-0.5 truncate">
                      {currentUser?.displayName}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">{currentUser?.email}</p>
                  </div>

                  <div className="p-1.5 space-y-0.5">
                    <p className="px-2 pt-1 text-[9px] font-bold text-slate-400 uppercase tracking-wider">Ganti Peran Pengurus (Demo/Test):</p>
                    {(['ketua', 'bendahara', 'sekretaris', 'anggota'] as UserRole[]).map((r) => (
                      <button
                        key={r}
                        onClick={() => {
                          setCurrentRole(r);
                          setShowRoleMenu(false);
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-xs font-medium transition-colors ${
                          currentRole === r
                            ? 'bg-indigo-600/20 text-indigo-300 font-bold border border-indigo-500/30'
                            : 'text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <div className="text-left">
                          <p>{roleLabels[r].label}</p>
                          <span className="text-[9px] text-slate-400 block">{roleLabels[r].badge}</span>
                        </div>
                        {currentRole === r && <Check className="w-3.5 h-3.5 text-indigo-400" />}
                      </button>
                    ))}
                  </div>

                  <div className="p-2 pt-2 border-t border-slate-800">
                    {firebaseUser ? (
                      <button
                        onClick={signOut}
                        className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/30 transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" /> Keluar Akun Google
                      </button>
                    ) : (
                      <button
                        onClick={signInWithGoogle}
                        className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-indigo-600 text-white hover:bg-indigo-500 transition-colors"
                      >
                        <LogIn className="w-3.5 h-3.5" /> Masuk dengan Google
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="lg:hidden p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
            >
              {showMobileMenu ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

          </div>
        </div>

        {/* Mobile Dropdown Nav */}
        {showMobileMenu && (
          <div className="lg:hidden pb-3 pt-2 border-t border-slate-800 grid grid-cols-2 gap-1.5 animate-fadeIn">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id ||
                (item.id === 'lpj' && activeTab === 'expenses') ||
                (item.id === 'kegiatan' && activeTab === 'activities') ||
                (item.id === 'organisasi' && activeTab === 'organization') ||
                (item.id === 'pengaturan' && activeTab === 'settings');
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setShowMobileMenu(false);
                  }}
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white font-bold'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        )}

      </div>
    </header>
  );
};
