import * as XLSX from 'xlsx';
import { OrganizationProfile, BudgetSetting, ExpenseItem, CashEntry, ActivityEvent, OrgMember } from '../types';

export interface ExportExcelOptions {
  profile: OrganizationProfile;
  budget: BudgetSetting;
  expenses: ExpenseItem[];
  cashEntries: CashEntry[];
  activities: ActivityEvent[];
  members: OrgMember[];
}

export function exportAllToExcel(options: ExportExcelOptions): void {
  const { profile, budget, expenses, cashEntries, activities, members } = options;

  const wb = XLSX.utils.book_new();

  // --- SHEET 1: REKAP LPJ PENGELUARAN ---
  const expenseRows = [
    ['PENGURUS KARANG TARUNA ' + profile.name.toUpperCase()],
    [profile.subName.toUpperCase() + ' - ' + profile.city.toUpperCase()],
    ['LAPORAN REKAPITULASI PENGELUARAN KEGIATAN & LPJ'],
    [`Tahun Anggaran: ${budget.fiscalYear} | Anggaran Awal: Rp ${budget.initialBudget.toLocaleString('id-ID')}`],
    [],
    ['No', 'Tanggal', 'Kegiatan', 'Kategori', 'Uraian Pengeluaran', 'Penerima / Vendor', 'Metode Bayar', 'Jumlah (Rp)', 'Status Verifikasi', 'Nama File Bukti Nota'],
    ...expenses.map((exp, idx) => [
      idx + 1,
      exp.date,
      exp.activityTitle || 'Operasional Rutin',
      exp.category,
      exp.description,
      exp.recipientName || '-',
      exp.paymentMethod,
      exp.amount,
      exp.status.toUpperCase(),
      exp.receiptFileName || (exp.receiptUrl ? 'Ada Bukti Digital' : 'Tanpa Lampiran'),
    ]),
    [],
    ['', '', '', '', 'TOTAL REALISASI PENGELUARAN', '', '', expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0)],
    ['', '', '', '', 'SISA ANGGARAN TAHUNAN', '', '', budget.initialBudget - expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0)],
  ];

  const wsExpenses = XLSX.utils.aoa_to_sheet(expenseRows);
  XLSX.utils.book_append_sheet(wb, wsExpenses, 'Rekapitulasi LPJ');

  // --- SHEET 2: BUKU KAS UMUM (BKU) ---
  let runningBalance = 0;
  const cashRows = [
    ['BUKU KAS UMUM (BKU) KARANG TARUNA'],
    [`Organisasi: ${profile.name} (${profile.period})`],
    [],
    ['No', 'Tanggal', 'Tipe', 'Kategori / Sumber', 'Uraian Transaksi', 'Penerima / Pencatat', 'Kas Masuk (Rp)', 'Kas Keluar (Rp)', 'Saldo Kas (Rp)'],
    ...cashEntries.map((cash, idx) => {
      const masuk = cash.type === 'masuk' ? cash.amount : 0;
      const keluar = cash.type === 'keluar' ? cash.amount : 0;
      runningBalance += masuk - keluar;
      return [
        idx + 1,
        cash.date,
        cash.type.toUpperCase(),
        cash.category,
        cash.description,
        cash.recordedBy,
        masuk,
        keluar,
        runningBalance,
      ];
    }),
  ];

  const wsCash = XLSX.utils.aoa_to_sheet(cashRows);
  XLSX.utils.book_append_sheet(wb, wsCash, 'Buku Kas Umum (BKU)');

  // --- SHEET 3: JADWAL & STATUS KEGIATAN ---
  const activityRows = [
    ['AGENDA & KEGIATAN TAHUN BERJALAN'],
    [],
    ['No', 'Nama Kegiatan', 'Kategori', 'Tanggal', 'Lokasi', 'Status', 'Anggaran Dialokasikan (Rp)', 'Penanggung Jawab (PIC)', 'Jumlah Partisipan Hadir'],
    ...activities.map((act, idx) => {
      const hadirCount = act.participants ? act.participants.filter(p => p.status === 'hadir').length : 0;
      return [
        idx + 1,
        act.title,
        act.category,
        act.targetDate,
        act.location,
        act.status.toUpperCase(),
        act.allocatedBudget,
        act.picName,
        `${hadirCount} Anggota`,
      ];
    }),
  ];

  const wsActivities = XLSX.utils.aoa_to_sheet(activityRows);
  XLSX.utils.book_append_sheet(wb, wsActivities, 'Agenda Kegiatan');

  // --- SHEET 4: STRUKTUR ORGANISASI ---
  const memberRows = [
    ['STRUKTUR ORGANISASI & DAFTAR PENGURUS'],
    [`Karang Taruna: ${profile.name}`],
    [],
    ['No', 'Nama Pengurus / Anggota', 'NIK', 'Jabatan', 'Divisi / Seksi', 'No. HP / WhatsApp', 'Email', 'Tahun Bergabung', 'Status'],
    ...members.map((mem, idx) => [
      idx + 1,
      mem.name,
      mem.nik || '-',
      mem.position,
      mem.division,
      mem.phone,
      mem.email || '-',
      mem.joinYear,
      mem.status.toUpperCase(),
    ]),
  ];

  const wsMembers = XLSX.utils.aoa_to_sheet(memberRows);
  XLSX.utils.book_append_sheet(wb, wsMembers, 'Struktur Pengurus');

  // Generate and download Excel
  const safeOrgName = profile.name.replace(/[^a-zA-Z0-9]/g, '_');
  const fileName = `Laporan_Keuangan_LPJ_${safeOrgName}_TA${budget.fiscalYear}.xlsx`;
  XLSX.writeFile(wb, fileName);
}
