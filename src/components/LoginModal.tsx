import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { 
  X, 
  Mail, 
  Lock, 
  User, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  ShieldCheck, 
  KeyRound, 
  Eye, 
  EyeOff,
  Sparkles
} from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type AuthMode = 'login' | 'register' | 'forgot_password';

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
  const { 
    signInWithEmail, 
    signUpWithEmail, 
    sendPasswordReset, 
    isSigningIn, 
    authError, 
    authSuccess, 
    clearAuthError, 
    clearAuthSuccess 
  } = useAuth();

  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('bendahara');
  const [showPassword, setShowPassword] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAuthError();
    clearAuthSuccess();

    if (mode === 'login') {
      const ok = await signInWithEmail(email, password);
      if (ok) {
        setTimeout(() => {
          onClose();
        }, 1000);
      }
    } else if (mode === 'register') {
      const ok = await signUpWithEmail(email, password, displayName, selectedRole);
      if (ok) {
        setTimeout(() => {
          onClose();
        }, 1200);
      }
    } else if (mode === 'forgot_password') {
      await sendPasswordReset(email);
    }
  };

  const fillQuickDemo = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('taruna12345');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 flex flex-col">
        {/* Modal Top Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">
                {mode === 'login' && 'Masuk Akun Pengurus'}
                {mode === 'register' && 'Daftar Akun Baru'}
                {mode === 'forgot_password' && 'Atur Ulang Kata Sandi'}
              </h3>
              <p className="text-[11px] text-slate-500">Autentikasi Firebase Email & Password</p>
            </div>
          </div>
          <button
            onClick={() => {
              clearAuthError();
              clearAuthSuccess();
              onClose();
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-5 pt-3 pb-1 border-b border-slate-100 flex gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              clearAuthError();
              clearAuthSuccess();
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all text-center ${
              mode === 'login'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/80 shadow-xs'
                : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            Masuk
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('register');
              clearAuthError();
              clearAuthSuccess();
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all text-center ${
              mode === 'register'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/80 shadow-xs'
                : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            Daftar Akun
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          {/* Alerts */}
          {authError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2 animate-fadeIn">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <span>{authError}</span>
              </div>
              <button 
                type="button" 
                onClick={clearAuthError}
                className="text-rose-500 hover:text-rose-700 font-bold"
              >
                ×
              </button>
            </div>
          )}

          {authSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <span>{authSuccess}</span>
              </div>
              <button 
                type="button" 
                onClick={clearAuthSuccess}
                className="text-emerald-600 hover:text-emerald-800 font-bold"
              >
                ×
              </button>
            </div>
          )}

          {/* Full Name for Registration */}
          {mode === 'register' && (
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                Nama Lengkap & Gelar *
              </label>
              <div className="relative">
                <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="Contoh: Bagas Pratama, S.Kom."
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-slate-900 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                />
              </div>
            </div>
          )}

          {/* Email Address */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
              Alamat Email Akun *
            </label>
            <div className="relative">
              <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                placeholder="nama@email.com / karangtaruna@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-slate-900 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
              />
            </div>
          </div>

          {/* Password (for Login & Register) */}
          {mode !== 'forgot_password' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                  Kata Sandi *
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot_password');
                      clearAuthError();
                      clearAuthSuccess();
                    }}
                    className="text-[11px] text-emerald-700 hover:text-emerald-800 font-medium"
                  >
                    Lupa sandi?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Minimal 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-9 py-2.5 text-slate-900 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          )}

          {/* Role Selection for Registration */}
          {mode === 'register' && (
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                Posisi / Jabatan Pengurus *
              </label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-900 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
              >
                <option value="ketua">Ketua Organisasi (Persetujuan & Dokumen)</option>
                <option value="bendahara">Bendahara (Buku Kas & Belanja LPJ)</option>
                <option value="sekretaris">Sekretaris (Agenda & Surat Menyurat)</option>
                <option value="anggota">Anggota / Tim Seksi</option>
              </select>
            </div>
          )}

          {/* Quick email presets */}
          {mode === 'login' && (
            <div className="pt-1">
              <span className="text-[10px] text-slate-400 font-medium block mb-1.5 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" />
                Pilihan Cepat Email Pengurus:
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => fillQuickDemo('karangtarunatpsiron@gmail.com')}
                  className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[10px] font-medium text-slate-700 transition-colors"
                >
                  Ketua (karangtarunatpsiron@gmail.com)
                </button>
                <button
                  type="button"
                  onClick={() => fillQuickDemo('bendahara.tunasbhakti@gmail.com')}
                  className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[10px] font-medium text-slate-700 transition-colors"
                >
                  Bendahara (bendahara.tunasbhakti@gmail.com)
                </button>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSigningIn}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-all shadow-xs active:scale-95 disabled:opacity-50"
            >
              {isSigningIn ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Memproses...</span>
                </>
              ) : (
                <>
                  <span>
                    {mode === 'login' && 'Masuk dengan Email'}
                    {mode === 'register' && 'Buat Akun Email'}
                    {mode === 'forgot_password' && 'Kirim Tautan Atur Ulang'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>

          {/* Forgot Password back link */}
          {mode === 'forgot_password' && (
            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => setMode('login')}
                className="text-xs text-slate-500 hover:text-slate-800 font-medium"
              >
                ← Kembali ke Halaman Masuk
              </button>
            </div>
          )}
        </form>

        {/* Footer Info */}
        <div className="px-5 py-3 bg-slate-50/80 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-500">
          <KeyRound className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>Keamanan kata sandi dilindungi langsung oleh Firebase Authentication.</span>
        </div>
      </div>
    </div>
  );
};
