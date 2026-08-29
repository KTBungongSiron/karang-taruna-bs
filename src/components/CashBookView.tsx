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
    <div className="space-y-3 pb-8 animate-fadeIn text-slate-200">
      {/* Header */}
      <div className="bg-[#1E293B] p-3.5 rounded-lg border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-sm sm:text-base font-bold text-white tracking-tight">
              Buku Kas Umum (BKU) Terintegrasi
            </h1>
            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              {cashEntries.length} Transaksi Kas
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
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
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Input Kas Masuk / Keluar</span>
            </button>
          )}
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-700 hover:bg-slate-600 text-slate-200 border border-slate-600 font-medium text-xs transition-colors shadow-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Ekspor BKU Excel</span>
          </button>
        </div>
      </div>

      {/* 3 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-[#1E293B] p-3 rounded-lg border border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Total Penerimaan (Kas Masuk)</span>
            <div className="w-6 h-6 rounded bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <ArrowDownRight className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-lg font-bold font-mono text-emerald-400 mt-2">
            {formatRupiah(totalCashIn)}
          </p>
          <p className="text-[10px] text-slate-500 mt-0.5">Iuran, bantuan kelurahan & sumbangan</p>
        </div>

        <div className="bg-[#1E293B] p-3 rounded-lg border border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Total Pengeluaran (Kas Keluar)</span>
            <div className="w-6 h-6 rounded bg-rose-500/20 text-rose-400 flex items-center justify-center">
              <ArrowUpRight className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-lg font-bold font-mono text-rose-400 mt-2">
            {formatRupiah(totalCashOut)}
          </p>
          <p className="text-[10px] text-slate-500 mt-0.5">Belanja kegiatan & operasional</p>
        </div>

        <div className="bg-[#1E293B] p-3 rounded-lg border border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Saldo Kas Riil Saat Ini</span>
            <div className="w-6 h-6 rounded bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <Wallet className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-lg font-bold font-mono text-white mt-2">
            {formatRupiah(currentCashBalance)}
          </p>
          <p className="text-[10px] text-slate-500 mt-0.5">Sisa kas tunai & rekening bank</p>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-[#1E293B] p-2.5 rounded-lg border border-slate-800 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          <button
            onClick={() => setSelectedType('all')}
            className={`px-2.5 py-1 rounded text-xs font-medium transition-all ${
              selectedType === 'all'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-700'
            }`}
          >
            Semua Transaksi
          </button>
          <button
            onClick={() => setSelectedType('masuk')}
            className={`px-2.5 py-1 rounded text-xs font-medium transition-all ${
              selectedType === 'masuk'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-700'
            }`}
          >
            Kas Masuk
          </button>
          <button
            onClick={() => setSelectedType('keluar')}
            className={`px-2.5 py-1 rounded text-xs font-medium transition-all ${
              selectedType === 'keluar'
                ? 'bg-rose-600 text-white'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-700'
            }`}
          >
            Kas Keluar
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <input
            type="text"
            placeholder="Cari transaksi buku kas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs bg-slate-900 border border-slate-700 rounded pl-7 pr-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none placeholder:text-slate-500"
          />
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2 top-2" />
        </div>
      </div>

      {/* Cash Book Table */}
      <div className="bg-[#1E293B] rounded-lg border border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-900/80 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-2.5 font-medium w-10 text-center">No</th>
                <th className="p-2.5 font-medium whitespace-nowrap">Tanggal</th>
                <th className="p-2.5 font-medium">Tipe & Kategori</th>
                <th className="p-2.5 font-medium">Uraian Transaksi</th>
                <th className="p-2.5 font-medium">Pencatat / Sumber</th>
                <th className="p-2.5 font-medium text-right text-emerald-400">Kas Masuk</th>
                <th className="p-2.5 font-medium text-right text-rose-400">Kas Keluar</th>
                <th className="p-2.5 font-medium text-right text-slate-200">Saldo Kas</th>
                {canEditFinance && <th className="p-2.5 font-medium text-center w-12">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {filteredEntries.length === 0 ? (
                <tr>
                  <td colSpan={canEditFinance ? 9 : 8} className="py-8 text-center text-slate-500">
                    Tidak ada catatan kas yang cocok.
                  </td>
                </tr>
              ) : (
                filteredEntries.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-2.5 text-center font-mono text-slate-500 text-[11px]">{idx + 1}</td>
                    <td className="p-2.5 font-mono text-slate-400 whitespace-nowrap text-[11px]">
                      {formatDateId(item.date)}
                    </td>
                    <td className="p-2.5">
                      <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                        item.type === 'masuk'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}>
                        {item.type === 'masuk' ? <ArrowDownRight className="w-2.5 h-2.5" /> : <ArrowUpRight className="w-2.5 h-2.5" />}
                        {item.category}
                      </span>
                    </td>
                    <td className="p-2.5 font-medium text-slate-100">
                      {item.description}
                    </td>
                    <td className="p-2.5 text-slate-400">
                      {item.recordedBy}
                    </td>
                    <td className="p-2.5 text-right font-mono font-medium text-emerald-400 whitespace-nowrap">
                      {item.type === 'masuk' ? formatRupiah(item.amount) : '-'}
                    </td>
                    <td className="p-2.5 text-right font-mono font-medium text-rose-400 whitespace-nowrap">
                      {item.type === 'keluar' ? formatRupiah(item.amount) : '-'}
                    </td>
                    <td className="p-2.5 text-right font-mono font-bold text-white whitespace-nowrap">
                      {formatRupiah(item.currentBalance)}
                    </td>
                    {canEditFinance && (
                      <td className="p-2.5 text-center">
                        <button
                          onClick={() => {
                            if (confirm(`Hapus catatan kas "${item.description}"?`)) {
                              deleteCashEntry(item.id);
                            }
                          }}
                          className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800"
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

        <div className="p-2.5 bg-slate-900/60 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>Total transaksi kas: {filteredEntries.length}</span>
          <span className="font-mono font-bold text-white">Saldo Akhir: {formatRupiah(currentCashBalance)}</span>
        </div>
      </div>

      {/* Add Cash Entry Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fadeIn">
          <div className="bg-[#1E293B] rounded-lg max-w-md w-full overflow-hidden shadow-2xl border border-slate-800">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
              <h3 className="font-bold text-slate-100 text-xs sm:text-sm">
                Input Transaksi Buku Kas
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded text-slate-400 hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-4 space-y-3">
              {/* Type toggle */}
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                  Jenis Transaksi Kas *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'masuk', category: incomeCategories[0] })}
                    className={`py-1.5 px-2 rounded text-xs font-medium border flex items-center justify-center gap-1 transition-all ${
                      formData.type === 'masuk'
                        ? 'bg-emerald-600 border-emerald-500 text-white'
                        : 'bg-slate-900 border-slate-700 text-slate-300'
                    }`}
                  >
                    <ArrowDownRight className="w-3.5 h-3.5" /> Kas Masuk (Penerimaan)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'keluar', category: expenseCategories[0] })}
                    className={`py-1.5 px-2 rounded text-xs font-medium border flex items-center justify-center gap-1 transition-all ${
                      formData.type === 'keluar'
                        ? 'bg-rose-600 border-rose-500 text-white'
                        : 'bg-slate-900 border-slate-700 text-slate-300'
                    }`}
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" /> Kas Keluar (Pengeluaran)
                  </button>
                </div>
              </div>

              {/* Date */}
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                  Tanggal Transaksi *
                </label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                  Kategori / Sumber Dana *
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
                >
                  {(formData.type === 'masuk' ? incomeCategories : expenseCategories).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                  Uraian Keterangan Transaksi *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Iuran warga RW 05 RT 01 s/d RT 08"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none placeholder:text-slate-500"
                />
              </div>

              {/* Nominal */}
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                  Nominal Uang (Rp) *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  placeholder="Contoh: 5000000"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  className="w-full text-xs font-mono font-bold bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 focus:ring-1 focus:ring-indigo-500 outline-none"
                />
                {formData.amount && (
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    {formatRupiah(Number(formData.amount))}
                  </span>
                )}
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 text-xs font-medium rounded bg-slate-700 hover:bg-slate-600 text-slate-300"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-medium rounded bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs"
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
