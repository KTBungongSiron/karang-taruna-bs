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
  PieChart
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
  const recentExpenses = [...expenses].slice(0, 5);
  const activeActivities = activities.filter(a => a.status === 'berjalan' || a.status === 'rencana').slice(0, 3);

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
    <div className="space-y-4 pb-8 animate-fadeIn">
      {/* Top Organization Header & Quick Export Actions */}
      <div className="bg-[#1E293B] text-slate-200 rounded-lg p-3.5 sm:p-4 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-lg font-bold text-white tracking-tight">
              {profile.name}
            </h1>
            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              TA {budget.fiscalYear}
            </span>
          </div>
          <p className="text-xs text-slate-400 max-w-3xl leading-relaxed">
            {profile.subName} • {profile.secretariatAddress}
          </p>
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 pt-0.5">
            <span>Ketua: <strong className="text-slate-300 font-medium">{profile.ketuaName}</strong></span>
            <span>•</span>
            <span>Bendahara: <strong className="text-slate-300 font-medium">{profile.bendaharaName}</strong></span>
            <span>•</span>
            <span>Sekretaris: <strong className="text-slate-300 font-medium">{profile.sekretarisName}</strong></span>
          </div>
        </div>

        {/* Action Export Buttons */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={handleExportPdf}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs transition-colors shadow-xs"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Cetak PDF LPJ</span>
          </button>
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-700 hover:bg-slate-600 text-slate-200 border border-slate-600 font-medium text-xs transition-colors shadow-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Ekspor Excel</span>
          </button>
        </div>
      </div>

      {/* 4 Primary Financial Stats Cards (High Density) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        
        {/* Card 1: Anggaran Awal */}
        <div className="bg-[#1E293B] p-3 rounded-lg border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase text-slate-400 font-bold tracking-widest">Total Anggaran {budget.fiscalYear}</span>
            <PiggyBank className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="mt-2 flex items-end justify-between">
            <span className="text-lg sm:text-xl font-bold font-mono text-white">
              {formatRupiah(totalInitialBudget)}
            </span>
            <span className="text-[10px] text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded font-mono">
              Pagu TA
            </span>
          </div>
        </div>

        {/* Card 2: Realisasi Pengeluaran */}
        <div className="bg-[#1E293B] p-3 rounded-lg border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase text-slate-400 font-bold tracking-widest">Realisasi Pengeluaran</span>
            <Receipt className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <div className="mt-2 flex items-end justify-between">
            <span className="text-lg sm:text-xl font-bold font-mono text-white">
              {formatRupiah(totalRealizedExpense)}
            </span>
            <div className="flex flex-col items-end gap-1">
              <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                budgetStatus === 'overbudget' 
                  ? 'bg-rose-500/20 text-rose-300' 
                  : budgetStatus === 'critical'
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'bg-indigo-500/20 text-indigo-300'
              }`}>
                {realizationPercentage}%
              </span>
              <div className="w-16 h-1 bg-slate-700 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${budgetStatus === 'overbudget' ? 'bg-rose-500' : 'bg-indigo-500'}`} 
                  style={{ width: `${Math.min(realizationPercentage, 100)}%` }} 
                />
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Sisa Plafon Anggaran */}
        <div className="bg-[#1E293B] p-3 rounded-lg border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase text-slate-400 font-bold tracking-widest">Sisa Plafon Anggaran</span>
            <TrendingUp className={`w-3.5 h-3.5 ${remainingBudget >= 0 ? 'text-emerald-400' : 'text-rose-400'}`} />
          </div>
          <div className="mt-2 flex items-end justify-between">
            <span className={`text-lg sm:text-xl font-bold font-mono ${remainingBudget >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {formatRupiah(remainingBudget)}
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              {remainingBudget >= 0 ? `${(100 - realizationPercentage).toFixed(1)}% Sisa` : 'Defisit'}
            </span>
          </div>
        </div>

        {/* Card 4: Saldo Kas Berjalan (BKU) or Alert Notification */}
        {budgetStatus !== 'normal' ? (
          <div className="bg-rose-500/10 p-3 rounded-lg border border-rose-500/30 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] uppercase text-rose-400 font-bold tracking-widest">Notifikasi Anggaran</span>
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
              </div>
              <span className="text-[10px] font-mono text-rose-300 font-bold">{realizationPercentage}%</span>
            </div>
            <div className="text-xs text-rose-200 leading-tight mt-1">
              {budgetStatus === 'overbudget' 
                ? 'Pengeluaran melebihi total anggaran tahunan (100%+).'
                : budgetStatus === 'critical'
                  ? 'Realisasi mendekati batas plafon anggaran 95%.'
                  : 'Realisasi belanja mencapai batas waspada 80%.'}
            </div>
          </div>
        ) : (
          <div className="bg-[#1E293B] p-3 rounded-lg border border-slate-800 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase text-slate-400 font-bold tracking-widest">Saldo Kas Riil (BKU)</span>
              <Wallet className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="mt-2 flex items-end justify-between">
              <span className="text-lg sm:text-xl font-bold font-mono text-emerald-400">
                {formatRupiah(currentCashBalance)}
              </span>
              <span className="text-[10px] text-emerald-400 bg-emerald-400/10 px-1.5 py-0.5 rounded font-mono">
                Kas Aktif
              </span>
            </div>
          </div>
        )}

      </div>

      {/* Main Two-Column Layout: Table on Left (Col 8) + Info Cards on Right (Col 4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* Left Column (8 cols): Recent LPJ Expenses Table */}
        <div className="lg:col-span-8 bg-[#1E293B] rounded-lg border border-slate-800 flex flex-col overflow-hidden">
          <div className="p-3 border-b border-slate-800 flex justify-between items-center bg-[#1E293B]">
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4 text-indigo-400" />
              <h2 className="text-xs sm:text-sm font-bold text-slate-100">Daftar Pengeluaran & Nota Terbaru</h2>
            </div>
            <div className="flex gap-2">
              {canEditFinance && (
                <button
                  onClick={() => setActiveTab('lpj')}
                  className="px-2.5 py-1 bg-indigo-600 text-xs text-white rounded hover:bg-indigo-500 transition-colors font-medium flex items-center gap-1"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Input Pengeluaran</span>
                </button>
              )}
              <button
                onClick={handleExportPdf}
                className="px-2.5 py-1 bg-slate-700 text-xs text-slate-200 rounded border border-slate-600 hover:bg-slate-600 transition-colors"
              >
                Export PDF
              </button>
            </div>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-900/70 sticky top-0">
                <tr>
                  <th className="p-2.5 border-b border-slate-800 font-medium text-slate-400">Tanggal</th>
                  <th className="p-2.5 border-b border-slate-800 font-medium text-slate-400">Kegiatan / Deskripsi</th>
                  <th className="p-2.5 border-b border-slate-800 font-medium text-slate-400">Kategori</th>
                  <th className="p-2.5 border-b border-slate-800 font-medium text-slate-400 text-right">Jumlah</th>
                  <th className="p-2.5 border-b border-slate-800 font-medium text-slate-400 text-center">Nota</th>
                  <th className="p-2.5 border-b border-slate-800 font-medium text-slate-400 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {recentExpenses.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-xs text-slate-500">
                      Belum ada transaksi pengeluaran tercatat
                    </td>
                  </tr>
                ) : (
                  recentExpenses.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-2.5 font-mono text-slate-400 whitespace-nowrap text-[11px]">
                        {formatDateId(item.date)}
                      </td>
                      <td className="p-2.5 font-medium text-slate-200 max-w-[200px]">
                        <p className="truncate text-xs">{item.description}</p>
                        <p className="text-[10px] text-slate-500 truncate">{item.activityTitle || 'Operasional'}</p>
                      </td>
                      <td className="p-2.5">
                        <span className="bg-slate-700 text-slate-300 px-2 py-0.5 rounded text-[10px] whitespace-nowrap">
                          {item.category}
                        </span>
                      </td>
                      <td className="p-2.5 text-right font-mono font-bold text-slate-100 whitespace-nowrap">
                        {formatRupiah(item.amount)}
                      </td>
                      <td className="p-2.5 text-center">
                        {item.receiptUrl ? (
                          <button
                            onClick={() => setSelectedReceiptExpense(item)}
                            className="text-indigo-400 hover:underline cursor-pointer text-[11px] font-mono"
                          >
                            {item.receiptFileName || 'nota.jpg'}
                          </button>
                        ) : (
                          <span className="text-slate-500 italic text-[10px]">No File</span>
                        )}
                      </td>
                      <td className="p-2.5 text-center">
                        <span className="text-emerald-400 text-[10px] font-semibold bg-emerald-500/10 px-1.5 py-0.5 rounded">
                          Verified
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="p-2.5 bg-slate-900/30 border-t border-slate-800 text-center">
            <button
              onClick={() => setActiveTab('lpj')}
              className="text-[11px] text-indigo-400 hover:underline font-medium"
            >
              Lihat Seluruh Rekapitulasi LPJ ({expenses.length} Transaksi) &rarr;
            </button>
          </div>
        </div>

        {/* Right Column (4 cols): Profil & Status Kegiatan */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          
          {/* Card: Profil Karang Taruna */}
          <div className="bg-[#1E293B] rounded-lg border border-slate-800 p-3.5">
            <div className="flex items-center gap-2.5 mb-2.5">
              <div className="w-8 h-8 rounded bg-indigo-600 flex items-center justify-center text-white font-bold text-xs shrink-0">
                KT
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-xs font-bold text-slate-100 truncate">Profil Karang Taruna</h3>
                <p className="text-[10px] text-slate-400">Masa Bakti: {profile.period}</p>
              </div>
              <button 
                onClick={() => setActiveTab('pengaturan')}
                className="text-[10px] text-indigo-400 hover:underline shrink-0 font-medium"
              >
                Edit
              </button>
            </div>

            <div className="space-y-2">
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">Visi & Motto</span>
                <p className="text-[11px] leading-relaxed italic text-slate-300 mt-0.5">
                  "{profile.motto}"
                </p>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">Struktur Inti</span>
                <div className="mt-1 space-y-1 text-[11px]">
                  <div className="flex justify-between text-slate-300">
                    <span>Ketua: {profile.ketuaName}</span>
                    <span className="text-slate-500 font-mono">KT-01</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Sekretaris: {profile.sekretarisName}</span>
                    <span className="text-slate-500 font-mono">KT-02</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Bendahara: {profile.bendaharaName}</span>
                    <span className="text-slate-500 font-mono">KT-03</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card: Status Kegiatan Karang Taruna */}
          <div className="bg-[#1E293B] rounded-lg border border-slate-800 flex-1 flex flex-col overflow-hidden">
            <div className="p-3 border-b border-slate-800 flex justify-between items-center">
              <h2 className="text-xs font-bold text-slate-100">Status Agenda Kegiatan</h2>
              <button 
                onClick={() => setActiveTab('kegiatan')}
                className="text-[10px] text-indigo-400 hover:underline font-medium"
              >
                Lihat Kalender
              </button>
            </div>

            <div className="p-3 space-y-3 flex-1">
              {activeActivities.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-4">Belum ada agenda kegiatan aktif</p>
              ) : (
                activeActivities.map((act) => {
                  const actSpent = expenses
                    .filter(e => e.activityId === act.id)
                    .reduce((s, e) => s + (Number(e.amount) || 0), 0);
                  const progress = act.allocatedBudget > 0 
                    ? Math.min(Math.round((actSpent / act.allocatedBudget) * 100), 100) 
                    : 0;

                  return (
                    <div key={act.id} className="space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="font-medium text-slate-200 truncate max-w-[160px]">{act.title}</span>
                        <span className={`text-[10px] font-mono ${act.status === 'selesai' ? 'text-emerald-400' : 'text-indigo-400'}`}>
                          {act.status === 'selesai' ? 'Selesai' : `${progress}% Realisasi`}
                        </span>
                      </div>
                      <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${act.status === 'selesai' ? 'bg-emerald-500' : 'bg-indigo-500'}`} 
                          style={{ width: `${progress || (act.status === 'selesai' ? 100 : 25)}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="p-2.5 bg-slate-900/30 border-t border-slate-800">
              <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0"></div>
                <span>Sistem ekspor otomatis mencakup KOP Organisasi</span>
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
