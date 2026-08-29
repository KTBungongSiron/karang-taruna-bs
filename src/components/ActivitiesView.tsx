import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { ActivityEvent, ActivityCategory, ActivityParticipant } from '../types';
import { formatRupiah, formatDateId, exportLpjToPdf } from '../utils/exportPdf';
import { 
  CalendarDays, 
  Plus, 
  MapPin, 
  User, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  FileDown, 
  Users, 
  Edit3, 
  Trash2, 
  ChevronRight, 
  Tag, 
  X,
  Phone,
  Check,
  XCircle,
  HelpCircle
} from 'lucide-react';

export const ActivitiesView: React.FC = () => {
  const { 
    profile, 
    budget, 
    activities, 
    expenses, 
    members, 
    addActivity, 
    updateActivity, 
    deleteActivity, 
    updateParticipantStatus 
  } = useData();

  const { canManageActivities } = useAuth();

  // Filters & State
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  // Attendance Tracker Modal
  const [activeAttendanceActivity, setActiveAttendanceActivity] = useState<ActivityEvent | null>(null);

  // Add / Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<ActivityEvent | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Olahraga & Pemuda' as ActivityCategory,
    targetDate: new Date().toISOString().split('T')[0],
    endDate: '',
    location: '',
    status: 'rencana' as 'rencana' | 'berjalan' | 'selesai' | 'dibatalkan',
    allocatedBudget: '',
    picName: '',
    picPhone: '',
  });

  const categories: ActivityCategory[] = [
    'Olahraga & Pemuda',
    'Sosial & Baksos',
    'Keagamaan',
    'HUT RI & Nasional',
    'Kewirausahaan',
    'Seni & Kebudayaan',
    'Rapat & Musyawarah',
    'Lingkungan Hidup',
  ];

  const filteredActivities = activities.filter((act) => {
    if (selectedCategory !== 'all' && act.category !== selectedCategory) return false;
    if (selectedStatus !== 'all' && act.status !== selectedStatus) return false;
    return true;
  });

  const handleOpenAddModal = () => {
    setEditingActivity(null);
    setFormData({
      title: '',
      description: '',
      category: 'Olahraga & Pemuda',
      targetDate: new Date().toISOString().split('T')[0],
      endDate: '',
      location: 'Balai Warga / Lapangan RW 05',
      status: 'rencana',
      allocatedBudget: '',
      picName: profile.ketuaName || '',
      picPhone: profile.phone || '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (act: ActivityEvent) => {
    setEditingActivity(act);
    setFormData({
      title: act.title,
      description: act.description,
      category: act.category,
      targetDate: act.targetDate,
      endDate: act.endDate || '',
      location: act.location,
      status: act.status,
      allocatedBudget: act.allocatedBudget.toString(),
      picName: act.picName,
      picPhone: act.picPhone || '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.targetDate) return;

    const numAllocated = parseFloat(formData.allocatedBudget.replace(/[^0-9]/g, '')) || 0;

    if (editingActivity) {
      await updateActivity(editingActivity.id, {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        targetDate: formData.targetDate,
        endDate: formData.endDate || undefined,
        location: formData.location,
        status: formData.status,
        allocatedBudget: numAllocated,
        picName: formData.picName,
        picPhone: formData.picPhone,
      });
    } else {
      // Seed default participants from active members
      const defaultParticipants: ActivityParticipant[] = members.map((m) => ({
        memberId: m.id,
        name: m.name,
        roleOrPosition: m.position,
        status: 'belum',
      }));

      await addActivity({
        title: formData.title,
        description: formData.description,
        category: formData.category,
        targetDate: formData.targetDate,
        endDate: formData.endDate || undefined,
        location: formData.location,
        status: formData.status,
        allocatedBudget: numAllocated,
        picName: formData.picName,
        picPhone: formData.picPhone,
        participants: defaultParticipants,
      });
    }

    setIsModalOpen(false);
  };

  const handleExportEventLpj = (act: ActivityEvent) => {
    const actExpenses = expenses.filter((e) => e.activityId === act.id);
    exportLpjToPdf({
      profile,
      budget,
      expenses: actExpenses,
      activity: act,
      reportTitle: `LAPORAN PERTANGGUNGJAWABAN (LPJ) KEUANGAN KEGIATAN`,
      periodText: `Kegiatan: ${act.title} | Tanggal: ${formatDateId(act.targetDate)}`,
    });
  };

  return (
    <div className="space-y-3 pb-8 animate-fadeIn text-slate-200">
      {/* Header */}
      <div className="bg-[#1E293B] p-3.5 rounded-lg border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-sm sm:text-base font-bold text-white tracking-tight">
              Agenda & Kegiatan Tahun Berjalan
            </h1>
            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              {activities.length} Kegiatan
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Penjadwalan program kerja, pemantauan realisasi anggaran per kegiatan, dan rekapitulasi partisipasi anggota
          </p>
        </div>

        {canManageActivities && (
          <button
            onClick={handleOpenAddModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs transition-colors shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Kegiatan Baru</span>
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="bg-[#1E293B] p-2.5 rounded-lg border border-slate-800 shadow-xs flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Kategori:</span>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
          >
            <option value="all">Semua Kategori</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Status:</span>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
          >
            <option value="all">Semua Status</option>
            <option value="berjalan">Berjalan</option>
            <option value="rencana">Rencana</option>
            <option value="selesai">Selesai</option>
            <option value="dibatalkan">Dibatalkan</option>
          </select>
        </div>
      </div>

      {/* Activities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filteredActivities.map((act) => {
          const actExpenses = expenses.filter((e) => e.activityId === act.id);
          const spent = actExpenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
          const allocated = act.allocatedBudget || 0;
          const percent = allocated > 0 ? Math.min(100, Math.round((spent / allocated) * 100)) : 0;
          const isOver = spent > allocated;

          const presentCount = act.participants ? act.participants.filter((p) => p.status === 'hadir').length : 0;
          const totalParticipants = act.participants?.length || 0;

          return (
            <div
              key={act.id}
              className="bg-[#1E293B] rounded-lg border border-slate-800 shadow-xs overflow-hidden flex flex-col justify-between"
            >
              <div className="p-3.5 space-y-3">
                {/* Header Badge & Actions */}
                <div className="flex items-start justify-between gap-2">
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-800 text-indigo-300 border border-slate-700">
                    {act.category}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                      act.status === 'selesai'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : act.status === 'berjalan'
                          ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}>
                      {act.status.toUpperCase()}
                    </span>
                    {canManageActivities && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEditModal(act)}
                          className="p-1 text-slate-400 hover:text-indigo-400 rounded hover:bg-slate-800"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Hapus kegiatan "${act.title}"?`)) {
                              deleteActivity(act.id);
                            }
                          }}
                          className="p-1 text-slate-400 hover:text-rose-400 rounded hover:bg-slate-800"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Title & Description */}
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-white leading-snug">
                    {act.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5 leading-relaxed line-clamp-2">
                    {act.description}
                  </p>
                </div>

                {/* Metadata List */}
                <div className="grid grid-cols-2 gap-1.5 text-xs text-slate-300 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
                  <div className="flex items-center gap-1.5 truncate">
                    <CalendarDays className="w-3 h-3 text-slate-500 shrink-0" />
                    <span className="truncate text-[11px] font-mono text-slate-400">{formatDateId(act.targetDate)}</span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate">
                    <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                    <span className="truncate text-[11px] text-slate-300">{act.location}</span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate">
                    <User className="w-3 h-3 text-slate-500 shrink-0" />
                    <span className="truncate text-[11px] text-slate-400">PIC: {act.picName}</span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate">
                    <Users className="w-3 h-3 text-slate-500 shrink-0" />
                    <span className="text-[11px] text-slate-400">Hadir: <strong className="text-slate-200">{presentCount}</strong></span>
                  </div>
                </div>

                {/* Budget Progress Bar */}
                <div className="space-y-1 pt-0.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Realisasi LPJ Kegiatan:</span>
                    <span className={`font-mono font-bold ${isOver ? 'text-rose-400' : 'text-slate-200'}`}>
                      {formatRupiah(spent)} ({percent}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isOver ? 'bg-rose-500' : percent >= 80 ? 'bg-amber-500' : 'bg-indigo-500'
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                    <span>Pagu: {formatRupiah(allocated)}</span>
                    <span className={allocated - spent >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                      Sisa: {formatRupiah(allocated - spent)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom Action Bar */}
              <div className="px-3.5 py-2.5 bg-slate-900/60 border-t border-slate-800 flex items-center justify-between gap-2">
                <button
                  onClick={() => setActiveAttendanceActivity(act)}
                  className="flex items-center gap-1 text-xs font-medium text-indigo-400 hover:underline"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Daftar Hadir ({presentCount}/{totalParticipants})</span>
                </button>

                <button
                  onClick={() => handleExportEventLpj(act)}
                  className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded bg-slate-700 hover:bg-slate-600 text-slate-200 border border-slate-600 transition-colors"
                  title="Unduh Lembar LPJ Kegiatan Khusus Ini"
                >
                  <FileDown className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Cetak LPJ PDF</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Attendance & Participant Roster Modal */}
      {activeAttendanceActivity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fadeIn">
          <div className="bg-[#1E293B] rounded-lg max-w-xl w-full overflow-hidden shadow-2xl border border-slate-800 flex flex-col max-h-[90vh]">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
              <div>
                <h3 className="font-bold text-slate-100 text-xs sm:text-sm">
                  Daftar Hadir & Partisipasi Anggota
                </h3>
                <p className="text-[11px] text-slate-400">{activeAttendanceActivity.title}</p>
              </div>
              <button
                onClick={() => setActiveAttendanceActivity(null)}
                className="p-1 rounded text-slate-400 hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-3">
              <div className="text-xs text-slate-400 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                Pilih status kehadiran anggota pada kegiatan ini (Hadir, Izin, Sakit, Alpa). Data tersinkronisasi otomatis.
              </div>

              <div className="divide-y divide-slate-800 border border-slate-800 rounded-lg overflow-hidden">
                {members.map((mem) => {
                  const part = activeAttendanceActivity.participants?.find((p) => p.memberId === mem.id);
                  const currentStatus = part?.status || 'belum';

                  return (
                    <div
                      key={mem.id}
                      className="p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-800/40"
                    >
                      <div>
                        <p className="font-medium text-xs text-slate-200">{mem.name}</p>
                        <p className="text-[10px] text-slate-500">{mem.position} • {mem.division}</p>
                      </div>

                      {/* Status Toggle Buttons */}
                      <div className="flex items-center gap-1">
                        {(['hadir', 'izin', 'sakit', 'alpa'] as const).map((st) => (
                          <button
                            key={st}
                            onClick={() =>
                              updateParticipantStatus(activeAttendanceActivity.id, mem.id, st)
                            }
                            className={`px-2 py-0.5 rounded text-[10px] font-medium capitalize transition-all ${
                              currentStatus === st
                                ? st === 'hadir'
                                  ? 'bg-emerald-600 text-white'
                                  : st === 'izin'
                                    ? 'bg-indigo-600 text-white'
                                    : st === 'sakit'
                                      ? 'bg-amber-600 text-white'
                                      : 'bg-rose-600 text-white'
                                : 'bg-slate-900 border border-slate-700 text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="px-4 py-2.5 border-t border-slate-800 bg-slate-900/50 flex justify-end">
              <button
                onClick={() => setActiveAttendanceActivity(null)}
                className="px-3.5 py-1.5 text-xs font-medium rounded bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Activity Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fadeIn">
          <div className="bg-[#1E293B] rounded-lg max-w-lg w-full overflow-hidden shadow-2xl border border-slate-800 flex flex-col max-h-[90vh]">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
              <h3 className="font-bold text-slate-100 text-xs sm:text-sm">
                {editingActivity ? 'Edit Kegiatan' : 'Jadwalkan Kegiatan Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded text-slate-400 hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-4 overflow-y-auto space-y-3">
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                  Nama Kegiatan / Program Kerja *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Turnamen Voli Pemuda Antar RW"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none placeholder:text-slate-500"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                  Kategori Kegiatan *
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as ActivityCategory })}
                  className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                  Deskripsi Kegiatan
                </label>
                <textarea
                  rows={2}
                  placeholder="Jelaskan tujuan dan rangkaian kegiatan secara singkat"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none resize-none placeholder:text-slate-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                    Tanggal Pelaksanaan *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.targetDate}
                    onChange={(e) => setFormData({ ...formData, targetDate: e.target.value })}
                    className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                    Lokasi Kegiatan
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Lapangan Utama RW 05"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none placeholder:text-slate-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                    Alokasi Anggaran (Rp) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Contoh: 7500000"
                    value={formData.allocatedBudget}
                    onChange={(e) => setFormData({ ...formData, allocatedBudget: e.target.value })}
                    className="w-full text-xs font-mono font-bold bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 focus:ring-1 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                    Status Kegiatan
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
                  >
                    <option value="rencana">Rencana</option>
                    <option value="berjalan">Berjalan</option>
                    <option value="selesai">Selesai</option>
                    <option value="dibatalkan">Dibatalkan</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                    Penanggung Jawab (PIC)
                  </label>
                  <input
                    type="text"
                    placeholder="Nama PIC Kegiatan"
                    value={formData.picName}
                    onChange={(e) => setFormData({ ...formData, picName: e.target.value })}
                    className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none placeholder:text-slate-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                    No. HP / WA PIC
                  </label>
                  <input
                    type="text"
                    placeholder="0812-xxxx-xxxx"
                    value={formData.picPhone}
                    onChange={(e) => setFormData({ ...formData, picPhone: e.target.value })}
                    className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none placeholder:text-slate-500"
                  />
                </div>
              </div>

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
                  className="px-4 py-1.5 text-xs font-medium rounded bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs"
                >
                  {editingActivity ? 'Simpan Perubahan' : 'Jadwalkan Kegiatan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
