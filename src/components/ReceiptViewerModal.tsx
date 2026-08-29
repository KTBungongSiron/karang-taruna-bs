import React from 'react';
import { ExpenseItem } from '../types';
import { formatRupiah, formatDateId } from '../utils/exportPdf';
import { X, ExternalLink, FileText, CheckCircle2, Calendar, User, Tag, CreditCard } from 'lucide-react';

interface ReceiptViewerModalProps {
  expense: ExpenseItem | null;
  onClose: () => void;
}

export const ReceiptViewerModal: React.FC<ReceiptViewerModalProps> = ({ expense, onClose }) => {
  if (!expense) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fadeIn text-slate-800">
      <div className="bg-white rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-semibold border border-emerald-200">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Bukti Nota / Kwitansi</h3>
              <p className="text-xs text-slate-500 truncate max-w-sm">{expense.description}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* Metadata Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 text-xs">
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider flex items-center gap-1 mb-0.5">
                <Calendar className="w-3 h-3 text-slate-400" /> Tanggal
              </span>
              <p className="font-mono text-slate-800 text-xs font-medium">{formatDateId(expense.date)}</p>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider flex items-center gap-1 mb-0.5">
                <Tag className="w-3 h-3 text-slate-400" /> Kategori
              </span>
              <p className="font-medium text-slate-800 text-xs truncate">{expense.category}</p>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider flex items-center gap-1 mb-0.5">
                <CreditCard className="w-3 h-3 text-slate-400" /> Nominal
              </span>
              <p className="font-mono font-bold text-rose-600 text-xs">{formatRupiah(expense.amount)}</p>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider flex items-center gap-1 mb-0.5">
                <User className="w-3 h-3 text-slate-400" /> Penerima
              </span>
              <p className="font-medium text-slate-800 text-xs truncate">{expense.recipientName || '-'}</p>
            </div>
          </div>

          {/* Receipt Image Display */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50/50 flex flex-col items-center justify-center min-h-[220px] max-h-[360px] relative">
            {expense.receiptUrl ? (
              <img
                src={expense.receiptUrl}
                alt={`Nota ${expense.description}`}
                className="w-full h-full object-contain max-h-[340px] p-2 select-none"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="text-center p-6 text-slate-400">
                <FileText className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                <p className="text-xs font-semibold text-slate-700">Nota fisik telah diverifikasi oleh Bendahara</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Dokumen hardcopy tersimpan dalam map arsip LPJ.</p>
              </div>
            )}
          </div>

          {/* Notes and Verification */}
          <div className="space-y-2 text-xs">
            {expense.notes && (
              <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl text-amber-800 text-xs">
                <span className="font-bold">Catatan Verifikasi: </span>
                {expense.notes}
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between text-slate-500 pt-2 border-t border-slate-100 text-xs">
              <span className="flex items-center gap-1 text-emerald-800 font-bold bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full text-[11px]">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Status: Terverifikasi ({expense.status})
              </span>
              <span className="font-medium">Metode Bayar: {expense.paymentMethod}</span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/70 flex justify-end gap-2.5">
          {expense.receiptUrl && (
            <a
              href={expense.receiptUrl}
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Buka Ukuran Penuh
            </a>
          )}
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-xs active:scale-95"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
