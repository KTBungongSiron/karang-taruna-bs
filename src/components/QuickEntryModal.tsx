import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { ExpenseCategory, ActivityCategory, ActivityParticipant } from '../types';
import { X, Receipt, BookOpen, CalendarDays, Upload, AlertCircle, CheckCircle2 } from 'lucide-react';

interface QuickEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const QuickEntryModal: React.FC<QuickEntryModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { addExpense, addCashEntry, addActivity, activities, members, isSyncing } = useData();
  const { currentRole, canEditFinance, canManageActivities } = useAuth();

  const [activeType, setActiveType] = useState<'expense' | 'cash' | 'activity'>('expense');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Form states for Expense
  const [expenseForm, setExpenseForm] = useState({
    date: new Date().toISOString().split('T')[0],
    category: 'Konsumsi' as ExpenseCategory,
    description: '',
    recipientName: '',
    amount: '',
    paymentMethod: 'Tunai' as 'Tunai' | 'Transfer Bank' | 'E-Wallet',
    activityId: '',
    receiptUrl: '',
    notes: '',
  });

  // Form states for Cash
  const [cashForm, setCashForm] = useState({
    date: new Date().toISOString().split('T')[0],
    type: 'masuk' as 'masuk' | 'keluar',
    category: 'Iuran Warga / Swadaya',
    description: '',
    amount: '',
  });

  // Form states for Activity
  const [activityForm, setActivityForm] = useState({
    title: '',
    targetDate: new Date().toISOString().split('T')[0],
    location: 'Balai Warga RW 05',
    category: 'Olahraga & Pemuda' as ActivityCategory,
    picName: '',
    picPhone: '',
    allocatedBudget: '',
    description: '',
  });

  if (!isOpen) return null;

  const handleExpenseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseForm.description || !expenseForm.amount) return;

    try {
      const act = activities.find(a => a.id === expenseForm.activityId);
      await addExpense({
        date: expenseForm.date,
        category: expenseForm.category,
        description: expenseForm.description,
        recipientName: expenseForm.recipientName || 'Penyedia Barang/Jasa',
        amount: Number(expenseForm.amount) || 0,
        paymentMethod: expenseForm.paymentMethod,
        activityId: expenseForm.activityId || undefined,
        activityTitle: act ? act.title : undefined,
        receiptUrl: expenseForm.receiptUrl || undefined,
        status: 'disetujui',
        notes: expenseForm.notes || undefined,
      });

      setSuccessMessage('Pengeluaran LPJ berhasil dicatat!');
      setTimeout(() => {
        setSuccessMessage(null);
        onClose();
        if (onSuccess) onSuccess();
      }, 900);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCashSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cashForm.description || !cashForm.amount) return;

    try {
      await addCashEntry({
        date: cashForm.date,
        type: cashForm.type,
        category: cashForm.category,
        description: cashForm.description,
        amount: Number(cashForm.amount) || 0,
        recordedBy: currentRole,
      });

      setSuccessMessage('Transaksi Kas (BKU) berhasil dicatat!');
      setTimeout(() => {
        setSuccessMessage(null);
        onClose();
        if (onSuccess) onSuccess();
      }, 900);
    } catch (err) {
      console.error(err);
    }
  };

  const handleActivitySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activityForm.title || !activityForm.picName) return;

    try {
      const defaultParticipants: ActivityParticipant[] = members.map((m) => ({
        memberId: m.id,
        name: m.name,
        roleOrPosition: m.position,
        status: 'belum',
      }));

      await addActivity({
        title: activityForm.title,
        targetDate: activityForm.targetDate,
        location: activityForm.location,
        category: activityForm.category,
        picName: activityForm.picName,
        picPhone: activityForm.picPhone || undefined,
        allocatedBudget: Number(activityForm.allocatedBudget) || 0,
        description: activityForm.description,
        status: 'rencana',
        participants: defaultParticipants,
      });

      setSuccessMessage('Agenda Kegiatan berhasil didaftarkan!');
      setTimeout(() => {
        setSuccessMessage(null);
        onClose();
        if (onSuccess) onSuccess();
      }, 900);
    } catch (err) {
      console.error(err);
    }
  };

  const handleReceiptUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setExpenseForm(prev => ({ ...prev, receiptUrl: event.target?.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
              +
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Entri Cepat Transaksi & Agenda</h3>
              <p className="text-[11px] text-slate-500">Catat transaksi keuangan atau buat kegiatan baru secara instan</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Tab Switcher */}
        <div className="px-5 pt-3 pb-1 border-b border-slate-100 flex gap-2">
          <button
            type="button"
            onClick={() => setActiveType('expense')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeType === 'expense'
                ? 'bg-rose-50 text-rose-700 border border-rose-200/80 shadow-xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>Pengeluaran LPJ</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveType('cash')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeType === 'cash'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/80 shadow-xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Kas Masuk/Keluar (BKU)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveType('activity')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeType === 'activity'
                ? 'bg-teal-50 text-teal-800 border border-teal-200/80 shadow-xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span>Agenda Kegiatan</span>
          </button>
        </div>

        {/* Success Alert Banner */}
        {successMessage && (
          <div className="mx-5 mt-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Modal Form Content */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {/* EXPENSE FORM */}
          {activeType === 'expense' && (
            <form onSubmit={handleExpenseSubmit} className="space-y-3.5">
              {!canEditFinance && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Peran aktif Anda saat ini ({currentRole}) hanya memiliki izin melihat. Beralih peran ke Ketua atau Bendahara untuk menyimpan.</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                    Tanggal Transaksi *
                  </label>
                  <input
                    type="date"
                    required
                    value={expenseForm.date}
                    onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                    Metode Pembayaran
                  </label>
                  <select
                    value={expenseForm.paymentMethod}
                    onChange={(e) => setExpenseForm({ ...expenseForm, paymentMethod: e.target.value as any })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  >
                    <option value="Tunai">Tunai</option>
                    <option value="Transfer Bank">Transfer Bank</option>
                    <option value="E-Wallet">E-Wallet (QRIS/GoPay/OVO)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                  Uraian Belanja / Pengeluaran *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Pembelian Snack & Konsumsi Rapat Panitia"
                  value={expenseForm.description}
                  onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none placeholder:text-slate-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                    Kategori Pengeluaran *
                  </label>
                  <select
                    value={expenseForm.category}
                    onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value as ExpenseCategory })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  >
                    <option value="Konsumsi">Konsumsi</option>
                    <option value="Perlengkapan & Logistik">Perlengkapan & Logistik</option>
                    <option value="Transportasi & Sewa">Transportasi & Sewa</option>
                    <option value="Publikasi & Dokumentasi">Publikasi & Dokumentasi</option>
                    <option value="Hadiah & Doorprize">Hadiah & Doorprize</option>
                    <option value="Honor & Juri">Honor & Juri</option>
                    <option value="Kesekretariatan & ATK">Kesekretariatan & ATK</option>
                    <option value="Lain-lain">Lain-lain</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                    Nominal Biaya (Rp) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1000"
                    placeholder="Contoh: 350000"
                    value={expenseForm.amount}
                    onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                    className="w-full text-xs font-mono font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                    Toko / Penerima Dana
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Toko Berkah Jaya"
                    value={expenseForm.recipientName}
                    onChange={(e) => setExpenseForm({ ...expenseForm, recipientName: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                    Hubungkan ke Kegiatan (Opsional)
                  </label>
                  <select
                    value={expenseForm.activityId}
                    onChange={(e) => setExpenseForm({ ...expenseForm, activityId: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  >
                    <option value="">-- Pengeluaran Umum / Mandiri --</option>
                    {activities.map((a) => (
                      <option key={a.id} value={a.id}>{a.title} ({a.targetDate})</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Receipt Image Attachment */}
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                  Lampiran Foto Bukti Nota / Kwitansi
                </label>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer border border-slate-200 transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Pilih Foto Nota</span>
                    <input type="file" accept="image/*" onChange={handleReceiptUpload} className="hidden" />
                  </label>
                  {expenseForm.receiptUrl ? (
                    <span className="text-[11px] text-emerald-700 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Foto terlampir
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-400">Bisa diunggah menyusul</span>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-medium rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={!canEditFinance}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white shadow-xs active:scale-95"
                >
                  Simpan Pengeluaran LPJ
                </button>
              </div>
            </form>
          )}

          {/* CASH BOOK FORM */}
          {activeType === 'cash' && (
            <form onSubmit={handleCashSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                    Jenis Transaksi Kas *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setCashForm({ ...cashForm, type: 'masuk', category: 'Iuran Warga' })}
                      className={`py-2 rounded-xl text-xs font-semibold border text-center transition-all ${
                        cashForm.type === 'masuk'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300 shadow-xs'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      + Kas Masuk (Debet)
                    </button>
                    <button
                      type="button"
                      onClick={() => setCashForm({ ...cashForm, type: 'keluar', category: 'Pengeluaran Operasional' })}
                      className={`py-2 rounded-xl text-xs font-semibold border text-center transition-all ${
                        cashForm.type === 'keluar'
                          ? 'bg-rose-50 text-rose-700 border-rose-300 shadow-xs'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      - Kas Keluar (Kredit)
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                    Tanggal Pembukuan *
                  </label>
                  <input
                    type="date"
                    required
                    value={cashForm.date}
                    onChange={(e) => setCashForm({ ...cashForm, date: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                  Uraian Transaksi Kas *
                </label>
                <input
                  type="text"
                  required
                  placeholder={cashForm.type === 'masuk' ? "Contoh: Penerimaan Kas Iuran Bulanan Warga" : "Contoh: Pengambilan Kas untuk Operasional"}
                  value={cashForm.description}
                  onChange={(e) => setCashForm({ ...cashForm, description: e.target.value })}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none placeholder:text-slate-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                    Sumber / Klasifikasi Dana
                  </label>
                  <select
                    value={cashForm.category}
                    onChange={(e) => setCashForm({ ...cashForm, category: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  >
                    <option value="Iuran Warga / Swadaya">Iuran Warga / Swadaya</option>
                    <option value="Donasi / Sponsor">Donasi / Sponsor</option>
                    <option value="Dana Kas Karang Taruna">Dana Kas Karang Taruna</option>
                    <option value="Bantuan Kelurahan / RW">Bantuan Kelurahan / RW</option>
                    <option value="Usaha Mandiri">Usaha Mandiri</option>
                    <option value="Pengeluaran Kegiatan">Pengeluaran Kegiatan</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                    Nominal Transaksi (Rp) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1000"
                    placeholder="Contoh: 500000"
                    value={cashForm.amount}
                    onChange={(e) => setCashForm({ ...cashForm, amount: e.target.value })}
                    className="w-full text-xs font-mono font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-medium rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={!canEditFinance}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white shadow-xs active:scale-95"
                >
                  Simpan Transaksi Kas
                </button>
              </div>
            </form>
          )}

          {/* ACTIVITY FORM */}
          {activeType === 'activity' && (
            <form onSubmit={handleActivitySubmit} className="space-y-3.5">
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                  Nama Kegiatan / Program Kerja *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Turnamen Futsal Pemuda RW 05"
                  value={activityForm.title}
                  onChange={(e) => setActivityForm({ ...activityForm, title: e.target.value })}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none placeholder:text-slate-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                    Tanggal Pelaksanaan *
                  </label>
                  <input
                    type="date"
                    required
                    value={activityForm.targetDate}
                    onChange={(e) => setActivityForm({ ...activityForm, targetDate: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                    Kategori Kegiatan *
                  </label>
                  <select
                    value={activityForm.category}
                    onChange={(e) => setActivityForm({ ...activityForm, category: e.target.value as ActivityCategory })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  >
                    <option value="Olahraga & Pemuda">Olahraga & Pemuda</option>
                    <option value="Sosial & Baksos">Sosial & Baksos</option>
                    <option value="Keagamaan">Keagamaan</option>
                    <option value="HUT RI & Nasional">HUT RI & Nasional</option>
                    <option value="Kewirausahaan">Kewirausahaan</option>
                    <option value="Seni & Kebudayaan">Seni & Kebudayaan</option>
                    <option value="Rapat & Musyawarah">Rapat & Musyawarah</option>
                    <option value="Lingkungan Hidup">Lingkungan Hidup</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                    Lokasi Kegiatan
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Lapangan Serbaguna RW 05"
                    value={activityForm.location}
                    onChange={(e) => setActivityForm({ ...activityForm, location: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                    Alokasi Anggaran (Rp)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Contoh: 1500000"
                    value={activityForm.allocatedBudget}
                    onChange={(e) => setActivityForm({ ...activityForm, allocatedBudget: e.target.value })}
                    className="w-full text-xs font-mono font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                    Ketua Pelaksana (PIC) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Bagas Pratama"
                    value={activityForm.picName}
                    onChange={(e) => setActivityForm({ ...activityForm, picName: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                    No. HP / WhatsApp PIC
                  </label>
                  <input
                    type="text"
                    placeholder="0812-xxxx-xxxx"
                    value={activityForm.picPhone}
                    onChange={(e) => setActivityForm({ ...activityForm, picPhone: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-medium rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={!canManageActivities}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white shadow-xs active:scale-95"
                >
                  Buat Agenda Kegiatan
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
