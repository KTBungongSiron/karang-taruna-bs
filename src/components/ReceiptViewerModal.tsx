import React from 'react';
import { ExpenseItem } from '../types';
import { formatRupiah, formatDateId } from '../utils/exportPdf';
import { X, Download, ExternalLink, FileText, CheckCircle2, Calendar, User, Tag, CreditCard } from 'lucide-react';

interface ReceiptViewerModalProps {
  expense: ExpenseItem | null;
  onClose: () => void;
}

export const ReceiptViewerModal: React.FC<ReceiptViewerModalProps> = ({ expense, onClose }) => {
  if (!expense) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fadeIn text-slate-200">
      <div className="bg-[#1E293B] rounded-lg max-w-xl w-full overflow-hidden shadow-2xl border border-slate-800 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-semibold border border-indigo-500/30">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-xs sm:text-sm">Bukti Nota / Kwitansi</h3>
              <p className="text-[11px] text-slate-400 truncate max-w-sm">{expense.description}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto space-y-4">
          {/* Metadata Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-900/60 p-3 rounded-lg border border-slate-800 text-xs">
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider flex items-center gap-1 mb-0.5">
                <Calendar className="w-3 h-3" /> Tanggal
              </span>
              <p className="font-mono text-slate-200 text-xs">{formatDateId(expense.date)}</p>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider flex items-center gap-1 mb-0.5">
                <Tag className="w-3 h-3" /> Kategori
              </span>
              <p className="font-medium text-slate-200 text-xs truncate">{expense.category}</p>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider flex items-center gap-1 mb-0.5">
                <CreditCard className="w-3 h-3" /> Nominal
              </span>
              <p className="font-mono font-bold text-rose-400 text-xs">{formatRupiah(expense.amount)}</p>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider flex items-center gap-1 mb-0.5">
                <User className="w-3 h-3" /> Penerima
              </span>
              <p className="font-medium text-slate-200 text-xs truncate">{expense.recipientName || '-'}</p>
            </div>
          </div>

          {/* Receipt Image Display */}
          <div className="border border-slate-800 rounded-lg overflow-hidden bg-slate-950 flex flex-col items-center justify-center min-h-[220px] max-h-[360px] relative">
            {expense.receiptUrl ? (
              <img
                src={expense.receiptUrl}
                alt={`Nota ${expense.description}`}
                className="w-full h-full object-contain max-h-[340px] p-2 select-none"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="text-center p-6 text-slate-500">
                <FileText className="w-8 h-8 mx-auto mb-1.5 opacity-40" />
                <p className="text-xs font-medium text-slate-300">Nota fisik telah diverifikasi oleh Bendahara</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Dokumen hardcopy tersimpan dalam map arsip LPJ.</p>
              </div>
            )}
          </div>

          {/* Notes and Verification */}
          <div className="space-y-2 text-xs">
            {expense.notes && (
              <div className="bg-amber-500/10 border border-amber-500/30 p-2.5 rounded text-amber-300 text-xs">
                <span className="font-bold">Catatan Verifikasi: </span>
                {expense.notes}
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between text-slate-400 pt-2 border-t border-slate-800 text-[11px]">
              <span className="flex items-center gap-1 text-emerald-400 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" /> Status: Terverifikasi ({expense.status})
              </span>
              <span>Metode Bayar: {expense.paymentMethod}</span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-4 py-2.5 border-t border-slate-800 bg-slate-900/50 flex justify-end gap-2">
          {expense.receiptUrl && (
            <a
              href={expense.receiptUrl}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 text-xs font-medium rounded bg-slate-700 hover:bg-slate-600 text-slate-200 border border-slate-600 transition-colors flex items-center gap-1"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Buka Ukuran Penuh
            </a>
          )}
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-medium rounded bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
