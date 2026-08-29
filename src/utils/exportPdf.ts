import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { OrganizationProfile, ExpenseItem, ActivityEvent, BudgetSetting } from '../types';

export interface ExportPdfOptions {
  profile: OrganizationProfile;
  budget: BudgetSetting;
  expenses: ExpenseItem[];
  activity?: ActivityEvent | null;
  reportTitle?: string;
  periodText?: string;
  notes?: string;
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateId(dateStr: string): string {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(d);
  } catch {
    return dateStr;
  }
}

export function exportLpjToPdf(options: ExportPdfOptions): void {
  const { profile, budget, expenses, activity, reportTitle, periodText } = options;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  let currentY = 15;

  // --- 1. KOP SURAT RESMI KARANG TARUNA ---
  // Left emblem / logo placeholder or badge
  doc.setFillColor(30, 64, 175); // Blue 800
  doc.circle(margin + 12, currentY + 12, 10, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('KT', margin + 7.5, currentY + 16);

  // KOP Text (Center-aligned relative to page)
  doc.setTextColor(15, 23, 42); // Slate 900
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('PENGURUS KARANG TARUNA', pageWidth / 2 + 5, currentY + 4, { align: 'center' });

  doc.setFontSize(13);
  doc.text(profile.name.toUpperCase(), pageWidth / 2 + 5, currentY + 10, { align: 'center' });

  doc.setFontSize(10);
  doc.text(profile.subName.toUpperCase(), pageWidth / 2 + 5, currentY + 15, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105); // Slate 600
  const addressText = `${profile.secretariatAddress}, ${profile.village}, ${profile.district}, ${profile.city} ${profile.postalCode}`;
  doc.text(addressText, pageWidth / 2 + 5, currentY + 20, { align: 'center' });
  doc.text(`Kontak/WhatsApp: ${profile.phone} | Email: ${profile.email}`, pageWidth / 2 + 5, currentY + 24, { align: 'center' });

  currentY += 28;

  // Dual line Kop Divider (Standard Indonesian Formal Style)
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(1.2);
  doc.line(margin, currentY, pageWidth - margin, currentY);
  doc.setLineWidth(0.3);
  doc.line(margin, currentY + 1.2, pageWidth - margin, currentY + 1.2);

  currentY += 8;

  // --- 2. JUDUL DOKUMEN LAPORAN ---
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  const docTitle = reportTitle || (activity ? `LAPORAN PERTANGGUNGJAWABAN (LPJ) KEUANGAN` : 'LAPORAN REKAPITULASI PENGELUARAN ANGGARAN');
  doc.text(docTitle, pageWidth / 2, currentY, { align: 'center' });

  currentY += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  const subDoc = activity 
    ? `Kegiatan: ${activity.title}`
    : (periodText || `Tahun Anggaran ${budget.fiscalYear} (Periode Kepengurusan ${profile.period})`);
  doc.text(subDoc, pageWidth / 2, currentY, { align: 'center' });

  currentY += 8;

  // --- 3. KOTAK INFORMASI RINGKASAN ANGGARAN ---
  const totalExpense = expenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const allocated = activity ? activity.allocatedBudget : budget.initialBudget;
  const remaining = allocated - totalExpense;
  const percentage = allocated > 0 ? ((totalExpense / allocated) * 100).toFixed(1) : '0';

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, currentY, contentWidth, 20, 2, 2, 'FD');

  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(activity ? 'Anggaran Dialokasikan:' : 'Anggaran Awal Tahun:', margin + 4, currentY + 6);
  doc.text('Total Realisasi Pengeluaran:', margin + 50, currentY + 6);
  doc.text('Sisa Anggaran / Kas:', margin + 105, currentY + 6);
  doc.text('Persentase Realisasi:', margin + 150, currentY + 6);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text(formatRupiah(allocated), margin + 4, currentY + 14);
  doc.setTextColor(220, 38, 38); // Red
  doc.text(formatRupiah(totalExpense), margin + 50, currentY + 14);
  
  if (remaining >= 0) {
    doc.setTextColor(16, 185, 129); // Green
  } else {
    doc.setTextColor(220, 38, 38);
  }
  doc.text(formatRupiah(remaining), margin + 105, currentY + 14);

  doc.setTextColor(30, 64, 175);
  doc.text(`${percentage}%`, margin + 150, currentY + 14);

  currentY += 26;

  // --- 4. TABEL DETAIL PENGELUARAN DENGAN AUTO TABLE ---
  const tableData = expenses.map((item, index) => [
    (index + 1).toString(),
    formatDateId(item.date),
    item.category,
    item.description,
    item.recipientName || '-',
    item.paymentMethod,
    formatRupiah(item.amount),
    item.receiptFileName ? 'Ada (Terlampir)' : 'Kwitansi/Nota',
  ]);

  autoTable(doc, {
    startY: currentY,
    margin: { left: margin, right: margin },
    head: [[
      'No',
      'Tanggal',
      'Kategori',
      'Uraian Pengeluaran',
      'Penerima / Vendor',
      'Metode',
      'Jumlah (Rp)',
      'Bukti Nota',
    ]],
    body: tableData,
    foot: [[
      '',
      '',
      '',
      'TOTAL REALISASI PENGELUARAN',
      '',
      '',
      formatRupiah(totalExpense),
      `${expenses.length} Transaksi`,
    ]],
    styles: {
      fontSize: 8,
      cellPadding: 2.2,
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [30, 64, 175], // Blue 800
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'center',
    },
    footStyles: {
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
      fontStyle: 'bold',
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 8 },
      1: { cellWidth: 22 },
      2: { cellWidth: 26 },
      3: { cellWidth: 'auto' },
      4: { cellWidth: 28 },
      5: { halign: 'center', cellWidth: 18 },
      6: { halign: 'right', fontStyle: 'bold', cellWidth: 26 },
      7: { halign: 'center', cellWidth: 20 },
    },
    theme: 'grid',
  });

  // Calculate position after table
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const finalTableY = (doc as any).lastAutoTable?.finalY || currentY + 40;
  let signY = finalTableY + 12;

  // Check if we need a new page for signatures
  if (signY + 45 > pageHeight - margin) {
    doc.addPage();
    signY = 25;
  }

  // --- 5. LEMBAR PENGESAHAN & TANDA TANGAN ---
  const todayStr = formatDateId(new Date().toISOString().split('T')[0]);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);

  doc.text(`${profile.city}, ${todayStr}`, pageWidth - margin - 5, signY, { align: 'right' });
  signY += 5;

  // Left Sign: Ketua
  doc.text('Mengetahui,', margin + 15, signY, { align: 'center' });
  doc.setFont('helvetica', 'bold');
  doc.text('Ketua Karang Taruna', margin + 15, signY + 4, { align: 'center' });

  // Right Sign: Bendahara
  doc.setFont('helvetica', 'normal');
  doc.text('Dibuat oleh,', pageWidth - margin - 25, signY, { align: 'center' });
  doc.setFont('helvetica', 'bold');
  doc.text('Bendahara Umum', pageWidth - margin - 25, signY + 4, { align: 'center' });

  // Space for signatures
  signY += 24;

  // Ketua Name & NIK
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text(`( ${profile.ketuaName} )`, margin + 15, signY, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(`NIK: ${profile.ketuaNik || '-'}`, margin + 15, signY + 4, { align: 'center' });

  // Bendahara Name & NIK
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text(`( ${profile.bendaharaName} )`, pageWidth - margin - 25, signY, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(`NIK: ${profile.bendaharaNik || '-'}`, pageWidth - margin - 25, signY + 4, { align: 'center' });

  // Middle Pembina Sign (if space permits)
  if (profile.pembinaName) {
    signY += 12;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text('Menyetujui,', pageWidth / 2, signY, { align: 'center' });
    doc.setFont('helvetica', 'bold');
    doc.text(profile.pembinaJabatan || 'Pembina / Ketua RW', pageWidth / 2, signY + 4, { align: 'center' });
    
    signY += 20;
    doc.text(`( ${profile.pembinaName} )`, pageWidth / 2, signY, { align: 'center' });
  }

  // Footer page number
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Dokumen LPJ Keuangan ${profile.name} | Dicetak otomatis melalui Sistem Digital Karang Taruna | Halaman ${i} dari ${totalPages}`,
      pageWidth / 2,
      pageHeight - 8,
      { align: 'center' }
    );
  }

  const fileName = activity
    ? `LPJ_${activity.title.substring(0, 25).replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`
    : `Rekap_LPJ_Keuangan_${profile.name.replace(/[^a-zA-Z0-9]/g, '_')}_${budget.fiscalYear}.pdf`;

  doc.save(fileName);
}
