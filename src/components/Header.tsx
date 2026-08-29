import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { 
  Bell, 
  Menu, 
  X, 
  Shield, 
  Check, 
  LogIn, 
  LogOut, 
  Sparkles, 
  AlertTriangle,
  FileDown,
  FileSpreadsheet,
  Plus,
  RefreshCw,
  Mail,
  UserPlus
} from 'lucide-react';
import { exportLpjToPdf } from '../utils/exportPdf';
import { exportAllToExcel } from '../utils/exportExcel';
import { LoginModal } from './LoginModal';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenQuickEntry: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenQuickEntry
}) => {
  const { 
    profile, 
    budget, 
    expenses, 
    cashEntries, 
    activities, 
    members,
    notifications, 
    isSyncing, 
    lastSyncedAt, 
    cloudConnected,
    syncWithFirestore,
    markNotificationAsRead, 
    markAllNotificationsAsRead, 
    budgetStatus, 
    realizationPercentage 
  } = useData();

  const { currentUser, currentRole, setCurrentRole, firebaseUser, signOut, authError, authSuccess, clearAuthError, clearAuthSuccess } = useAuth();

  const [showNotifs, setShowNotifs] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showMobileDrawer, setShowMobileDrawer] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);

  const unreadNotifs = notifications.filter((n) => !n.read);

  // Close popovers on click outside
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

  const tabTitles: Record<string, { title: string; subtitle: string }> = {
    dashboard: { 
      title: 'Dasbor Keuangan & Realisasi', 
      subtitle: `Ringkasan pergerakan kas, status pagu anggaran TA ${budget.fiscalYear}, dan metrik organisasi` 
    },
    lpj: { 
      title: 'Laporan Pertanggungjawaban (LPJ)', 
      subtitle: 'Daftar pengeluaran riil, rekapitulasi nota bukti belanja fisik, dan cetak dokumen pengesahan' 
    },
    expenses: { 
      title: 'Laporan Pertanggungjawaban (LPJ)', 
      subtitle: 'Daftar pengeluaran riil, rekapitulasi nota bukti belanja fisik, dan cetak dokumen pengesahan' 
    },
    bku: { 
      title: 'Buku Kas Umum (BKU)', 
      subtitle: 'Pencatatan kas masuk swadaya/donasi, kas keluar operasional, dan saldo akhir berjalan' 
    },
    kegiatan: { 
      title: 'Agenda & Laporan Kegiatan', 
      subtitle: 'Jadwal program kerja kepemudaan, absensi daftar hadir warga, dan dokumentasi' 
    },
    activities: { 
      title: 'Agenda & Laporan Kegiatan', 
      subtitle: 'Jadwal program kerja kepemudaan, absensi daftar hadir warga, dan dokumentasi' 
    },
    organisasi: { 
      title: 'Struktur Organisasi & Keanggotaan', 
      subtitle: 'Bagan kepengurusan dinamis Karang Taruna dan direktori kontak pengurus' 
    },
    organization: { 
      title: 'Struktur Organisasi & Keanggotaan', 
      subtitle: 'Bagan kepengurusan dinamis Karang Taruna dan direktori kontak pengurus' 
    },
    pengaturan: { 
      title: 'Profil Organisasi & Format KOP', 
      subtitle: 'Konfigurasi identitas legalitas, KOP surat resmi PDF, lembar tanda tangan, dan pagu anggaran' 
    },
    settings: { 
      title: 'Profil Organisasi & Format KOP', 
      subtitle: 'Konfigurasi identitas legalitas, KOP surat resmi PDF, lembar tanda tangan, dan pagu anggaran' 
    },
  };

  const currentTabInfo = tabTitles[activeTab] || tabTitles['dashboard'];

  const roleLabels: Record<UserRole, { label: string; badge: string; color: string }> = {
    ketua: { label: 'Ketua / Admin', badge: 'Hak Penuh', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
    bendahara: { label: 'Bendahara Umum', badge: 'Keuangan & Nota', color: 'bg-teal-50 text-teal-800 border-teal-200' },
    sekretaris: { label: 'Sekretaris Umum', badge: 'Agenda & Roster', color: 'bg-blue-50 text-blue-800 border-blue-200' },
    anggota: { label: 'Anggota Karang Taruna', badge: 'Transparansi', color: 'bg-slate-100 text-slate-700 border-slate-200' },
  };

  const handleExportPdf = () => {
    exportLpjToPdf({
      profile,
      budget,
      expenses,
      reportTitle: `LAPORAN REKAPITULASI REALISASI ANGGARAN TA ${budget.fiscalYear}`,
      periodText: `Periode Kepengurusan ${profile.period} - ${profile.subName}`,
    });
  };

  const handleExportExcel = () => {
    exportAllToExcel({
      profile,
      budget,
      expenses,
      cashEntries,
      activities,
      members,
    });
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 text-slate-800 shadow-xs">
      {/* Top Banner if Budget Warning */}
      {budgetStatus !== 'normal' && (
        <div className={`py-1 px-4 text-xs font-semibold flex items-center justify-between transition-colors ${
          budgetStatus === 'overbudget' 
            ? 'bg-rose-50 text-rose-800 border-b border-rose-200' 
            : budgetStatus === 'critical'
              ? 'bg-amber-50 text-amber-900 border-b border-amber-200'
              : 'bg-yellow-50 text-yellow-900 border-b border-yellow-200'
        }`}>
          <div className="flex items-center gap-2 max-w-7xl mx-auto w-full">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-rose-600 animate-pulse" />
            <span className="truncate text-xs">
              {budgetStatus === 'overbudget' && `PERHATIAN: Realisasi belanja melebihi total anggaran (100%+).`}
              {budgetStatus === 'critical' && `PERINGATAN KRITIS: Realisasi anggaran mencapai ${realizationPercentage}% (Mendekati limit).`}
              {budgetStatus === 'warning' && `NOTIFIKASI: Belanja tahun berjalan mencapai ${realizationPercentage}% (Batas waspada 80%).`}
            </span>
            <button
              onClick={() => setActiveTab('lpj')}
              className="ml-auto text-emerald-700 hover:text-emerald-800 underline text-xs font-bold shrink-0"
            >
              Rincian
            </button>
          </div>
        </div>
      )}

      {/* Main Header Bar */}
      <div className="px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Left Side: Mobile Menu Button & Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setShowMobileDrawer(true)}
            className="md:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex flex-col min-w-0">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
              >
                <div className="flex items-center gap-2">
                  <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate tracking-tight">
                    {currentTabInfo.title}
                  </h1>
                  <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100">
                    TA {budget.fiscalYear}
                  </span>
                </div>
                <p className="hidden md:block text-[11px] text-slate-500 truncate mt-0.5">
                  {currentTabInfo.subtitle}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Right Side: Quick Action + Sync Cloud + Notifications + Role Switcher */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Quick Add Button */}
          <button
            onClick={onOpenQuickEntry}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-semibold text-xs transition-all shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Catat Baru</span>
          </button>

          {/* Realtime Cloud Sync Status Button */}
          <button
            onClick={() => syncWithFirestore()}
            disabled={isSyncing}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200/80 border border-slate-200 text-[11px] text-slate-700 font-medium transition-colors shadow-2xs"
            title="Klik untuk menyinkronkan data dengan Cloud Firestore"
          >
            <RefreshCw className={`w-3 h-3 text-emerald-600 ${isSyncing ? 'animate-spin text-amber-500' : ''}`} />
            <span>{isSyncing ? 'Menyinkronkan...' : 'Firestore Terhubung'}</span>
          </button>

          {/* Notification Center */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setShowNotifs(!showNotifs)}
              className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors relative"
              title="Notifikasi Anggaran & Kegiatan"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifs.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
              )}
            </button>

            {/* Notification Popover with AnimatePresence */}
            <AnimatePresence>
              {showNotifs && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -6 }}
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                  className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden z-50 origin-top-right text-xs"
                >
                  <div className="p-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-emerald-600" />
                      <h3 className="font-bold text-xs text-slate-900">Pemberitahuan Sistem</h3>
                      <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-100 text-emerald-800">
                        {unreadNotifs.length} Baru
                      </span>
                    </div>
                    {unreadNotifs.length > 0 && (
                      <button
                        onClick={markAllNotificationsAsRead}
                        className="text-[10px] text-emerald-700 hover:text-emerald-800 font-semibold"
                      >
                        Tandai Dibaca
                      </button>
                    )}
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400">
                        Tidak ada pemberitahuan baru
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => markNotificationAsRead(n.id)}
                          className={`p-3.5 transition-colors cursor-pointer text-xs ${
                            n.read ? 'bg-white hover:bg-slate-50 opacity-75' : 'bg-emerald-50/40 hover:bg-emerald-50/70 font-medium'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-bold text-slate-900">{n.title}</span>
                            <span className="text-[10px] text-slate-400 shrink-0">{n.timestamp.split('T')[0]}</span>
                          </div>
                          <p className="text-slate-600 text-[11px] mt-0.5">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* User Role Switcher Dropdown */}
          <div className="relative" ref={roleRef}>
            <button
              onClick={() => setShowRoleMenu(!showRoleMenu)}
              className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all shadow-xs"
            >
              <div className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-[10px] flex items-center justify-center border border-emerald-200">
                {currentRole.slice(0, 2).toUpperCase()}
              </div>
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-xs font-bold text-slate-900 capitalize leading-none">
                  {currentRole}
                </span>
                <span className="text-[9px] text-emerald-700 font-semibold uppercase">
                  {roleLabels[currentRole]?.badge || 'Aktif'}
                </span>
              </div>
            </button>

            {/* Role Menu Popover with AnimatePresence */}
            <AnimatePresence>
              {showRoleMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -6 }}
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                  className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden z-50 origin-top-right text-xs"
                >
                  <div className="p-3.5 border-b border-slate-100 bg-slate-50/70">
                    <span className="font-bold text-slate-900 block">Beralih Akses / Peran</span>
                    <span className="text-[11px] text-slate-500">Pilih peran untuk mensimulasikan otorisasi pengurus</span>
                  </div>

                  <div className="p-2 space-y-1">
                    {(Object.keys(roleLabels) as UserRole[]).map((r) => {
                      const isSelected = currentRole === r;
                      const info = roleLabels[r];
                      return (
                        <button
                          key={r}
                          onClick={() => {
                            setCurrentRole(r);
                            setShowRoleMenu(false);
                          }}
                          className={`w-full flex items-center justify-between p-2.5 rounded-xl transition-all ${
                            isSelected
                              ? 'bg-emerald-50 text-emerald-900 font-bold border border-emerald-200'
                              : 'hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <div className="flex flex-col text-left">
                            <span className="font-semibold capitalize">{info.label}</span>
                            <span className="text-[10px] text-slate-500">{info.badge}</span>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-emerald-600" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Firebase Email Authentication status & action */}
                  <div className="p-3 border-t border-slate-100 bg-slate-50/50 space-y-2">
                    {authError && (
                      <div className="p-2 rounded-lg bg-rose-50 border border-rose-200 text-[11px] text-rose-700 flex items-start justify-between gap-1">
                        <span>{authError}</span>
                        <button onClick={clearAuthError} className="text-rose-500 hover:text-rose-700 font-bold ml-1">×</button>
                      </div>
                    )}
                    {authSuccess && (
                      <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-700 flex items-start justify-between gap-1">
                        <span>{authSuccess}</span>
                        <button onClick={clearAuthSuccess} className="text-emerald-500 hover:text-emerald-700 font-bold ml-1">×</button>
                      </div>
                    )}

                    {firebaseUser ? (
                      <div className="space-y-2">
                        <div className="p-2 bg-white rounded-xl border border-slate-200/80 text-[11px]">
                          <span className="text-[10px] text-slate-400 block font-medium">Akun Terautentikasi:</span>
                          <span className="font-semibold text-slate-800 truncate block">{firebaseUser.email}</span>
                        </div>
                        <button
                          onClick={() => {
                            signOut();
                            setShowRoleMenu(false);
                          }}
                          className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors shadow-xs"
                        >
                          <LogOut className="w-3.5 h-3.5" /> Keluar Akun
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <button
                          onClick={() => {
                            setShowRoleMenu(false);
                            setShowLoginModal(true);
                          }}
                          className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-xs active:scale-95"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>Masuk dengan Email</span>
                        </button>
                        <button
                          onClick={() => {
                            setShowRoleMenu(false);
                            setShowLoginModal(true);
                          }}
                          className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                          <UserPlus className="w-3 h-3 text-emerald-600" />
                          <span>Daftar Akun Baru</span>
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Login Modal for Email Authentication */}
      <LoginModal 
        isOpen={showLoginModal} 
        onClose={() => setShowLoginModal(false)} 
      />

      {/* Mobile Drawer Navigation with AnimatePresence */}
      <AnimatePresence>
        {showMobileDrawer && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
              onClick={() => setShowMobileDrawer(false)}
            />

            {/* Drawer Body */}
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 400, damping: 35 }}
              className="relative w-72 max-w-[80vw] bg-white h-full shadow-2xl flex flex-col z-10 border-r border-slate-200"
            >
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
                    KT
                  </div>
                  <div>
                    <h3 className="font-bold text-xs text-slate-900 truncate">{profile.name}</h3>
                    <p className="text-[10px] text-slate-500">TA {budget.fiscalYear}</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowMobileDrawer(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-1 text-xs">
                {[
                  { id: 'dashboard', label: 'Dasbor Keuangan' },
                  { id: 'lpj', label: 'LPJ & Nota Belanja' },
                  { id: 'bku', label: 'Buku Kas (BKU)' },
                  { id: 'kegiatan', label: 'Agenda Kegiatan' },
                  { id: 'organisasi', label: 'Struktur Organisasi' },
                  { id: 'pengaturan', label: 'Profil & KOP Surat' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setShowMobileDrawer(false);
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-xl font-semibold transition-all ${
                      activeTab === item.id || (item.id === 'lpj' && activeTab === 'expenses')
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="p-4 border-t border-slate-100 space-y-2">
                <button
                  onClick={() => {
                    setShowMobileDrawer(false);
                    onOpenQuickEntry();
                  }}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-xs shadow-xs"
                >
                  + Entri Transaksi Cepat
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
};
