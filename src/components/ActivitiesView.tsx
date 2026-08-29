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
    <div className="space-y-5 pb-8 animate-fadeIn text-slate-800">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              Agenda & Kegiatan Organisasi
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
              {activities.length} Kegiatan
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Penjadwalan program kerja, pemantauan realisasi anggaran per kegiatan, dan rekapitulasi partisipasi anggota
          </p>
        </div>

        {canManageActivities && (
          <button
            onClick={handleOpenAddModal}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-all shadow-xs active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Kegiatan Baru</span>
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Kategori:</span>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
          >
            <option value="all">Semua Kategori</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Status:</span>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col justify-between"
            >
              <div className="p-5 space-y-3.5">
                {/* Header Badge & Actions */}
                <div className="flex items-start justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                    {act.category}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      act.status === 'selesai'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : act.status === 'berjalan'
                          ? 'bg-teal-50 text-teal-800 border-teal-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}>
                      {act.status.toUpperCase()}
                    </span>
                    {canManageActivities && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEditModal(act)}
                          className="p-1.5 text-slate-400 hover:text-emerald-700 rounded-lg hover:bg-slate-100 transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Hapus kegiatan "${act.title}"?`)) {
                              deleteActivity(act.id);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Title & Description */}
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                    {act.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed line-clamp-2">
                    {act.description}
                  </p>
                </div>

                {/* Metadata List */}
                <div className="grid grid-cols-2 gap-2 text-xs text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-1.5 truncate">
                    <CalendarDays className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate text-[11px] font-mono text-slate-600">{formatDateId(act.targetDate)}</span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate text-[11px] text-slate-700">{act.location}</span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate">
                    <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate text-[11px] text-slate-600">PIC: {act.picName}</span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate">
                    <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="text-[11px] text-slate-600">Hadir: <strong className="text-slate-900">{presentCount}</strong></span>
                  </div>
                </div>

                {/* Budget Progress Bar */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Realisasi LPJ:</span>
                    <span className={`font-mono font-bold ${isOver ? 'text-rose-600' : 'text-slate-800'}`}>
                      {formatRupiah(spent)} ({percent}%)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isOver ? 'bg-rose-500' : percent >= 80 ? 'bg-amber-500' : 'bg-emerald-600'
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                    <span>Pagu: {formatRupiah(allocated)}</span>
                    <span className={allocated - spent >= 0 ? 'text-emerald-700 font-semibold' : 'text-rose-600 font-semibold'}>
                      Sisa: {formatRupiah(allocated - spent)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom Action Bar */}
              <div className="px-5 py-3.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => setActiveAttendanceActivity(act)}
                  className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-900"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Daftar Hadir ({presentCount}/{totalParticipants})</span>
                </button>

                <button
                  onClick={() => handleExportEventLpj(act)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 shadow-2xs transition-colors"
                  title="Unduh Lembar LPJ Kegiatan Khusus Ini"
                >
                  <FileDown className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Cetak LPJ PDF</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Attendance & Participant Roster Modal */}
      {activeAttendanceActivity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[90vh]">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Daftar Hadir & Partisipasi Anggota
                </h3>
                <p className="text-[11px] text-slate-500">{activeAttendanceActivity.title}</p>
              </div>
              <button
                onClick={() => setActiveAttendanceActivity(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-3.5">
              <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200">
                Pilih status kehadiran anggota pada kegiatan ini (Hadir, Izin, Sakit, Alpa). Data tersinkronisasi otomatis.
              </div>

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                {members.map((mem) => {
                  const part = activeAttendanceActivity.participants?.find((p) => p.memberId === mem.id);
                  const currentStatus = part?.status || 'belum';

                  return (
                    <div
                      key={mem.id}
                      className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/60"
                    >
                      <div>
                        <p className="font-semibold text-xs text-slate-900">{mem.name}</p>
                        <p className="text-[10px] text-slate-400">{mem.position} • {mem.division}</p>
                      </div>

                      {/* Status Toggle Buttons */}
                      <div className="flex items-center gap-1">
                        {(['hadir', 'izin', 'sakit', 'alpa'] as const).map((st) => (
                          <button
                            key={st}
                            onClick={() =>
                              updateParticipantStatus(activeAttendanceActivity.id, mem.id, st)
                            }
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold capitalize transition-all ${
                              currentStatus === st
                                ? st === 'hadir'
                                  ? 'bg-emerald-600 text-white shadow-2xs'
                                  : st === 'izin'
                                    ? 'bg-teal-600 text-white shadow-2xs'
                                    : st === 'sakit'
                                      ? 'bg-amber-600 text-white shadow-2xs'
                                      : 'bg-rose-600 text-white shadow-2xs'
                                : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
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

            <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/70 flex justify-end">
              <button
                onClick={() => setActiveAttendanceActivity(null)}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-xs active:scale-95"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Activity Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[90vh]">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <h3 className="font-bold text-slate-900 text-sm">
                {editingActivity ? 'Edit Kegiatan' : 'Jadwalkan Kegiatan Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-3.5 text-slate-800">
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                  Nama Kegiatan / Program Kerja *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Turnamen Voli Pemuda Antar RW"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                  Kategori Kegiatan *
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as ActivityCategory })}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                  Deskripsi Kegiatan
                </label>
                <textarea
                  rows={2}
                  placeholder="Jelaskan tujuan dan rangkaian kegiatan secara singkat"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none resize-none placeholder:text-slate-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                    Tanggal Pelaksanaan *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.targetDate}
                    onChange={(e) => setFormData({ ...formData, targetDate: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                    Lokasi Kegiatan
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Lapangan Utama RW 05"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                    Alokasi Anggaran (Rp) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Contoh: 7500000"
                    value={formData.allocatedBudget}
                    onChange={(e) => setFormData({ ...formData, allocatedBudget: e.target.value })}
                    className="w-full text-xs font-mono font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                    Status Kegiatan
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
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
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                    Penanggung Jawab (PIC)
                  </label>
                  <input
                    type="text"
                    placeholder="Nama PIC Kegiatan"
                    value={formData.picName}
                    onChange={(e) => setFormData({ ...formData, picName: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                    No. HP / WA PIC
                  </label>
                  <input
                    type="text"
                    placeholder="0812-xxxx-xxxx"
                    value={formData.picPhone}
                    onChange={(e) => setFormData({ ...formData, picPhone: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs active:scale-95"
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
