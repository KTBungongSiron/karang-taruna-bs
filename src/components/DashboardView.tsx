import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { formatRupiah, formatDateId, exportLpjToPdf } from '../utils/exportPdf';
import { exportAllToExcel } from '../utils/exportExcel';
import { ReceiptViewerModal } from './ReceiptViewerModal';
import { ExpenseItem } from '../types';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Receipt, 
  PiggyBank, 
  AlertTriangle, 
  CheckCircle2, 
  FileDown, 
  FileSpreadsheet, 
  Calendar, 
  ArrowUpRight, 
  ArrowDownRight, 
  Eye, 
  PlusCircle, 
  Sparkles, 
  Clock,
  ShieldCheck,
  ChevronRight,
  PieChart,
  Users,
  Activity
} from 'lucide-react';

interface DashboardViewProps {
  setActiveTab: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ setActiveTab }) => {
  const { 
    profile, 
    budget, 
    expenses, 
    cashEntries, 
    activities, 
    members, 
    totalInitialBudget, 
    totalRealizedExpense, 
    totalCashIn, 
    totalCashOut, 
    currentCashBalance, 
    remainingBudget, 
    realizationPercentage, 
    budgetStatus,
    expenseByCategory 
  } = useData();

  const { currentRole, canEditFinance } = useAuth();
  const [selectedReceiptExpense, setSelectedReceiptExpense] = useState<ExpenseItem | null>(null);

  // Sorting recent expenditures
  const recentExpenses = [...expenses].slice(0, 6);
  const activeActivities = activities.filter(a => a.status === 'berjalan' || a.status === 'rencana').slice(0, 4);

  // Maximum category value for relative bar width
  const categoryValues = Object.values(expenseByCategory) as number[];
  const maxCategoryAmount = Math.max(...categoryValues, 1);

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
    <div className="space-y-5 pb-8 animate-fadeIn text-slate-800">
      {/* Top Organization Card & Quick Export Actions */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/90 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              {profile.name}
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
              TA {budget.fiscalYear}
            </span>
          </div>
          <p className="text-xs text-slate-500 max-w-3xl leading-relaxed">
            {profile.subName} • {profile.secretariatAddress}
          </p>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-0.5">
            <span>Ketua: <strong className="text-slate-800 font-semibold">{profile.ketuaName}</strong></span>
            <span>•</span>
            <span>Bendahara: <strong className="text-slate-800 font-semibold">{profile.bendaharaName}</strong></span>
            <span>•</span>
            <span>Sekretaris: <strong className="text-slate-800 font-semibold">{profile.sekretarisName}</strong></span>
          </div>
        </div>

        {/* Action Export Buttons */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={handleExportPdf}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-all shadow-xs active:scale-95"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Cetak PDF LPJ</span>
          </button>
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold text-xs transition-all shadow-xs active:scale-95"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Ekspor Excel</span>
          </button>
        </div>
      </div>

      {/* 4 Primary Financial KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Anggaran Awal */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase text-slate-500 font-bold tracking-wider">Total Anggaran {budget.fiscalYear}</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <PiggyBank className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <span className="text-xl sm:text-2xl font-bold font-mono text-slate-900 tracking-tight">
              {formatRupiah(totalInitialBudget)}
            </span>
            <span className="text-[10px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full font-bold border border-emerald-100 font-mono">
              Pagu TA
            </span>
          </div>
        </div>

        {/* Card 2: Realisasi Pengeluaran */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase text-slate-500 font-bold tracking-wider">Realisasi Belanja LPJ</span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <span className="text-xl sm:text-2xl font-bold font-mono text-rose-600 tracking-tight">
              {formatRupiah(totalRealizedExpense)}
            </span>
            <div className="flex flex-col items-end gap-1">
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                budgetStatus === 'overbudget' 
                  ? 'bg-rose-100 text-rose-800 border border-rose-200' 
                  : budgetStatus === 'critical'
                    ? 'bg-amber-100 text-amber-900 border border-amber-200'
                    : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              }`}>
                {realizationPercentage}%
              </span>
              <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${budgetStatus === 'overbudget' ? 'bg-rose-500' : 'bg-emerald-600'}`} 
                  style={{ width: `${Math.min(realizationPercentage, 100)}%` }} 
                />
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Sisa Plafon Anggaran */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase text-slate-500 font-bold tracking-wider">Sisa Plafon Anggaran</span>
            <div className={`w-8 h-8 rounded-xl ${remainingBudget >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600'} flex items-center justify-center`}>
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <span className={`text-xl sm:text-2xl font-bold font-mono tracking-tight ${remainingBudget >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
              {formatRupiah(remainingBudget)}
            </span>
            <span className="text-[10px] text-slate-500 font-semibold font-mono">
              {remainingBudget >= 0 ? `${(100 - realizationPercentage).toFixed(1)}% Sisa` : 'Defisit'}
            </span>
          </div>
        </div>

        {/* Card 4: Saldo Kas Riil (BKU) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase text-slate-500 font-bold tracking-wider">Saldo Kas Riil (BKU)</span>
            <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <span className="text-xl sm:text-2xl font-bold font-mono text-teal-700 tracking-tight">
              {formatRupiah(currentCashBalance)}
            </span>
            <span className="text-[10px] text-teal-800 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-full font-bold font-mono">
              Kas Aktif
            </span>
          </div>
        </div>

      </div>

      {/* Main Bento Layout: Table on Left (8 Cols) + Right Summary Panels (4 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left Column (8 cols): Recent LPJ Expenses Table */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/90 shadow-xs flex flex-col overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4 text-emerald-700" />
              <h3 className="text-xs sm:text-sm font-bold text-slate-900">Daftar Pengeluaran & Nota Terbaru</h3>
            </div>
            <div className="flex items-center gap-2">
              {canEditFinance && (
                <button
                  onClick={() => setActiveTab('lpj')}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-xs text-white rounded-xl transition-all font-semibold flex items-center gap-1 shadow-xs active:scale-95"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Input Nota</span>
                </button>
              )}
              <button
                onClick={handleExportPdf}
                className="px-3 py-1.5 bg-white text-xs text-slate-700 rounded-xl border border-slate-200 hover:bg-slate-50 transition-all font-medium shadow-xs"
              >
                Cetak LPJ
              </button>
            </div>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50/80 text-slate-600 sticky top-0 border-b border-slate-200">
                <tr>
                  <th className="p-3.5 font-semibold">Tanggal</th>
                  <th className="p-3.5 font-semibold">Kegiatan / Deskripsi</th>
                  <th className="p-3.5 font-semibold">Kategori</th>
                  <th className="p-3.5 font-semibold text-right">Jumlah</th>
                  <th className="p-3.5 font-semibold text-center">Nota Fisik</th>
                  <th className="p-3.5 font-semibold text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {recentExpenses.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-xs text-slate-400">
                      Belum ada transaksi pengeluaran tercatat
                    </td>
                  </tr>
                ) : (
                  recentExpenses.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3.5 font-mono text-slate-500 whitespace-nowrap text-xs">
                        {formatDateId(item.date)}
                      </td>
                      <td className="p-3.5 font-medium text-slate-800 max-w-[200px]">
                        <p className="truncate text-xs font-semibold text-slate-900">{item.description}</p>
                        <p className="text-[11px] text-slate-500 truncate">{item.activityTitle || 'Operasional Umum'}</p>
                      </td>
                      <td className="p-3.5">
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md text-[10px] whitespace-nowrap border border-slate-200/80 font-medium">
                          {item.category}
                        </span>
                      </td>
                      <td className="p-3.5 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                        {formatRupiah(item.amount)}
                      </td>
                      <td className="p-3.5 text-center">
                        {item.receiptUrl ? (
                          <button
                            onClick={() => setSelectedReceiptExpense(item)}
                            className="text-emerald-700 hover:text-emerald-900 hover:underline cursor-pointer text-xs font-mono font-semibold"
                          >
                            {item.receiptFileName || 'Lihat Foto'}
                          </button>
                        ) : (
                          <span className="text-slate-400 italic text-[11px]">Tanpa Foto</span>
                        )}
                      </td>
                      <td className="p-3.5 text-center">
                        <span className="text-emerald-800 text-[10px] font-bold bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                          Terverifikasi
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="p-3.5 bg-slate-50/60 border-t border-slate-100 text-center">
            <button
              onClick={() => setActiveTab('lpj')}
              className="text-xs text-emerald-700 hover:text-emerald-900 hover:underline font-semibold"
            >
              Lihat Seluruh Rekapitulasi LPJ ({expenses.length} Transaksi) &rarr;
            </button>
          </div>
        </div>

        {/* Right Column (4 cols): Profil & Status Kegiatan */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          
          {/* Card: Profil Karang Taruna */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5">
            <div className="flex items-center gap-3 mb-3 pb-3 border-b border-slate-100">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-xs">
                KT
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-xs font-bold text-slate-900 truncate">Kepengurusan Karang Taruna</h3>
                <p className="text-[11px] text-slate-500">Masa Bakti: {profile.period}</p>
              </div>
              <button 
                onClick={() => setActiveTab('pengaturan')}
                className="text-xs text-emerald-700 hover:underline shrink-0 font-semibold"
              >
                Ubah
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Visi & Semboyan</span>
                <p className="text-xs leading-relaxed italic text-slate-600 mt-1">
                  "{profile.motto}"
                </p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Struktur Pengurus Inti</span>
                <div className="mt-1.5 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-700 bg-slate-50 p-2 rounded-xl border border-slate-100">
                    <span className="font-medium">Ketua: <strong>{profile.ketuaName}</strong></span>
                    <span className="text-slate-400 font-mono text-[10px]">KT-01</span>
                  </div>
                  <div className="flex justify-between text-slate-700 bg-slate-50 p-2 rounded-xl border border-slate-100">
                    <span className="font-medium">Sekretaris: <strong>{profile.sekretarisName}</strong></span>
                    <span className="text-slate-400 font-mono text-[10px]">KT-02</span>
                  </div>
                  <div className="flex justify-between text-slate-700 bg-slate-50 p-2 rounded-xl border border-slate-100">
                    <span className="font-medium">Bendahara: <strong>{profile.bendaharaName}</strong></span>
                    <span className="text-slate-400 font-mono text-[10px]">KT-03</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card: Status Kegiatan Karang Taruna */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs flex-1 flex flex-col overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-xs font-bold text-slate-900">Agenda Kegiatan Terdekat</h3>
              <button 
                onClick={() => setActiveTab('kegiatan')}
                className="text-xs text-emerald-700 hover:underline font-semibold"
              >
                Lihat Kalender
              </button>
            </div>

            <div className="p-4 space-y-3.5 flex-1">
              {activeActivities.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">Belum ada agenda kegiatan aktif</p>
              ) : (
                activeActivities.map((act) => {
                  const actSpent = expenses
                    .filter(e => e.activityId === act.id)
                    .reduce((s, e) => s + (Number(e.amount) || 0), 0);
                  const progress = act.allocatedBudget > 0 
                    ? Math.min(Math.round((actSpent / act.allocatedBudget) * 100), 100) 
                    : 0;

                  return (
                    <div key={act.id} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-slate-800 truncate max-w-[160px]">{act.title}</span>
                        <span className={`text-xs font-mono font-semibold ${act.status === 'selesai' ? 'text-emerald-700' : 'text-teal-700'}`}>
                          {act.status === 'selesai' ? 'Selesai' : `${progress}% Realisasi`}
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${act.status === 'selesai' ? 'bg-emerald-500' : 'bg-emerald-600'}`} 
                          style={{ width: `${progress || (act.status === 'selesai' ? 100 : 25)}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="p-3 bg-slate-50/60 border-t border-slate-100">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0"></div>
                <span>Format cetak PDF siap dengan KOP Surat Resmi</span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Modal Receipt Viewer */}
      <ReceiptViewerModal
        expense={selectedReceiptExpense}
        onClose={() => setSelectedReceiptExpense(null)}
      />
    </div>
  );
};
