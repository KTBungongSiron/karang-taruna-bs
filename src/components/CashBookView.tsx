import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { CashEntry, CashType } from '../types';
import { formatRupiah, formatDateId } from '../utils/exportPdf';
import { exportAllToExcel } from '../utils/exportExcel';
import { 
  BookOpen, 
  Plus, 
  Search, 
  ArrowDownRight, 
  ArrowUpRight, 
  Wallet, 
  FileSpreadsheet, 
  Trash2, 
  Calendar, 
  X,
  CreditCard,
  DollarSign
} from 'lucide-react';

export const CashBookView: React.FC = () => {
  const { 
    profile, 
    budget, 
    expenses, 
    cashEntries, 
    activities, 
    members, 
    addCashEntry, 
    deleteCashEntry, 
    totalCashIn, 
    totalCashOut, 
    currentCashBalance 
  } = useData();

  const { canEditFinance } = useAuth();

  // Filters
  const [selectedType, setSelectedType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    type: 'masuk' as CashType,
    category: 'Iuran Warga & Donatur',
    description: '',
    amount: '',
    recordedBy: `${profile.bendaharaName} (Bendahara)`,
  });

  const incomeCategories = [
    'Iuran Rutin Warga',
    'Dana Hibah / Kelurahan',
    'Sponsorship & Donatur',
    'Uang Pendaftaran Lomba',
    'Hasil Usaha & Bazar Pemuda',
    'Saldo Awal Tahun',
    'Lain-lain',
  ];

  const expenseCategories = [
    'Pengeluaran Kegiatan',
    'Operasional & ATK',
    'Konsumsi Rapat',
    'Pemeliharaan Inventaris',
    'Lain-lain',
  ];

  // Calculate Running Balance across sorted chronological list
  const sortedCashEntries = [...cashEntries].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  let runningBalance = 0;
  const entriesWithBalance = sortedCashEntries.map((entry) => {
    if (entry.type === 'masuk') {
      runningBalance += Number(entry.amount) || 0;
    } else {
      runningBalance -= Number(entry.amount) || 0;
    }
    return { ...entry, currentBalance: runningBalance };
  });

  // Apply filters
  const filteredEntries = entriesWithBalance.filter((item) => {
    if (selectedType !== 'all' && item.type !== selectedType) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchDesc = item.description.toLowerCase().includes(q);
      const matchCat = item.category.toLowerCase().includes(q);
      const matchRec = item.recordedBy.toLowerCase().includes(q);
      if (!matchDesc && !matchCat && !matchRec) return false;
    }
    return true;
  });

  // Submit new cash entry
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.description || !formData.amount) return;

    const numAmount = parseFloat(formData.amount.replace(/[^0-9]/g, '')) || 0;
    await addCashEntry({
      date: formData.date,
      type: formData.type,
      category: formData.category,
      description: formData.description,
      amount: numAmount,
      recordedBy: formData.recordedBy || 'Bendahara',
    });

    setIsModalOpen(false);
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
    <div className="space-y-5 pb-8 animate-fadeIn text-slate-800">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              Buku Kas Umum (BKU) Terintegrasi
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
              {cashEntries.length} Transaksi Kas
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Pencatatan kas masuk dan kas keluar organisasi secara transparan dan akuntabel
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canEditFinance && (
            <button
              onClick={() => {
                setFormData({
                  date: new Date().toISOString().split('T')[0],
                  type: 'masuk',
                  category: 'Iuran Warga & Donatur',
                  description: '',
                  amount: '',
                  recordedBy: `${profile.bendaharaName} (Bendahara)`,
                });
                setIsModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-all shadow-xs active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Input Kas Masuk / Keluar</span>
            </button>
          )}
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold text-xs transition-all shadow-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Ekspor BKU Excel</span>
          </button>
        </div>
      </div>

      {/* 3 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Total Penerimaan (Kas Masuk)</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <ArrowDownRight className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-bold font-mono text-emerald-700 mt-3">
            {formatRupiah(totalCashIn)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Iuran, bantuan kelurahan & sumbangan</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Total Pengeluaran (Kas Keluar)</span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-bold font-mono text-rose-600 mt-3">
            {formatRupiah(totalCashOut)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Belanja kegiatan & operasional</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Saldo Kas Riil Saat Ini</span>
            <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-bold font-mono text-slate-900 mt-3">
            {formatRupiah(currentCashBalance)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Sisa kas tunai & rekening bank</p>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          <button
            onClick={() => setSelectedType('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              selectedType === 'all'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200'
            }`}
          >
            Semua Transaksi
          </button>
          <button
            onClick={() => setSelectedType('masuk')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              selectedType === 'masuk'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200'
            }`}
          >
            Kas Masuk
          </button>
          <button
            onClick={() => setSelectedType('keluar')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              selectedType === 'keluar'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200'
            }`}
          >
            Kas Keluar
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <input
            type="text"
            placeholder="Cari transaksi buku kas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl pl-8.5 pr-3 py-2.5 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none placeholder:text-slate-400"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
        </div>
      </div>

      {/* Cash Book Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-3.5 font-semibold w-10 text-center">No</th>
                <th className="p-3.5 font-semibold whitespace-nowrap">Tanggal</th>
                <th className="p-3.5 font-semibold">Tipe & Kategori</th>
                <th className="p-3.5 font-semibold">Uraian Transaksi</th>
                <th className="p-3.5 font-semibold">Pencatat / Sumber</th>
                <th className="p-3.5 font-semibold text-right text-emerald-700">Kas Masuk</th>
                <th className="p-3.5 font-semibold text-right text-rose-700">Kas Keluar</th>
                <th className="p-3.5 font-semibold text-right text-slate-800">Saldo Kas</th>
                {canEditFinance && <th className="p-3.5 font-semibold text-center w-12">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredEntries.length === 0 ? (
                <tr>
                  <td colSpan={canEditFinance ? 9 : 8} className="py-12 text-center text-slate-400">
                    Tidak ada catatan kas yang cocok.
                  </td>
                </tr>
              ) : (
                filteredEntries.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3.5 text-center font-mono text-slate-400 text-xs">{idx + 1}</td>
                    <td className="p-3.5 font-mono text-slate-500 whitespace-nowrap text-xs">
                      {formatDateId(item.date)}
                    </td>
                    <td className="p-3.5">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        item.type === 'masuk'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-rose-50 text-rose-800 border-rose-200'
                      }`}>
                        {item.type === 'masuk' ? <ArrowDownRight className="w-3 h-3 text-emerald-600" /> : <ArrowUpRight className="w-3 h-3 text-rose-600" />}
                        {item.category}
                      </span>
                    </td>
                    <td className="p-3.5 font-medium text-slate-900">
                      {item.description}
                    </td>
                    <td className="p-3.5 text-slate-600">
                      {item.recordedBy}
                    </td>
                    <td className="p-3.5 text-right font-mono font-bold text-emerald-700 whitespace-nowrap">
                      {item.type === 'masuk' ? formatRupiah(item.amount) : '-'}
                    </td>
                    <td className="p-3.5 text-right font-mono font-bold text-rose-600 whitespace-nowrap">
                      {item.type === 'keluar' ? formatRupiah(item.amount) : '-'}
                    </td>
                    <td className="p-3.5 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                      {formatRupiah(item.currentBalance)}
                    </td>
                    {canEditFinance && (
                      <td className="p-3.5 text-center">
                        <button
                          onClick={() => {
                            if (confirm(`Hapus catatan kas "${item.description}"?`)) {
                              deleteCashEntry(item.id);
                            }
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100 transition-colors"
                          title="Hapus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Total transaksi kas: {filteredEntries.length}</span>
          <span className="font-mono font-bold text-slate-900">Saldo Akhir: {formatRupiah(currentCashBalance)}</span>
        </div>
      </div>

      {/* Add Cash Entry Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <h3 className="font-bold text-slate-900 text-sm">
                Input Transaksi Buku Kas
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-slate-800">
              {/* Type toggle */}
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                  Jenis Transaksi Kas *
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'masuk', category: incomeCategories[0] })}
                    className={`py-2 px-2.5 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all ${
                      formData.type === 'masuk'
                        ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <ArrowDownRight className="w-3.5 h-3.5" /> Kas Masuk
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'keluar', category: expenseCategories[0] })}
                    className={`py-2 px-2.5 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all ${
                      formData.type === 'keluar'
                        ? 'bg-rose-600 border-rose-600 text-white shadow-xs'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" /> Kas Keluar
                  </button>
                </div>
              </div>

              {/* Date */}
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                  Tanggal Transaksi *
                </label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                  Kategori / Sumber Dana *
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                >
                  {(formData.type === 'masuk' ? incomeCategories : expenseCategories).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                  Uraian Keterangan Transaksi *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Iuran warga RW 05 RT 01 s/d RT 08"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none placeholder:text-slate-400"
                />
              </div>

              {/* Nominal */}
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                  Nominal Uang (Rp) *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  placeholder="Contoh: 5000000"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  className="w-full text-xs font-mono font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                />
                {formData.amount && (
                  <span className="text-[11px] text-slate-500 mt-1 block font-medium">
                    {formatRupiah(Number(formData.amount))}
                  </span>
                )}
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs active:scale-95"
                >
                  Simpan ke Buku Kas
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
