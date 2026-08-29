import React, { useState, useRef } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { formatRupiah } from '../utils/exportPdf';
import { 
  Building2, 
  Save, 
  Check, 
  RotateCcw, 
  FileText, 
  Shield, 
  PiggyBank, 
  CreditCard, 
  Plus, 
  Trash2, 
  Cloud,
  CheckCircle2,
  AlertCircle,
  Mail,
  UserCheck,
  LogOut,
  KeyRound,
  RefreshCw,
  Download,
  Upload,
  Database,
  ShieldCheck
} from 'lucide-react';
import { LoginModal } from './LoginModal';

export const ProfileSettingsView: React.FC = () => {
  const { 
    profile, 
    budget, 
    updateOrgProfile, 
    updateBudgetSetting, 
    resetToInitialData, 
    isSyncing, 
    lastSyncedAt,
    cloudConnected,
    syncWithFirestore,
    exportBackupJson,
    importBackupJson
  } = useData();
  const { currentUser, currentRole, firebaseUser, signOut, canEditSettings } = useAuth();

  const [profileForm, setProfileForm] = useState(profile);
  const [budgetForm, setBudgetForm] = useState(budget);
  const [newMissionItem, setNewMissionItem] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [syncSuccessMsg, setSyncSuccessMsg] = useState<string | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleManualSync = async () => {
    const success = await syncWithFirestore();
    if (success) {
      setSyncSuccessMsg('Data berhasil disinkronkan langsung dengan Cloud Firestore!');
      setTimeout(() => setSyncSuccessMsg(null), 4000);
    } else {
      setSyncSuccessMsg('Gagal menyinkronkan dengan Firestore. Data tetap tersimpan aman di peramban.');
      setTimeout(() => setSyncSuccessMsg(null), 4000);
    }
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const content = event.target?.result as string;
      if (content) {
        const ok = await importBackupJson(content);
        if (ok) {
          setSyncSuccessMsg('Cadangan database berhasil dipulihkan dan disinkronkan ke Cloud Firestore!');
          setTimeout(() => setSyncSuccessMsg(null), 5000);
        } else {
          setSyncSuccessMsg('Format file cadangan tidak valid.');
          setTimeout(() => setSyncSuccessMsg(null), 4000);
        }
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateOrgProfile(profileForm);
    await updateBudgetSetting(budgetForm);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleAddMission = () => {
    if (!newMissionItem.trim()) return;
    setProfileForm({
      ...profileForm,
      mission: [...profileForm.mission, newMissionItem.trim()],
    });
    setNewMissionItem('');
  };

  const handleRemoveMission = (idx: number) => {
    setProfileForm({
      ...profileForm,
      mission: profileForm.mission.filter((_, i) => i !== idx),
    });
  };

  const handleResetData = async () => {
    if (confirm('Kembalikan seluruh data profil, anggaran, LPJ, buku kas, dan anggota ke data awal standar?')) {
      await resetToInitialData();
      alert('Data berhasil diatur ulang ke data awal.');
    }
  };

  return (
    <div className="space-y-5 pb-8 animate-fadeIn text-slate-800">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
            Profil Karang Taruna & Pengaturan Dokumen
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Ubah identitas organisasi, struktur KOP surat resmi PDF, lembar pengesahan, dan plafon anggaran tahunan
          </p>
        </div>

        <div className="flex items-center gap-2">
          {savedSuccess && (
            <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Tersimpan!
            </span>
          )}
          {canEditSettings && (
            <button
              onClick={handleSaveProfile}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-all shadow-xs active:scale-95"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Simpan Seluruh Pengaturan</span>
            </button>
          )}
        </div>
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-5">
        {/* Section 1: Identitas Karang Taruna */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Building2 className="w-4 h-4 text-emerald-700" />
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700">
              1. Identitas & Legalitas Karang Taruna (Untuk KOP Dokumen)
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                Nama Organisasi *
              </label>
              <input
                type="text"
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="w-full text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                Sub-Nama / Unit RW / Kelurahan *
              </label>
              <input
                type="text"
                required
                value={profileForm.subName}
                onChange={(e) => setProfileForm({ ...profileForm, subName: e.target.value })}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                Kelurahan / Desa
              </label>
              <input
                type="text"
                value={profileForm.village}
                onChange={(e) => setProfileForm({ ...profileForm, village: e.target.value })}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                Kecamatan
              </label>
              <input
                type="text"
                value={profileForm.district}
                onChange={(e) => setProfileForm({ ...profileForm, district: e.target.value })}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                Kota / Kabupaten
              </label>
              <input
                type="text"
                value={profileForm.city}
                onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                Alamat Sekretariat Lengkap
              </label>
              <input
                type="text"
                value={profileForm.secretariatAddress}
                onChange={(e) => setProfileForm({ ...profileForm, secretariatAddress: e.target.value })}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                No. HP / WhatsApp Resmi
              </label>
              <input
                type="text"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                Email Resmi Organisasi
              </label>
              <input
                type="email"
                value={profileForm.email}
                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
              Motto & Slogan Karang Taruna
            </label>
            <input
              type="text"
              value={profileForm.motto}
              onChange={(e) => setProfileForm({ ...profileForm, motto: e.target.value })}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
            />
          </div>
        </div>

        {/* Section 2: Visi & Misi */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <FileText className="w-4 h-4 text-emerald-700" />
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700">
              2. Visi & Misi Organisasi
            </h3>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
              Visi Karang Taruna
            </label>
            <textarea
              rows={2}
              value={profileForm.vision}
              onChange={(e) => setProfileForm({ ...profileForm, vision: e.target.value })}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none resize-none"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
              Daftar Misi Karang Taruna
            </label>
            <div className="space-y-2 mb-3">
              {profileForm.mission.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center justify-center text-[10px] font-bold shrink-0">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={item}
                    onChange={(e) => {
                      const updated = [...profileForm.mission];
                      updated[idx] = e.target.value;
                      setProfileForm({ ...profileForm, mission: updated });
                    }}
                    className="flex-1 text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveMission(idx)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Tambahkan poin misi baru..."
                value={newMissionItem}
                onChange={(e) => setNewMissionItem(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddMission();
                  }
                }}
                className="flex-1 text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={handleAddMission}
                className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 flex items-center gap-1.5 shrink-0 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah Misi
              </button>
            </div>
          </div>
        </div>

        {/* Section 3: Pejabat Pengesahan & Tanda Tangan Dokumen LPJ */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Shield className="w-4 h-4 text-emerald-700" />
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700">
              3. Data Pejabat Pengesahan (Otomatis tercetak di Lembar Tanda Tangan PDF)
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Ketua */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
              <span className="text-xs font-bold text-slate-800 block">
                Ketua Karang Taruna (Mengetahui)
              </span>
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">Nama Lengkap & Gelar</label>
                <input
                  type="text"
                  value={profileForm.ketuaName}
                  onChange={(e) => setProfileForm({ ...profileForm, ketuaName: e.target.value })}
                  className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">NIK KTP</label>
                <input
                  type="text"
                  value={profileForm.ketuaNik}
                  onChange={(e) => setProfileForm({ ...profileForm, ketuaNik: e.target.value })}
                  className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                />
              </div>
            </div>

            {/* Bendahara */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
              <span className="text-xs font-bold text-slate-800 block">
                Bendahara Umum (Pembuat Laporan)
              </span>
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">Nama Lengkap & Gelar</label>
                <input
                  type="text"
                  value={profileForm.bendaharaName}
                  onChange={(e) => setProfileForm({ ...profileForm, bendaharaName: e.target.value })}
                  className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">NIK KTP</label>
                <input
                  type="text"
                  value={profileForm.bendaharaNik}
                  onChange={(e) => setProfileForm({ ...profileForm, bendaharaNik: e.target.value })}
                  className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Sekretaris */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
              <span className="text-xs font-bold text-slate-800 block">
                Sekretaris Umum
              </span>
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  value={profileForm.sekretarisName}
                  onChange={(e) => setProfileForm({ ...profileForm, sekretarisName: e.target.value })}
                  className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                />
              </div>
            </div>

            {/* Pembina / Ketua RW */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
              <span className="text-xs font-bold text-slate-800 block">
                Pembina / Ketua RW (Menyetujui)
              </span>
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">Nama & Jabatan Pembina</label>
                <input
                  type="text"
                  value={profileForm.pembinaName}
                  onChange={(e) => setProfileForm({ ...profileForm, pembinaName: e.target.value })}
                  className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 4: Anggaran Awal & Batas Notifikasi */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <PiggyBank className="w-4 h-4 text-amber-600" />
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700">
              4. Plafon Anggaran Awal Tahun Berjalan & Ambang Batas Notifikasi
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                Anggaran Awal Tahun Berjalan (Rp) *
              </label>
              <input
                type="number"
                min="0"
                value={budgetForm.initialBudget}
                onChange={(e) => setBudgetForm({ ...budgetForm, initialBudget: Number(e.target.value) || 0 })}
                className="w-full text-xs font-mono font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
              />
              <span className="text-[11px] text-slate-500 mt-1 font-medium block">
                {formatRupiah(budgetForm.initialBudget)}
              </span>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                Tahun Anggaran (TA)
              </label>
              <input
                type="number"
                value={budgetForm.fiscalYear}
                onChange={(e) => setBudgetForm({ ...budgetForm, fiscalYear: Number(e.target.value) || 2026 })}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                Batas Peringatan Waspada (%)
              </label>
              <input
                type="number"
                min="50"
                max="99"
                value={budgetForm.warningThresholdPercent}
                onChange={(e) => setBudgetForm({ ...budgetForm, warningThresholdPercent: Number(e.target.value) || 80 })}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
              />
              <span className="text-[11px] text-slate-500 mt-1 block">Default: 80% (Kuning)</span>
            </div>
          </div>
        </div>

        {/* Section 5: Akun & Autentikasi Firebase Email */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-emerald-600" />
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700">
                5. Akun Pengurus & Autentikasi Firebase Email
              </h3>
            </div>
            {firebaseUser ? (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Terhubung Firebase Auth
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                Mode Demo / Tamu
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">
                Status Akun Aktif
              </span>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-bold text-sm flex items-center justify-center shadow-xs">
                  {currentUser?.displayName ? currentUser.displayName.slice(0, 2).toUpperCase() : 'KT'}
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-xs text-slate-900 truncate">
                    {currentUser?.displayName || 'Pengurus Karang Taruna'}
                  </h4>
                  <p className="text-[11px] text-slate-500 font-mono truncate">
                    {firebaseUser?.email || currentUser?.email || 'Belum masuk dengan email'}
                  </p>
                </div>
              </div>
              <div className="pt-2 flex items-center gap-2 text-xs">
                <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase">
                  Peran: {currentRole}
                </span>
                <span className="text-slate-500 text-[11px]">
                  ({currentUser?.positionTitle})
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between gap-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block mb-1">
                  Kelola Akses Email
                </span>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Gunakan email dan kata sandi untuk autentikasi aman sesuai standar Firebase Auth. Setiap pengurus dapat mendaftar atau masuk dengan email masing-masing.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {firebaseUser ? (
                  <button
                    type="button"
                    onClick={signOut}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition-colors shadow-xs"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Keluar Akun ({firebaseUser.email?.split('@')[0]})</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setShowLoginModal(true)}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-all shadow-xs active:scale-95"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Masuk dengan Email</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowLoginModal(true)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
                    >
                      <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Daftar Akun Baru</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Section 6: Keamanan Cloud Firestore & Pencadangan Data */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-600" />
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700">
                6. Penyimpanan Cloud Firestore & Pencadangan Data
              </h3>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1.5">
              <div className={`w-2 h-2 rounded-full ${isSyncing ? 'bg-amber-500 animate-ping' : 'bg-emerald-500'}`} />
              <span>{isSyncing ? 'Menyinkronkan...' : 'Cloud Firestore Aktif'}</span>
            </span>
          </div>

          {/* Sync Message Alert */}
          {syncSuccessMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{syncSuccessMsg}</span>
            </div>
          )}

          {/* Explanation Banner */}
          <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200/70 space-y-2">
            <div className="flex items-center gap-2 text-emerald-900 font-bold text-xs">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span>Mengapa Data Tidak Akan Hilang Saat Logout?</span>
            </div>
            <p className="text-xs text-emerald-800/90 leading-relaxed">
              Seluruh pencatatan (pengeluaran LPJ, kwitansi, buku kas BKU, rencana kegiatan, serta data anggota) disimpan secara <strong>abadi di Google Cloud Firestore</strong>. Saat Anda keluar akun (<em>logout</em>), sesi pengguna ditutup dengan aman, namun seluruh rekaman keuangan organisasi tetap tersimpan di server cloud dan tersinkronisasi otomatis saat Anda masuk kembali dari perangkat mana pun.
            </p>
            <div className="flex flex-wrap items-center gap-y-1 gap-x-4 pt-1 text-[11px] text-emerald-700 font-mono">
              <span>Database ID: <strong className="text-emerald-900 font-semibold">ai-studio-719c4911-8506-4e7a-8b07-43fe2f915d9f</strong></span>
              <span>Terakhir Sinkron: <strong className="text-emerald-900 font-semibold">{lastSyncedAt ? lastSyncedAt.toLocaleTimeString('id-ID') : 'Real-time'}</strong></span>
            </div>
          </div>

          {/* Action Grid: Manual Sync, Export Backup, Import Backup */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
            {/* Manual Sync Button */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between gap-3">
              <div>
                <span className="font-bold text-xs text-slate-800 block">Sinkronisasi Cloud</span>
                <p className="text-[11px] text-slate-500 mt-0.5">Tarik dan perbarui data kas secara instan dari database cloud.</p>
              </div>
              <button
                type="button"
                onClick={handleManualSync}
                disabled={isSyncing}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs font-semibold transition-all shadow-2xs active:scale-95 disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-emerald-600 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Menyinkronkan...' : 'Sinkronkan Sekarang'}</span>
              </button>
            </div>

            {/* Export Backup JSON */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between gap-3">
              <div>
                <span className="font-bold text-xs text-slate-800 block">Unduh Cadangan (Backup)</span>
                <p className="text-[11px] text-slate-500 mt-0.5">Simpan salinan cadangan lengkap database dalam format JSON ke perangkat Anda.</p>
              </div>
              <button
                type="button"
                onClick={exportBackupJson}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs font-semibold transition-all shadow-2xs active:scale-95"
              >
                <Download className="w-3.5 h-3.5 text-emerald-600" />
                <span>Unduh File Backup JSON</span>
              </button>
            </div>

            {/* Import Restore JSON */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between gap-3">
              <div>
                <span className="font-bold text-xs text-slate-800 block">Pulihkan Data (Restore)</span>
                <p className="text-[11px] text-slate-500 mt-0.5">Unggah dan pulihkan data dari file backup JSON sebelumnya.</p>
              </div>
              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileImport}
                  accept=".json,application/json"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs font-semibold transition-all shadow-2xs active:scale-95"
                >
                  <Upload className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Unggah File Cadangan</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Action Bottom */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-200">
          <button
            type="button"
            onClick={handleResetData}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Kembalikan Data Contoh Awal</span>
          </button>

          {canEditSettings && (
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-all shadow-xs active:scale-95"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Simpan Seluruh Pengaturan</span>
            </button>
          )}
        </div>
      </form>

      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
      />
    </div>
  );
};
