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

  // File Upload Handler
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
    <div className="space-y-5 pb-8 animate-fadeIn text-slate-800">
      {/* Header Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              Laporan Pertanggungjawaban (LPJ) & Bukti Nota
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
              {filteredExpenses.length} Transaksi
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Rekapitulasi pengeluaran dana kegiatan otomatis dengan verifikasi nota dan kop resmi Karang Taruna
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {canEditFinance && (
            <button
              onClick={handleOpenAddModal}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-all shadow-xs active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Input Pengeluaran / Nota</span>
            </button>
          )}
          <button
            onClick={handleExportFilteredPdf}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold text-xs transition-all shadow-xs"
            title="Cetak PDF LPJ dengan KOP Resmi Karang Taruna"
          >
            <FileDown className="w-3.5 h-3.5 text-emerald-700" />
            <span>Cetak PDF LPJ</span>
          </button>
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold text-xs transition-all shadow-xs"
            title="Ekspor ke Excel format .xlsx"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Excel</span>
          </button>
        </div>
      </div>

      {/* Rekapitulasi Summary Bar (Real-time Budget Status) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] uppercase text-slate-500 font-bold tracking-wider">Total Belanja (Tersaring)</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl sm:text-2xl font-bold font-mono text-rose-600">
              {formatRupiah(filteredTotal)}
            </span>
            <span className="text-xs text-slate-500 font-mono">
              {filteredExpenses.length} Nota
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] uppercase text-slate-500 font-bold tracking-wider">
            {currentSelectedActivity ? 'Alokasi Pagu Kegiatan' : 'Total Anggaran Tahunan'}
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl sm:text-2xl font-bold font-mono text-slate-900">
              {formatRupiah(currentSelectedActivity ? currentSelectedActivity.allocatedBudget : totalInitialBudget)}
            </span>
            <span className="text-xs text-emerald-800 font-mono font-bold">
              Pagu
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] uppercase text-slate-500 font-bold tracking-wider">Sisa Plafon Anggaran</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl sm:text-2xl font-bold font-mono text-emerald-700">
              {formatRupiah(
                (currentSelectedActivity ? currentSelectedActivity.allocatedBudget : totalInitialBudget) - filteredTotal
              )}
            </span>
            <span className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full font-mono font-bold">
              Sisa
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          
          {/* Activity Filter */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">Filter Kegiatan</label>
            <select
              value={selectedActivityId}
              onChange={(e) => setSelectedActivityId(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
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
            <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">Filter Kategori</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
            >
              <option value="all">Semua Kategori Belanja</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">Status Verifikasi</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
            >
              <option value="all">Semua Status</option>
              <option value="disetujui">Disetujui</option>
              <option value="menunggu">Menunggu Review</option>
              <option value="ditolak">Ditolak</option>
            </select>
          </div>

          {/* Search Input */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">Pencarian</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Cari uraian, toko, vendor..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl pl-8.5 pr-3 py-2.5 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none placeholder:text-slate-400"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            </div>
          </div>

        </div>
      </div>

      {/* Main Expenditures Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-3.5 font-semibold w-10 text-center">No</th>
                <th className="p-3.5 font-semibold whitespace-nowrap">Tanggal</th>
                <th className="p-3.5 font-semibold">Uraian & Kegiatan</th>
                <th className="p-3.5 font-semibold">Kategori</th>
                <th className="p-3.5 font-semibold">Penerima / Toko</th>
                <th className="p-3.5 font-semibold text-center">Metode</th>
                <th className="p-3.5 font-semibold text-right">Nominal</th>
                <th className="p-3.5 font-semibold text-center">Bukti Nota</th>
                <th className="p-3.5 font-semibold text-center">Status</th>
                <th className="p-3.5 font-semibold text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400">
                    <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-40 text-slate-300" />
                    Tidak ada data pengeluaran yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((item, index) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3.5 text-center font-mono text-slate-400 text-xs">{index + 1}</td>
                    <td className="p-3.5 font-mono text-slate-500 whitespace-nowrap text-xs">
                      {formatDateId(item.date)}
                    </td>
                    <td className="p-3.5">
                      <p className="font-semibold text-slate-900">{item.description}</p>
                      <p className="text-[11px] text-emerald-700 font-medium mt-0.5">
                        {item.activityTitle || 'Operasional Rutin & ATK'}
                      </p>
                    </td>
                    <td className="p-3.5">
                      <span className="inline-flex px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 text-slate-700 border border-slate-200/70">
                        {item.category}
                      </span>
                    </td>
                    <td className="p-3.5 text-slate-600">
                      {item.recipientName || '-'}
                    </td>
                    <td className="p-3.5 text-center whitespace-nowrap text-xs text-slate-500">
                      {item.paymentMethod}
                    </td>
                    <td className="p-3.5 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                      {formatRupiah(item.amount)}
                    </td>
                    <td className="p-3.5 text-center">
                      {item.receiptUrl ? (
                        <button
                          onClick={() => setSelectedReceiptExpense(item)}
                          className="text-emerald-700 hover:text-emerald-900 hover:underline cursor-pointer text-xs font-mono font-semibold inline-flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{item.receiptFileName || 'Lihat Foto'}</span>
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">Nota Fisik</span>
                      )}
                    </td>
                    <td className="p-3.5 text-center">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        item.status === 'disetujui'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : item.status === 'menunggu'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-rose-50 text-rose-800 border-rose-200'
                      }`}>
                        {item.status === 'disetujui' && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                        {item.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-center">
                      <div className="flex items-center justify-center gap-1">
                        {canApproveExpenses && item.status === 'menunggu' && (
                          <button
                            onClick={() => handleApprove(item.id)}
                            className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-50"
                            title="Setujui Pengeluaran"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        )}
                        {canEditFinance && (
                          <>
                            <button
                              onClick={() => handleOpenEditModal(item)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-700 hover:bg-slate-100"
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
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100"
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
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <span>Menampilkan {filteredExpenses.length} transaksi pengeluaran terverifikasi</span>
          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-600">Total Realisasi Tersaring:</span>
            <span className="text-xs font-mono font-bold text-rose-600">
              {formatRupiah(filteredTotal)}
            </span>
          </div>
        </div>
      </div>

      {/* Add / Edit Expense Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[92vh]">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <h3 className="font-bold text-slate-900 text-sm">
                {editingExpense ? 'Edit Pengeluaran & Nota' : 'Input Pengeluaran LPJ Baru'}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-3.5 text-slate-800">
              {/* Linked Activity */}
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                  Kegiatan Terkait
                </label>
                <select
                  value={formData.activityId}
                  onChange={(e) => setFormData({ ...formData, activityId: e.target.value })}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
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
                    Kategori Belanja *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as ExpenseCategory })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                  Uraian Rincian Belanja *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Sewa Tenda 4x8m dan Sound System 3000W"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none placeholder:text-slate-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Nominal */}
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                    Nominal Biaya (Rp) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="Contoh: 1500000"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className="w-full text-xs font-mono font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-rose-600 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  />
                  {formData.amount && (
                    <span className="text-[11px] text-slate-500 mt-1 block font-medium">
                      {formatRupiah(Number(formData.amount))}
                    </span>
                  )}
                </div>

                {/* Recipient / Vendor */}
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                    Penerima / Toko / Vendor
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: CV Berkah Audio & Tenda"
                    value={formData.recipientName}
                    onChange={(e) => setFormData({ ...formData, recipientName: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                  Metode Pembayaran
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {(['Tunai', 'Transfer Bank', 'E-Wallet'] as const).map((m) => (
                    <button
                      type="button"
                      key={m}
                      onClick={() => setFormData({ ...formData, paymentMethod: m })}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all ${
                        formData.paymentMethod === m
                          ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Receipt File Upload */}
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                  Unggah Foto Nota / Kwitansi / Struk
                </label>
                <div className="border border-dashed border-slate-300 rounded-2xl p-4 text-center hover:border-emerald-500 transition-colors bg-slate-50/70 relative">
                  {formData.receiptUrl ? (
                    <div className="space-y-2">
                      <img
                        src={formData.receiptUrl}
                        alt="Preview Nota"
                        className="max-h-32 mx-auto rounded-xl shadow-xs object-contain"
                      />
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-xs text-slate-600 truncate max-w-xs font-medium">{formData.receiptFileName || 'Nota Terunggah'}</span>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, receiptUrl: '', receiptFileName: '' })}
                          className="text-xs text-rose-600 hover:underline font-semibold"
                        >
                          Hapus Foto
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <UploadCloud className="w-7 h-7 mx-auto text-slate-400 mb-1.5" />
                      <p className="text-xs text-slate-700 font-semibold">
                        Klik untuk memilih file nota atau seret ke sini
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">JPG, PNG, atau WebP (Maks 5MB)</p>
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
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                  Catatan / Keterangan Tambahan
                </label>
                <textarea
                  rows={2}
                  placeholder="Contoh: Nota bermaterai Rp 10.000, barang telah diterima panitia"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none resize-none placeholder:text-slate-400"
                />
              </div>

              {/* Modal Actions */}
              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-xs active:scale-95"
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
