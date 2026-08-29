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
  const { currentUser, currentRole, setCurrentRole, firebaseUser, signInWithGoogle, signOut, isSigningIn, authError, clearAuthError } = useAuth();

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
    ketua: { label: 'Ketua / Admin', badge: 'Full Akses', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    bendahara: { label: 'Bendahara Umum', badge: 'Keuangan & Nota', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    sekretaris: { label: 'Sekretaris', badge: 'Agenda & Absensi', color: 'bg-blue-50 text-blue-700 border-blue-200' },
    anggota: { label: 'Anggota Karang Taruna', badge: 'Transparansi', color: 'bg-slate-100 text-slate-700 border-slate-200' },
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80 text-slate-800 shadow-xs">
      {/* Top Notice Bar if Budget is High */}
      {budgetStatus !== 'normal' && (
        <div className={`py-1.5 px-4 text-xs font-semibold flex items-center justify-between transition-colors ${
          budgetStatus === 'overbudget' 
            ? 'bg-rose-50 text-rose-700 border-b border-rose-200' 
            : budgetStatus === 'critical'
              ? 'bg-amber-50 text-amber-800 border-b border-amber-200'
              : 'bg-indigo-50 text-indigo-800 border-b border-indigo-200'
        }`}>
          <div className="flex items-center gap-2 max-w-7xl mx-auto w-full">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-rose-600 animate-pulse" />
            <span className="truncate text-xs">
              {budgetStatus === 'overbudget' && `PERHATIAN: Realisasi belanja melebihi total anggaran tahunan (100%+). Segera evaluasi pos pengeluaran!`}
              {budgetStatus === 'critical' && `PERINGATAN KRITIS: Anggaran telah terealisasi ${realizationPercentage}% (Mendekati batas 95%). Sisa dana terbatas.`}
              {budgetStatus === 'warning' && `NOTIFIKASI ANGGARAN: Realisasi belanja tahun berjalan mencapai ${realizationPercentage}% (Batas waspada 80%).`}
            </span>
            <button
              onClick={() => setActiveTab('lpj')}
              className="ml-auto text-indigo-600 hover:text-indigo-700 underline text-xs font-bold shrink-0"
            >
              Lihat Rincian
            </button>
          </div>
        </div>
      )}

      {/* Main Header Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-15">
          
          {/* Brand & Organization Title */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center font-bold text-white text-xs shadow-xs">
              KT
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-900 leading-tight tracking-tight">
                  {profile.name}
                </span>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                  TA {budget.fiscalYear}
                </span>
              </div>
              <span className="text-[11px] text-slate-500 font-medium">
                Sistem Laporan Pertanggungjawaban & Keuangan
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
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'text-indigo-600 bg-indigo-50 font-semibold border border-indigo-100/80 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Action Icons & Controls */}
          <div className="flex items-center gap-2.5">
            {/* Sync Cloud Indicator in Light style */}
            <div className="hidden sm:flex items-center gap-2 border-l border-slate-200 pl-3 py-1">
              <div className={`w-2 h-2 rounded-full ${isSyncing ? 'bg-amber-500 animate-ping' : 'bg-emerald-500'}`} />
              <span className="text-xs text-slate-500 font-medium">{isSyncing ? 'Sinkron...' : 'Cloud Aktif'}</span>
            </div>

            {/* Notification Bell Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setShowNotifs(!showNotifs)}
                className="relative p-2 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors border border-slate-200 shadow-xs"
                title="Pemberitahuan & Notifikasi Anggaran"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifs.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white animate-pulse" />
                )}
              </button>

              {/* Notification Drawer */}
              {showNotifs && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-slate-200 py-3 z-50 animate-fadeIn">
                  <div className="px-4 pb-2.5 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-xs uppercase tracking-wider text-slate-800">Notifikasi Anggaran</h4>
                      {unreadNotifs.length > 0 && (
                        <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-rose-50 text-rose-600 border border-rose-200">
                          {unreadNotifs.length} Baru
                        </span>
                      )}
                    </div>
                    {unreadNotifs.length > 0 && (
                      <button
                        onClick={markAllNotificationsAsRead}
                        className="text-xs font-semibold text-indigo-600 hover:underline"
                      >
                        Tandai Semua Dibaca
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 p-2 space-y-1">
                    {notifications.length === 0 ? (
                      <p className="p-6 text-center text-xs text-slate-400">Tidak ada notifikasi baru</p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => {
                            markNotificationAsRead(n.id);
                            if (n.linkTab) setActiveTab(n.linkTab);
                            setShowNotifs(false);
                          }}
                          className={`p-3 rounded-lg cursor-pointer transition-colors ${
                            n.read
                              ? 'bg-transparent hover:bg-slate-50 opacity-70'
                              : 'bg-indigo-50/60 hover:bg-indigo-50 border border-indigo-100'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            {n.type === 'danger' || n.type === 'warning' ? (
                              <div className={`p-1.5 rounded-lg shrink-0 ${n.type === 'danger' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}`}>
                                <AlertTriangle className="w-3.5 h-3.5" />
                              </div>
                            ) : (
                              <div className="p-1.5 rounded-lg bg-indigo-100 text-indigo-700 shrink-0">
                                <Info className="w-3.5 h-3.5" />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-xs text-slate-900">{n.title}</p>
                              <p className="text-xs text-slate-600 mt-0.5 leading-snug">{n.message}</p>
                              <span className="text-[10px] text-slate-400 mt-1 block font-mono">{n.timestamp}</span>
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
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 hover:bg-slate-100 transition-all shadow-xs"
              >
                <div className="w-6 h-6 rounded-md bg-indigo-600 text-white flex items-center justify-center text-xs font-bold">
                  {currentRole.charAt(0).toUpperCase()}
                </div>
                <div className="text-left hidden md:block">
                  <p className="leading-none text-xs font-bold capitalize text-slate-800">{roleLabels[currentRole].label.split('/')[0]}</p>
                  <p className="text-[10px] text-slate-500">{roleLabels[currentRole].badge}</p>
                </div>
              </button>

              {/* Role Dropdown */}
              {showRoleMenu && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-200 py-3 z-50 animate-fadeIn">
                  <div className="px-4 pb-2.5 border-b border-slate-100">
                    <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Pengguna & Hak Akses</p>
                    <p className="font-bold text-xs text-slate-900 mt-0.5 truncate">
                      {currentUser?.displayName}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{currentUser?.email}</p>
                  </div>

                  <div className="p-2 space-y-1">
                    <p className="px-2 pt-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ganti Peran Pengurus (Demo/Test):</p>
                    {(['ketua', 'bendahara', 'sekretaris', 'anggota'] as UserRole[]).map((r) => (
                      <button
                        key={r}
                        onClick={() => {
                          setCurrentRole(r);
                          setShowRoleMenu(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                          currentRole === r
                            ? 'bg-indigo-50 text-indigo-700 font-bold border border-indigo-100'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div className="text-left">
                          <p>{roleLabels[r].label}</p>
                          <span className="text-[10px] text-slate-400 block">{roleLabels[r].badge}</span>
                        </div>
                        {currentRole === r && <Check className="w-4 h-4 text-indigo-600" />}
                      </button>
                    ))}
                  </div>

                  <div className="p-2 pt-2 border-t border-slate-100">
                    {authError && (
                      <div className="mb-2 p-2 rounded-lg bg-rose-50 border border-rose-200 text-[11px] text-rose-700 flex items-start justify-between gap-1">
                        <span>{authError}</span>
                        <button onClick={clearAuthError} className="text-rose-500 hover:text-rose-700 font-bold ml-1">×</button>
                      </div>
                    )}
                    {firebaseUser ? (
                      <button
                        onClick={signOut}
                        className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" /> Keluar Akun Google
                      </button>
                    ) : (
                      <button
                        onClick={signInWithGoogle}
                        disabled={isSigningIn}
                        className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors shadow-xs"
                      >
                        {isSigningIn ? (
                          <>
                            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>Menghubungkan...</span>
                          </>
                        ) : (
                          <>
                            <LogIn className="w-3.5 h-3.5" />
                            <span>Masuk dengan Google</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="lg:hidden p-2 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 shadow-xs"
            >
              {showMobileMenu ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

          </div>
        </div>

        {/* Mobile Dropdown Nav */}
        {showMobileMenu && (
          <div className="lg:hidden pb-3 pt-2 border-t border-slate-100 grid grid-cols-2 gap-1.5 animate-fadeIn">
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
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white font-bold'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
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
