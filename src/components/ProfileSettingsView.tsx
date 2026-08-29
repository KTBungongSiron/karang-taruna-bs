import React, { useState } from 'react';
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
  AlertCircle
} from 'lucide-react';

export const ProfileSettingsView: React.FC = () => {
  const { profile, budget, updateOrgProfile, updateBudgetSetting, resetToInitialData, isSyncing, lastSyncedAt } = useData();
  const { canEditSettings } = useAuth();

  const [profileForm, setProfileForm] = useState(profile);
  const [budgetForm, setBudgetForm] = useState(budget);
  const [newMissionItem, setNewMissionItem] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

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
    <div className="space-y-3 pb-8 animate-fadeIn text-slate-200">
      {/* Header */}
      <div className="bg-[#1E293B] p-3.5 rounded-lg border border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-sm sm:text-base font-bold text-white tracking-tight">
            Profil Karang Taruna & Pengaturan Dokumen
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Ubah identitas organisasi, struktur KOP surat resmi PDF, lembar pengesahan, dan plafon anggaran tahunan
          </p>
        </div>

        <div className="flex items-center gap-2">
          {savedSuccess && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold animate-fadeIn">
              <CheckCircle2 className="w-3.5 h-3.5" /> Tersimpan!
            </span>
          )}
          {canEditSettings && (
            <button
              onClick={handleSaveProfile}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs transition-colors shadow-xs"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Simpan Seluruh Pengaturan</span>
            </button>
          )}
        </div>
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-3">
        {/* Section 1: Identitas Karang Taruna */}
        <div className="bg-[#1E293B] p-3.5 rounded-lg border border-slate-800 shadow-xs space-y-3">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5">
            <Building2 className="w-3.5 h-3.5 text-indigo-400" />
            <h2 className="font-bold text-xs uppercase tracking-wider text-slate-300">
              1. Identitas & Legalitas Karang Taruna (Untuk KOP Dokumen)
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                Nama Organisasi *
              </label>
              <input
                type="text"
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="w-full text-xs font-bold bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white focus:ring-1 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                Sub-Nama / Unit RW / Kelurahan *
              </label>
              <input
                type="text"
                required
                value={profileForm.subName}
                onChange={(e) => setProfileForm({ ...profileForm, subName: e.target.value })}
                className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white focus:ring-1 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                Kelurahan / Desa
              </label>
              <input
                type="text"
                value={profileForm.village}
                onChange={(e) => setProfileForm({ ...profileForm, village: e.target.value })}
                className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                Kecamatan
              </label>
              <input
                type="text"
                value={profileForm.district}
                onChange={(e) => setProfileForm({ ...profileForm, district: e.target.value })}
                className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                Kota / Kabupaten
              </label>
              <input
                type="text"
                value={profileForm.city}
                onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                Alamat Sekretariat Lengkap
              </label>
              <input
                type="text"
                value={profileForm.secretariatAddress}
                onChange={(e) => setProfileForm({ ...profileForm, secretariatAddress: e.target.value })}
                className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                No. HP / WhatsApp Resmi
              </label>
              <input
                type="text"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                Email Resmi Organisasi
              </label>
              <input
                type="email"
                value={profileForm.email}
                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
              Motto & Slogan Karang Taruna
            </label>
            <input
              type="text"
              value={profileForm.motto}
              onChange={(e) => setProfileForm({ ...profileForm, motto: e.target.value })}
              className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
            />
          </div>
        </div>

        {/* Section 2: Visi & Misi */}
        <div className="bg-[#1E293B] p-3.5 rounded-lg border border-slate-800 shadow-xs space-y-3">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5">
            <FileText className="w-3.5 h-3.5 text-indigo-400" />
            <h2 className="font-bold text-xs uppercase tracking-wider text-slate-300">
              2. Visi & Misi Organisasi
            </h2>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
              Visi Karang Taruna
            </label>
            <textarea
              rows={2}
              value={profileForm.vision}
              onChange={(e) => setProfileForm({ ...profileForm, vision: e.target.value })}
              className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none resize-none"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
              Daftar Misi Karang Taruna
            </label>
            <div className="space-y-1.5 mb-2">
              {profileForm.mission.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center justify-center text-[9px] font-bold shrink-0">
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
                    className="flex-1 text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveMission(idx)}
                    className="p-1 text-slate-400 hover:text-rose-400 rounded hover:bg-slate-800"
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
                className="flex-1 text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none placeholder:text-slate-500"
              />
              <button
                type="button"
                onClick={handleAddMission}
                className="px-3 py-1.5 text-xs font-medium rounded bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-600/30 flex items-center gap-1 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah Misi
              </button>
            </div>
          </div>
        </div>

        {/* Section 3: Pejabat Pengesahan & Tanda Tangan Dokumen LPJ */}
        <div className="bg-[#1E293B] p-3.5 rounded-lg border border-slate-800 shadow-xs space-y-3">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <h2 className="font-bold text-xs uppercase tracking-wider text-slate-300">
              3. Data Pejabat Pengesahan (Otomatis tercetak di Lembar Tanda Tangan PDF)
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Ketua */}
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
              <span className="text-[11px] font-bold text-slate-300 block">
                Ketua Karang Taruna (Mengetahui)
              </span>
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Nama Lengkap & Gelar</label>
                <input
                  type="text"
                  value={profileForm.ketuaName}
                  onChange={(e) => setProfileForm({ ...profileForm, ketuaName: e.target.value })}
                  className="w-full text-xs bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">NIK KTP</label>
                <input
                  type="text"
                  value={profileForm.ketuaNik}
                  onChange={(e) => setProfileForm({ ...profileForm, ketuaNik: e.target.value })}
                  className="w-full text-xs bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>

            {/* Bendahara */}
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
              <span className="text-[11px] font-bold text-slate-300 block">
                Bendahara Umum (Pembuat Laporan)
              </span>
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Nama Lengkap & Gelar</label>
                <input
                  type="text"
                  value={profileForm.bendaharaName}
                  onChange={(e) => setProfileForm({ ...profileForm, bendaharaName: e.target.value })}
                  className="w-full text-xs bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">NIK KTP</label>
                <input
                  type="text"
                  value={profileForm.bendaharaNik}
                  onChange={(e) => setProfileForm({ ...profileForm, bendaharaNik: e.target.value })}
                  className="w-full text-xs bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Sekretaris */}
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
              <span className="text-[11px] font-bold text-slate-300 block">
                Sekretaris Umum
              </span>
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  value={profileForm.sekretarisName}
                  onChange={(e) => setProfileForm({ ...profileForm, sekretarisName: e.target.value })}
                  className="w-full text-xs bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>

            {/* Pembina / Ketua RW */}
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
              <span className="text-[11px] font-bold text-slate-300 block">
                Pembina / Ketua RW (Menyetujui)
              </span>
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Nama & Jabatan Pembina</label>
                <input
                  type="text"
                  value={profileForm.pembinaName}
                  onChange={(e) => setProfileForm({ ...profileForm, pembinaName: e.target.value })}
                  className="w-full text-xs bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 4: Anggaran Awal & Batas Notifikasi */}
        <div className="bg-[#1E293B] p-3.5 rounded-lg border border-slate-800 shadow-xs space-y-3">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5">
            <PiggyBank className="w-3.5 h-3.5 text-amber-400" />
            <h2 className="font-bold text-xs uppercase tracking-wider text-slate-300">
              4. Plafon Anggaran Awal Tahun Berjalan & Ambang Batas Notifikasi
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                Anggaran Awal Tahun Berjalan (Rp) *
              </label>
              <input
                type="number"
                min="0"
                value={budgetForm.initialBudget}
                onChange={(e) => setBudgetForm({ ...budgetForm, initialBudget: Number(e.target.value) || 0 })}
                className="w-full text-xs font-mono font-bold bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white focus:ring-1 focus:ring-indigo-500 outline-none"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                {formatRupiah(budgetForm.initialBudget)}
              </span>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                Tahun Anggaran (TA)
              </label>
              <input
                type="number"
                value={budgetForm.fiscalYear}
                onChange={(e) => setBudgetForm({ ...budgetForm, fiscalYear: Number(e.target.value) || 2026 })}
                className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                Batas Peringatan Waspada (%)
              </label>
              <input
                type="number"
                min="50"
                max="99"
                value={budgetForm.warningThresholdPercent}
                onChange={(e) => setBudgetForm({ ...budgetForm, warningThresholdPercent: Number(e.target.value) || 80 })}
                className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">Default: 80% (Kuning)</span>
            </div>
          </div>
        </div>

        {/* Action Bottom */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-800">
          <button
            type="button"
            onClick={handleResetData}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Kembalikan Data Contoh Awal</span>
          </button>

          {canEditSettings && (
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs transition-colors shadow-xs active:scale-95"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Simpan Seluruh Pengaturan</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
