export type UserRole = 'ketua' | 'bendahara' | 'sekretaris' | 'anggota';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  phoneNumber?: string;
  positionTitle?: string;
}

export interface BankAccount {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface OrganizationProfile {
  name: string;
  subName: string; // e.g. "RW 05 Kelurahan Sukamaju"
  rtRw: string;
  village: string; // Kelurahan / Desa
  district: string; // Kecamatan
  city: string; // Kota / Kabupaten
  province: string;
  postalCode: string;
  secretariatAddress: string;
  phone: string;
  email: string;
  period: string; // e.g. "2025 - 2027"
  motto: string;
  vision: string;
  mission: string[];
  logoUrl: string;
  bankAccount: BankAccount;
  ketuaName: string;
  ketuaNik: string;
  bendaharaName: string;
  bendaharaNik: string;
  sekretarisName: string;
  sekretarisNik: string;
  pembinaName: string;
  pembinaJabatan: string;
}

export type ExpenseCategory =
  | 'Konsumsi'
  | 'Perlengkapan & Logistik'
  | 'Transportasi & Sewa'
  | 'Publikasi & Dokumentasi'
  | 'Hadiah & Doorprize'
  | 'Honor & Juri'
  | 'Kesekretariatan & ATK'
  | 'Lain-lain';

export interface ExpenseItem {
  id: string;
  activityId?: string;
  activityTitle?: string;
  date: string;
  category: ExpenseCategory;
  description: string;
  recipientName: string;
  amount: number;
  receiptUrl?: string; // Data URL or Image URL
  receiptFileName?: string;
  paymentMethod: 'Tunai' | 'Transfer Bank' | 'E-Wallet';
  approvedBy?: string;
  status: 'disetujui' | 'menunggu' | 'ditolak';
  notes?: string;
  createdByName?: string;
  createdAt: string;
  updatedAt?: string;
}

export type CashType = 'masuk' | 'keluar';

export interface CashEntry {
  id: string;
  date: string;
  type: CashType;
  category: string; // e.g., "Iuran Warga", "Dana Kelurahan", "Sponsorship", "Pengeluaran Kegiatan", etc.
  description: string;
  amount: number;
  proofUrl?: string;
  recordedBy: string;
  refExpenseId?: string;
  refActivityId?: string;
  createdAt: string;
}

export interface ActivityParticipant {
  memberId: string;
  name: string;
  roleOrPosition: string;
  status: 'hadir' | 'izin' | 'sakit' | 'alpa' | 'belum';
  note?: string;
}

export type ActivityCategory =
  | 'Olahraga & Pemuda'
  | 'Sosial & Baksos'
  | 'Keagamaan'
  | 'HUT RI & Nasional'
  | 'Kewirausahaan'
  | 'Seni & Kebudayaan'
  | 'Rapat & Musyawarah'
  | 'Lingkungan Hidup';

export interface ActivityEvent {
  id: string;
  title: string;
  description: string;
  category: ActivityCategory;
  targetDate: string;
  endDate?: string;
  location: string;
  status: 'rencana' | 'berjalan' | 'selesai' | 'dibatalkan';
  allocatedBudget: number;
  picName: string; // Penanggung Jawab
  picPhone?: string;
  participants: ActivityParticipant[];
  createdAt: string;
}

export interface OrgMember {
  id: string;
  name: string;
  nik?: string;
  position: string; // e.g. "Ketua", "Wakil Ketua", "Bendahara 1", "Seksi Olahraga"
  division: 'BPH' | 'Seksi Olahraga' | 'Seksi Humas' | 'Seksi Kerohanian' | 'Seksi Kewirausahaan' | 'Seksi Lingkungan' | 'Seksi Seni & Budaya' | 'Anggota';
  phone: string;
  email?: string;
  avatarUrl?: string;
  joinYear: string;
  status: 'aktif' | 'demisioner' | 'nonaktif';
  orderIndex: number;
}

export interface BudgetSetting {
  fiscalYear: number;
  initialBudget: number; // Anggaran Awal Tahun Berjalan
  notes: string;
  warningThresholdPercent: number; // Default 80
  criticalThresholdPercent: number; // Default 95
  lastUpdated: string;
}

export interface NotificationItem {
  id: string;
  type: 'warning' | 'danger' | 'info' | 'success';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  linkTab?: string;
}
