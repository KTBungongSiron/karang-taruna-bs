import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { ExpenseItem, ExpenseCategory } from '../types';
import { formatRupiah, formatDateId, exportLpjToPdf } from '../utils/exportPdf';
import { exportAllToExcel } from '../utils/exportExcel';
import { ReceiptViewerModal } from './ReceiptViewerModal';
import { 
  Receipt, 
  Plus, 
  Search, 
  Filter, 
  FileDown, 
  FileSpreadsheet, 
  Eye, 
  Edit3, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  UploadCloud, 
  Image as ImageIcon, 
  Calendar, 
  Tag, 
  Building2, 
  DollarSign, 
  CreditCard, 
  X,
  FileText,
  AlertCircle
} from 'lucide-react';

export const ExpensesLPJView: React.FC = () => {
  const { 
    profile, 
    budget, 
    expenses, 
    activities, 
    members, 
    cashEntries,
    addExpense, 
    updateExpense, 
    deleteExpense,
    totalInitialBudget,
    totalRealizedExpense 
  } = useData();

  const { currentRole, canEditFinance, canApproveExpenses } = useAuth();

  // Filters
  const [selectedActivityId, setSelectedActivityId] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseItem | null>(null);
  const [selectedReceiptExpense, setSelectedReceiptExpense] = useState<ExpenseItem | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    activityId: '',
    activityTitle: '',
    date: new Date().toISOString().split('T')[0],
    category: 'Perlengkapan & Logistik' as ExpenseCategory,
    description: '',
    recipientName: '',
    amount: '',
    paymentMethod: 'Tunai' as 'Tunai' | 'Transfer Bank' | 'E-Wallet',
    receiptUrl: '',
    receiptFileName: '',
    notes: '',
  });

  const categories: ExpenseCategory[] = [
    'Konsumsi',
    'Perlengkapan & Logistik',
    'Transportasi & Sewa',
    'Publikasi & Dokumentasi',
    'Hadiah & Doorprize',
    'Honor & Juri',
    'Kesekretariatan & ATK',
    'Lain-lain',
  ];

  // Filtering logic
  const filteredExpenses = expenses.filter((item) => {
    if (selectedActivityId !== 'all') {
      if (selectedActivityId === 'operational' && item.activityId) return false;
      if (selectedActivityId !== 'operational' && item.activityId !== selectedActivityId) return false;
    }
    if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchDesc = item.description.toLowerCase().includes(q);
      const matchRec = item.recipientName?.toLowerCase().includes(q);
      const matchAct = item.activityTitle?.toLowerCase().includes(q);
      if (!matchDesc && !matchRec && !matchAct) return false;
    }
    return true;
  });

  const filteredTotal = filteredExpenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  // Selected Activity Info
  const currentSelectedActivity = activities.find((a) => a.id === selectedActivityId);

  // Open Add Modal
  const handleOpenAddModal = () => {
    setEditingExpense(null);
    setFormData({
      activityId: selectedActivityId !== 'all' && selectedActivityId !== 'operational' ? selectedActivityId : '',
      activityTitle: currentSelectedActivity ? currentSelectedActivity.title : '',
      date: new Date().toISOString().split('T')[0],
      category: 'Perlengkapan & Logistik',
      description: '',
      recipientName: '',
      amount: '',
      paymentMethod: 'Tunai',
      receiptUrl: '',
      receiptFileName: '',
      notes: '',
    });
    setIsAddModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (item: ExpenseItem) => {
    setEditingExpense(item);
    setFormData({
      activityId: item.activityId || '',
      activityTitle: item.activityTitle || '',
      date: item.date,
      category: item.category,
      description: item.description,
      recipientName: item.recipientName || '',
      amount: item.amount.toString(),
      paymentMethod: item.paymentMethod,
      receiptUrl: item.receiptUrl || '',
      receiptFileName: item.receiptFileName || '',
      notes: item.notes || '',
    });
    setIsAddModalOpen(true);
  };

  // File Upload Handler (with base64 conversion & compression)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setFormData((prev) => ({
        ...prev,
        receiptUrl: dataUrl,
        receiptFileName: file.name,
      }));
    };
    reader.readAsDataURL(file);
  };

  // Submit Form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.description || !formData.amount) return;

    const numAmount = parseFloat(formData.amount.replace(/[^0-9]/g, '')) || 0;
    const selectedAct = activities.find((a) => a.id === formData.activityId);

    if (editingExpense) {
      await updateExpense(editingExpense.id, {
        activityId: formData.activityId || undefined,
        activityTitle: selectedAct ? selectedAct.title : (formData.activityId ? formData.activityTitle : undefined),
        date: formData.date,
        category: formData.category,
        description: formData.description,
        recipientName: formData.recipientName,
        amount: numAmount,
        paymentMethod: formData.paymentMethod,
        receiptUrl: formData.receiptUrl,
        receiptFileName: formData.receiptFileName,
        notes: formData.notes,
      });
    } else {
      await addExpense({
        activityId: formData.activityId || undefined,
        activityTitle: selectedAct ? selectedAct.title : undefined,
        date: formData.date,
        category: formData.category,
        description: formData.description,
        recipientName: formData.recipientName,
        amount: numAmount,
        paymentMethod: formData.paymentMethod,
        receiptUrl: formData.receiptUrl,
        receiptFileName: formData.receiptFileName,
        status: canApproveExpenses ? 'disetujui' : 'menunggu',
        approvedBy: canApproveExpenses ? `${profile.ketuaName} (Ketua)` : undefined,
        notes: formData.notes,
      });
    }

    setIsAddModalOpen(false);
  };

  // Quick Approval by Ketua
  const handleApprove = async (id: string) => {
    await updateExpense(id, {
      status: 'disetujui',
      approvedBy: `${profile.ketuaName} (Ketua)`,
    });
  };

  // Export Filtered to PDF
  const handleExportFilteredPdf = () => {
    exportLpjToPdf({
      profile,
      budget,
      expenses: filteredExpenses,
      activity: currentSelectedActivity,
      reportTitle: currentSelectedActivity
        ? `LAPORAN PERTANGGUNGJAWABAN (LPJ) KEUANGAN`
        : `REKAPITULASI PENGELUARAN DIVERIFIKASI TA ${budget.fiscalYear}`,
      periodText: currentSelectedActivity
        ? `Kegiatan: ${currentSelectedActivity.title} (${formatDateId(currentSelectedActivity.targetDate)})`
        : `Filter Kategori: ${selectedCategory !== 'all' ? selectedCategory : 'Semua Pos Anggaran'}`,
    });
  };

  const handleExportExcel = () => {
    exportAllToExcel({
      profile,
      budget,
      expenses: filteredExpenses,
      cashEntries,
      activities,
      members,
    });
  };

  return (
    <div className="space-y-3 pb-8 animate-fadeIn text-slate-200">
      {/* Header Bar */}
      <div className="bg-[#1E293B] p-3.5 rounded-lg border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-sm sm:text-base font-bold text-white tracking-tight">
              Laporan Pertanggungjawaban (LPJ) & Bukti Nota
            </h1>
            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              {filteredExpenses.length} Transaksi
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Rekapitulasi pengeluaran dana kegiatan otomatis dengan verifikasi nota dan kop resmi Karang Taruna
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {canEditFinance && (
            <button
              onClick={handleOpenAddModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Input Pengeluaran / Nota</span>
            </button>
          )}
          <button
            onClick={handleExportFilteredPdf}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-700 hover:bg-slate-600 text-slate-200 border border-slate-600 font-medium text-xs transition-colors shadow-xs"
            title="Cetak PDF LPJ dengan KOP Resmi Karang Taruna"
          >
            <FileDown className="w-3.5 h-3.5 text-indigo-400" />
            <span>Cetak PDF LPJ</span>
          </button>
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-700 hover:bg-slate-600 text-slate-200 border border-slate-600 font-medium text-xs transition-colors shadow-xs"
            title="Ekspor ke Excel format .xlsx"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Excel</span>
          </button>
        </div>
      </div>

      {/* Rekapitulasi Summary Bar (Real-time Budget Status) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-[#1E293B] p-3 rounded-lg border border-slate-800 flex flex-col justify-between">
          <span className="text-[10px] uppercase text-slate-400 font-bold tracking-widest">Total Pengeluaran (Tersaring)</span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-lg font-bold font-mono text-rose-400">
              {formatRupiah(filteredTotal)}
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              {filteredExpenses.length} Nota
            </span>
          </div>
        </div>

        <div className="bg-[#1E293B] p-3 rounded-lg border border-slate-800 flex flex-col justify-between">
          <span className="text-[10px] uppercase text-slate-400 font-bold tracking-widest">
            {currentSelectedActivity ? 'Alokasi Anggaran Kegiatan' : 'Total Anggaran Tahunan'}
          </span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-lg font-bold font-mono text-white">
              {formatRupiah(currentSelectedActivity ? currentSelectedActivity.allocatedBudget : totalInitialBudget)}
            </span>
            <span className="text-[10px] text-indigo-400 font-mono">
              Pagu
            </span>
          </div>
        </div>

        <div className="bg-[#1E293B] p-3 rounded-lg border border-slate-800 flex flex-col justify-between">
          <span className="text-[10px] uppercase text-slate-400 font-bold tracking-widest">Sisa Plafon Anggaran</span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-lg font-bold font-mono text-emerald-400">
              {formatRupiah(
                (currentSelectedActivity ? currentSelectedActivity.allocatedBudget : totalInitialBudget) - filteredTotal
              )}
            </span>
            <span className="text-[10px] text-emerald-400 bg-emerald-400/10 px-1.5 py-0.5 rounded font-mono">
              Sisa
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#1E293B] p-3 rounded-lg border border-slate-800 shadow-xs space-y-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          
          {/* Activity Filter */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Filter Kegiatan</label>
            <select
              value={selectedActivityId}
              onChange={(e) => setSelectedActivityId(e.target.value)}
              className="w-full text-xs font-medium bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
            >
              <option value="all">Semua Kegiatan & Operasional</option>
              <option value="operational">Operasional Rutin & ATK</option>
              {activities.map((act) => (
                <option key={act.id} value={act.id}>
                  {act.title}
                </option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Filter Kategori</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full text-xs font-medium bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
            >
              <option value="all">Semua Kategori Belanja</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Status Verifikasi</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full text-xs font-medium bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
            >
              <option value="all">Semua Status</option>
              <option value="disetujui">Disetujui</option>
              <option value="menunggu">Menunggu Review</option>
              <option value="ditolak">Ditolak</option>
            </select>
          </div>

          {/* Search Input */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Pencarian</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Cari uraian, toko, vendor..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs bg-slate-900 border border-slate-700 rounded pl-7 pr-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none placeholder:text-slate-500"
              />
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2 top-2" />
            </div>
          </div>

        </div>
      </div>

      {/* Main Expenditures Table */}
      <div className="bg-[#1E293B] rounded-lg border border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-900/80 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-2.5 font-medium w-10 text-center">No</th>
                <th className="p-2.5 font-medium whitespace-nowrap">Tanggal</th>
                <th className="p-2.5 font-medium">Uraian & Kegiatan</th>
                <th className="p-2.5 font-medium">Kategori</th>
                <th className="p-2.5 font-medium">Penerima / Toko</th>
                <th className="p-2.5 font-medium text-center">Metode</th>
                <th className="p-2.5 font-medium text-right">Nominal</th>
                <th className="p-2.5 font-medium text-center">Bukti Nota</th>
                <th className="p-2.5 font-medium text-center">Status</th>
                <th className="p-2.5 font-medium text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-slate-500">
                    <AlertCircle className="w-6 h-6 mx-auto mb-1.5 opacity-40" />
                    Tidak ada data pengeluaran yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((item, index) => (
                  <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-2.5 text-center font-mono text-slate-500 text-[11px]">{index + 1}</td>
                    <td className="p-2.5 font-mono text-slate-400 whitespace-nowrap text-[11px]">
                      {formatDateId(item.date)}
                    </td>
                    <td className="p-2.5">
                      <p className="font-medium text-slate-100">{item.description}</p>
                      <p className="text-[10px] text-indigo-400">
                        {item.activityTitle || 'Operasional Rutin & ATK'}
                      </p>
                    </td>
                    <td className="p-2.5">
                      <span className="inline-flex px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-800 text-slate-300 border border-slate-700">
                        {item.category}
                      </span>
                    </td>
                    <td className="p-2.5 text-slate-400">
                      {item.recipientName || '-'}
                    </td>
                    <td className="p-2.5 text-center whitespace-nowrap text-[11px] text-slate-400">
                      {item.paymentMethod}
                    </td>
                    <td className="p-2.5 text-right font-mono font-bold text-slate-100 whitespace-nowrap">
                      {formatRupiah(item.amount)}
                    </td>
                    <td className="p-2.5 text-center">
                      {item.receiptUrl ? (
                        <button
                          onClick={() => setSelectedReceiptExpense(item)}
                          className="text-indigo-400 hover:underline cursor-pointer text-[11px] font-mono inline-flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" />
                          <span>{item.receiptFileName || 'nota.jpg'}</span>
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-500 italic">Nota Fisik</span>
                      )}
                    </td>
                    <td className="p-2.5 text-center">
                      <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                        item.status === 'disetujui'
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : item.status === 'menunggu'
                            ? 'bg-amber-500/10 text-amber-400'
                            : 'bg-rose-500/10 text-rose-400'
                      }`}>
                        {item.status === 'disetujui' && <CheckCircle2 className="w-2.5 h-2.5" />}
                        {item.status}
                      </span>
                    </td>
                    <td className="p-2.5 text-center">
                      <div className="flex items-center justify-center gap-1">
                        {canApproveExpenses && item.status === 'menunggu' && (
                          <button
                            onClick={() => handleApprove(item.id)}
                            className="p-1 rounded text-emerald-400 hover:bg-emerald-500/10"
                            title="Setujui Pengeluaran"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {canEditFinance && (
                          <>
                            <button
                              onClick={() => handleOpenEditModal(item)}
                              className="p-1 rounded text-slate-400 hover:text-indigo-400 hover:bg-slate-800"
                              title="Edit Pengeluaran"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Hapus pengeluaran "${item.description}"?`)) {
                                  deleteExpense(item.id);
                                }
                              }}
                              className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800"
                              title="Hapus"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer Summary */}
        <div className="p-2.5 bg-slate-900/60 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-2">
          <span>Menampilkan {filteredExpenses.length} transaksi pengeluaran terverifikasi</span>
          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-400">Total Realisasi Tersaring:</span>
            <span className="text-xs font-mono font-bold text-rose-400">
              {formatRupiah(filteredTotal)}
            </span>
          </div>
        </div>
      </div>

      {/* Add / Edit Expense Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fadeIn">
          <div className="bg-[#1E293B] rounded-lg max-w-xl w-full overflow-hidden shadow-2xl border border-slate-800 flex flex-col max-h-[92vh]">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
              <h3 className="font-bold text-slate-100 text-xs sm:text-sm">
                {editingExpense ? 'Edit Pengeluaran & Nota' : 'Input Pengeluaran LPJ Baru'}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded text-slate-400 hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-4 overflow-y-auto space-y-3">
              {/* Linked Activity */}
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                  Kegiatan Terkait
                </label>
                <select
                  value={formData.activityId}
                  onChange={(e) => setFormData({ ...formData, activityId: e.target.value })}
                  className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
                >
                  <option value="">Operasional Rutin / Kesekretariatan</option>
                  {activities.map((act) => (
                    <option key={act.id} value={act.id}>{act.title}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                    Kategori Belanja *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as ExpenseCategory })}
                    className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                  Uraian Rincian Belanja *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Sewa Tenda 4x8m dan Sound System 3000W"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none placeholder:text-slate-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Nominal */}
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                    Nominal Biaya (Rp) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="Contoh: 1500000"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className="w-full text-xs font-mono font-bold bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-rose-400 focus:ring-1 focus:ring-indigo-500 outline-none"
                  />
                  {formData.amount && (
                    <span className="text-[10px] text-slate-400 mt-0.5 block">
                      {formatRupiah(Number(formData.amount))}
                    </span>
                  )}
                </div>

                {/* Recipient / Vendor */}
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                    Penerima / Toko / Vendor
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: CV Berkah Audio & Tenda"
                    value={formData.recipientName}
                    onChange={(e) => setFormData({ ...formData, recipientName: e.target.value })}
                    className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none placeholder:text-slate-500"
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                  Metode Pembayaran
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Tunai', 'Transfer Bank', 'E-Wallet'] as const).map((m) => (
                    <button
                      type="button"
                      key={m}
                      onClick={() => setFormData({ ...formData, paymentMethod: m })}
                      className={`py-1.5 px-2.5 rounded text-xs font-medium border transition-all ${
                        formData.paymentMethod === m
                          ? 'bg-indigo-600 border-indigo-500 text-white'
                          : 'bg-slate-900 border-slate-700 text-slate-300'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Receipt File Upload */}
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                  Unggah Foto Nota / Kwitansi / Struk
                </label>
                <div className="border border-dashed border-slate-700 rounded-lg p-3 text-center hover:border-indigo-500 transition-colors bg-slate-900/50 relative">
                  {formData.receiptUrl ? (
                    <div className="space-y-1.5">
                      <img
                        src={formData.receiptUrl}
                        alt="Preview Nota"
                        className="max-h-28 mx-auto rounded shadow-xs object-contain"
                      />
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-[10px] text-slate-400 truncate max-w-xs">{formData.receiptFileName || 'Nota Terunggah'}</span>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, receiptUrl: '', receiptFileName: '' })}
                          className="text-[10px] text-rose-400 hover:underline font-semibold"
                        >
                          Hapus Foto
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <UploadCloud className="w-6 h-6 mx-auto text-slate-400 mb-1" />
                      <p className="text-xs text-slate-300 font-medium">
                        Klik untuk memilih file nota atau seret ke sini
                      </p>
                      <p className="text-[10px] text-slate-500 mt-0.5">JPG, PNG, atau WebP (Maks 5MB)</p>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                  Catatan / Keterangan Tambahan
                </label>
                <textarea
                  rows={2}
                  placeholder="Contoh: Nota bermaterai Rp 10.000, barang telah diterima panitia"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none resize-none placeholder:text-slate-500"
                />
              </div>

              {/* Modal Actions */}
              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3 py-1.5 text-xs font-medium rounded bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-medium rounded bg-indigo-600 hover:bg-indigo-500 text-white transition-colors shadow-xs"
                >
                  {editingExpense ? 'Simpan Perubahan' : 'Simpan Pengeluaran'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Receipt Viewer */}
      <ReceiptViewerModal
        expense={selectedReceiptExpense}
        onClose={() => setSelectedReceiptExpense(null)}
      />
    </div>
  );
};
