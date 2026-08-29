import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { OrgMember } from '../types';
import { 
  Users, 
  Plus, 
  Phone, 
  Mail, 
  ShieldCheck, 
  Edit3, 
  Trash2, 
  UserCheck, 
  UserX, 
  X,
  FileSpreadsheet,
  Award
} from 'lucide-react';
import { exportAllToExcel } from '../utils/exportExcel';

export const OrganizationView: React.FC = () => {
  const { profile, budget, expenses, cashEntries, activities, members, addMember, updateMember, deleteMember } = useData();
  const { canManageMembers } = useAuth();

  const [selectedDivision, setSelectedDivision] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<OrgMember | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    nik: '',
    position: 'Koordinator Seksi',
    division: 'Seksi Olahraga' as OrgMember['division'],
    phone: '',
    email: '',
    joinYear: '2025',
    status: 'aktif' as 'aktif' | 'demisioner' | 'nonaktif',
    orderIndex: 5,
  });

  const divisions: OrgMember['division'][] = [
    'BPH',
    'Seksi Olahraga',
    'Seksi Humas',
    'Seksi Kerohanian',
    'Seksi Kewirausahaan',
    'Seksi Lingkungan',
    'Seksi Seni & Budaya',
    'Anggota',
  ];

  const filteredMembers = members.filter((m) => {
    if (selectedDivision !== 'all' && m.division !== selectedDivision) return false;
    return true;
  });

  // Organizational Hierarchy Splitting
  const bphMembers = members.filter((m) => m.division === 'BPH');
  const sectionMembers = members.filter((m) => m.division !== 'BPH');

  const handleOpenAdd = () => {
    setEditingMember(null);
    setFormData({
      name: '',
      nik: '',
      position: 'Anggota Pengurus',
      division: 'Seksi Olahraga',
      phone: '',
      email: '',
      joinYear: '2026',
      status: 'aktif',
      orderIndex: members.length + 1,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (m: OrgMember) => {
    setEditingMember(m);
    setFormData({
      name: m.name,
      nik: m.nik || '',
      position: m.position,
      division: m.division,
      phone: m.phone,
      email: m.email || '',
      joinYear: m.joinYear,
      status: m.status,
      orderIndex: m.orderIndex,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.position) return;

    if (editingMember) {
      await updateMember(editingMember.id, {
        name: formData.name,
        nik: formData.nik,
        position: formData.position,
        division: formData.division,
        phone: formData.phone,
        email: formData.email,
        joinYear: formData.joinYear,
        status: formData.status,
        orderIndex: Number(formData.orderIndex) || 1,
      });
    } else {
      await addMember({
        name: formData.name,
        nik: formData.nik,
        position: formData.position,
        division: formData.division,
        phone: formData.phone,
        email: formData.email,
        joinYear: formData.joinYear,
        status: formData.status,
        orderIndex: Number(formData.orderIndex) || 1,
      });
    }

    setIsModalOpen(false);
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
    <div className="space-y-3 pb-8 animate-fadeIn text-slate-200">
      {/* Header */}
      <div className="bg-[#1E293B] p-3.5 rounded-lg border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-sm sm:text-base font-bold text-white tracking-tight">
              Struktur Organisasi & Keanggotaan
            </h1>
            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              {members.length} Pengurus & Anggota
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Bagan kepengurusan dinamis Karang Taruna {profile.name} Periode {profile.period}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canManageMembers && (
            <button
              onClick={handleOpenAdd}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Pengurus / Anggota</span>
            </button>
          )}
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-700 hover:bg-slate-600 text-slate-200 border border-slate-600 font-medium text-xs transition-colors shadow-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Ekspor Roster Excel</span>
          </button>
        </div>
      </div>

      {/* Visual Hierarchy: Badan Pengurus Harian (BPH) */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Award className="w-3.5 h-3.5 text-indigo-400" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Badan Pengurus Harian (BPH)
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {bphMembers.map((m) => (
            <div
              key={m.id}
              className="bg-[#1E293B] p-3 rounded-lg border border-slate-800 shadow-xs relative overflow-hidden flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-indigo-600 text-white uppercase tracking-wider">
                    {m.position}
                  </span>
                  {canManageMembers && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(m)}
                        className="p-1 text-slate-400 hover:text-indigo-400 rounded hover:bg-slate-800"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Hapus pengurus "${m.name}"?`)) {
                            deleteMember(m.id);
                          }
                        }}
                        className="p-1 text-slate-400 hover:text-rose-400 rounded hover:bg-slate-800"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="font-bold text-xs sm:text-sm text-white">{m.name}</h3>
                  {m.nik && <p className="text-[10px] text-slate-500">NIK: {m.nik}</p>}
                </div>

                <div className="text-[11px] space-y-1 text-slate-400 pt-1.5 border-t border-slate-800">
                  <div className="flex items-center gap-1.5 truncate">
                    <Phone className="w-3 h-3 text-slate-500" />
                    <span>{m.phone}</span>
                  </div>
                  {m.email && (
                    <div className="flex items-center gap-1.5 truncate">
                      <Mail className="w-3 h-3 text-slate-500" />
                      <span className="truncate">{m.email}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-2 mt-2 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-500">
                <span>Bergabung: {m.joinYear}</span>
                <span className="text-emerald-400 font-semibold capitalize flex items-center gap-1">
                  <UserCheck className="w-3 h-3" /> {m.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Division Tabs & Members Grid */}
      <div className="space-y-2.5 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-slate-800 pb-2.5">
          <div className="flex items-center gap-2">
            <Users className="w-3.5 h-3.5 text-indigo-400" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Koordinator Seksi & Anggota
            </h2>
          </div>

          {/* Division Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              onClick={() => setSelectedDivision('all')}
              className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap transition-all ${
                selectedDivision === 'all'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-900 border border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              Semua Seksi
            </button>
            {divisions.filter(d => d !== 'BPH').map((div) => (
              <button
                key={div}
                onClick={() => setSelectedDivision(div)}
                className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap transition-all ${
                  selectedDivision === div
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-900 border border-slate-700 text-slate-400 hover:text-slate-200'
                }`}
              >
                {div}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {sectionMembers
            .filter((m) => selectedDivision === 'all' || m.division === selectedDivision)
            .map((m) => (
              <div
                key={m.id}
                className="bg-[#1E293B] p-3 rounded-lg border border-slate-800 shadow-xs flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-medium bg-slate-900 text-slate-400 border border-slate-800">
                        {m.division}
                      </span>
                      <p className="font-bold text-xs sm:text-sm text-white mt-1">
                        {m.name}
                      </p>
                      <p className="text-[11px] text-indigo-400 font-medium">{m.position}</p>
                    </div>

                    {canManageMembers && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEdit(m)}
                          className="p-1 text-slate-400 hover:text-indigo-400 rounded hover:bg-slate-800"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Hapus anggota "${m.name}"?`)) {
                              deleteMember(m.id);
                            }
                          }}
                          className="p-1 text-slate-400 hover:text-rose-400 rounded hover:bg-slate-800"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="text-[11px] space-y-1 text-slate-400 pt-1.5 border-t border-slate-800">
                    <div className="flex items-center gap-1.5 truncate">
                      <Phone className="w-3 h-3 text-slate-500" />
                      <span>{m.phone}</span>
                    </div>
                    {m.email && (
                      <div className="flex items-center gap-1.5 truncate">
                        <Mail className="w-3 h-3 text-slate-500" />
                        <span className="truncate">{m.email}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-2 mt-2 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-500">
                  <span>Angkatan: {m.joinYear}</span>
                  <span className="text-emerald-400 font-semibold capitalize">{m.status}</span>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Add / Edit Member Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fadeIn">
          <div className="bg-[#1E293B] rounded-lg max-w-md w-full overflow-hidden shadow-2xl border border-slate-800">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
              <h3 className="font-bold text-slate-100 text-xs sm:text-sm">
                {editingMember ? 'Edit Data Pengurus' : 'Tambah Pengurus / Anggota'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded text-slate-400 hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-4 space-y-3">
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Dimas Aryasatya"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none placeholder:text-slate-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                    NIK KTP
                  </label>
                  <input
                    type="text"
                    placeholder="3276xxxx..."
                    value={formData.nik}
                    onChange={(e) => setFormData({ ...formData, nik: e.target.value })}
                    className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none placeholder:text-slate-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                    Tahun Bergabung
                  </label>
                  <input
                    type="text"
                    placeholder="2025"
                    value={formData.joinYear}
                    onChange={(e) => setFormData({ ...formData, joinYear: e.target.value })}
                    className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none placeholder:text-slate-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                    Jabatan *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Koordinator Olahraga"
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none placeholder:text-slate-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                    Divisi / Seksi *
                  </label>
                  <select
                    value={formData.division}
                    onChange={(e) => setFormData({ ...formData, division: e.target.value as OrgMember['division'] })}
                    className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
                  >
                    {divisions.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                    No. HP / WA *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="0812-xxxx-xxxx"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none placeholder:text-slate-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
                  >
                    <option value="aktif">Aktif</option>
                    <option value="demisioner">Demisioner</option>
                    <option value="nonaktif">Nonaktif</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                  Email
                </label>
                <input
                  type="email"
                  placeholder="anggota@email.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full text-xs bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none placeholder:text-slate-500"
                />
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
                  {editingMember ? 'Simpan Perubahan' : 'Tambah Anggota'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
