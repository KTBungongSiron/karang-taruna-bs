import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserRole, UserProfile } from '../types';
import { auth } from '../firebase/config';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendPasswordResetEmail,
  updateProfile,
  signOut as firebaseSignOut, 
  onAuthStateChanged,
  User 
} from 'firebase/auth';

interface AuthContextType {
  currentUser: UserProfile | null;
  firebaseUser: User | null;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  loading: boolean;
  isSigningIn: boolean;
  authError: string | null;
  authSuccess: string | null;
  clearAuthError: () => void;
  clearAuthSuccess: () => void;
  signInWithEmail: (email: string, pass: string) => Promise<boolean>;
  signUpWithEmail: (email: string, pass: string, name: string, assignedRole?: UserRole) => Promise<boolean>;
  sendPasswordReset: (email: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  canEditFinance: boolean;
  canApproveExpenses: boolean;
  canManageActivities: boolean;
  canManageMembers: boolean;
  canEditSettings: boolean;
}

const DEFAULT_USERS_BY_ROLE: Record<UserRole, UserProfile> = {
  ketua: {
    uid: 'user-ketua',
    email: 'karangtarunatpsiron@gmail.com',
    displayName: 'M. Rizky Pratama, S.Kom.',
    role: 'ketua',
    positionTitle: 'Ketua Karang Taruna',
    phoneNumber: '0812-9876-5432',
  },
  bendahara: {
    uid: 'user-bendahara',
    email: 'bendahara.tunasbhakti@gmail.com',
    displayName: 'Anisa Nur Rahmawati, S.Ak.',
    role: 'bendahara',
    positionTitle: 'Bendahara Umum',
    phoneNumber: '0857-4433-2211',
  },
  sekretaris: {
    uid: 'user-sekretaris',
    email: 'sekretaris.tunasbhakti@gmail.com',
    displayName: 'Fajar Kurniawan',
    role: 'sekretaris',
    positionTitle: 'Sekretaris Umum',
    phoneNumber: '0815-9988-7766',
  },
  anggota: {
    uid: 'user-anggota',
    email: 'anggota.pemuda@gmail.com',
    displayName: 'Dimas Aryasatya (Anggota)',
    role: 'anggota',
    positionTitle: 'Anggota Aktif',
    phoneNumber: '0812-8877-6655',
  },
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Friendly helper for Firebase Auth Error translation to Bahasa Indonesia
export const formatAuthErrorMessage = (error: any): string => {
  const code = error?.code || '';
  switch (code) {
    case 'auth/user-not-found':
      return 'Akun dengan email ini belum terdaftar.';
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Email atau kata sandi tidak cocok. Silakan periksa kembali.';
    case 'auth/email-already-in-use':
      return 'Email ini sudah digunakan oleh akun lain.';
    case 'auth/weak-password':
      return 'Kata sandi terlalu pendek. Gunakan minimal 6 karakter.';
    case 'auth/invalid-email':
      return 'Format alamat email tidak valid.';
    case 'auth/operation-not-allowed':
      return 'Metode Login Email/Password belum diaktifkan di Firebase Console. Harap aktifkan "Email/Password" di tab Firebase Authentication.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan gagal. Silakan coba lagi beberapa saat lagi.';
    case 'auth/network-request-failed':
      return 'Gagal terhubung ke jaringan. Periksa koneksi internet Anda.';
    default:
      return error?.message || 'Terjadi kendala autentikasi. Silakan coba lagi.';
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentRole, setCurrentRoleState] = useState<UserRole>('ketua');
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(DEFAULT_USERS_BY_ROLE['ketua']);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);

  const clearAuthError = () => setAuthError(null);
  const clearAuthSuccess = () => setAuthSuccess(null);

  // Sync role changes
  const setCurrentRole = (newRole: UserRole) => {
    setCurrentRoleState(newRole);
    if (firebaseUser) {
      setCurrentUser({
        uid: firebaseUser.uid,
        email: firebaseUser.email || `${newRole}@karangtaruna.org`,
        displayName: firebaseUser.displayName || DEFAULT_USERS_BY_ROLE[newRole].displayName,
        photoURL: firebaseUser.photoURL || undefined,
        role: newRole,
        positionTitle: DEFAULT_USERS_BY_ROLE[newRole].positionTitle,
      });
    } else {
      setCurrentUser(DEFAULT_USERS_BY_ROLE[newRole]);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      if (user) {
        // Determine role from email keywords or defaults
        const emailLower = (user.email || '').toLowerCase();
        let matchedRole: UserRole = 'anggota';
        if (emailLower.includes('ketua') || emailLower === 'karangtarunatpsiron@gmail.com') {
          matchedRole = 'ketua';
        } else if (emailLower.includes('bendahara')) {
          matchedRole = 'bendahara';
        } else if (emailLower.includes('sekretaris')) {
          matchedRole = 'sekretaris';
        } else {
          matchedRole = 'anggota';
        }

        setCurrentRoleState(matchedRole);
        setCurrentUser({
          uid: user.uid,
          email: user.email || '',
          displayName: user.displayName || user.email?.split('@')[0] || 'Pengurus Karang Taruna',
          photoURL: user.photoURL || undefined,
          role: matchedRole,
          positionTitle: DEFAULT_USERS_BY_ROLE[matchedRole].positionTitle,
        });
      } else {
        // Fallback to active demo role for seamless exploration
        setCurrentUser(DEFAULT_USERS_BY_ROLE[currentRole]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithEmail = async (email: string, pass: string): Promise<boolean> => {
    if (isSigningIn) return false;
    setIsSigningIn(true);
    setAuthError(null);
    setAuthSuccess(null);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), pass);
      setAuthSuccess(`Selamat datang kembali, ${cred.user.displayName || cred.user.email}!`);
      return true;
    } catch (error: any) {
      console.warn('Email Sign In:', error?.message || error);
      setAuthError(formatAuthErrorMessage(error));
      return false;
    } finally {
      setIsSigningIn(false);
    }
  };

  const signUpWithEmail = async (email: string, pass: string, name: string, assignedRole: UserRole = 'anggota'): Promise<boolean> => {
    if (isSigningIn) return false;
    setIsSigningIn(true);
    setAuthError(null);
    setAuthSuccess(null);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), pass);
      if (cred.user) {
        await updateProfile(cred.user, { displayName: name.trim() });
        setCurrentRoleState(assignedRole);
        setCurrentUser({
          uid: cred.user.uid,
          email: cred.user.email || email,
          displayName: name.trim(),
          role: assignedRole,
          positionTitle: DEFAULT_USERS_BY_ROLE[assignedRole].positionTitle,
        });
        setAuthSuccess(`Akun berhasil dibuat! Selamat datang, ${name.trim()}.`);
      }
      return true;
    } catch (error: any) {
      console.warn('Sign Up with Email:', error?.message || error);
      setAuthError(formatAuthErrorMessage(error));
      return false;
    } finally {
      setIsSigningIn(false);
    }
  };

  const sendPasswordReset = async (email: string): Promise<boolean> => {
    if (!email.trim()) {
      setAuthError('Silakan masukkan alamat email Anda terlebih dahulu.');
      return false;
    }
    setAuthError(null);
    setAuthSuccess(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setAuthSuccess('Tautan atur ulang kata sandi telah dikirim ke email Anda. Silakan periksa kotak masuk/spam.');
      return true;
    } catch (error: any) {
      console.warn('Password Reset:', error?.message || error);
      setAuthError(formatAuthErrorMessage(error));
      return false;
    }
  };

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
      setFirebaseUser(null);
      setCurrentRole('ketua');
      setCurrentUser(DEFAULT_USERS_BY_ROLE['ketua']);
      setAuthSuccess('Anda telah keluar dari akun.');
    } catch (error) {
      console.warn('Sign Out:', error);
    }
  };

  // RBAC Permission Gates
  const canEditFinance = currentRole === 'ketua' || currentRole === 'bendahara';
  const canApproveExpenses = currentRole === 'ketua';
  const canManageActivities = currentRole === 'ketua' || currentRole === 'sekretaris' || currentRole === 'bendahara';
  const canManageMembers = currentRole === 'ketua' || currentRole === 'sekretaris';
  const canEditSettings = currentRole === 'ketua' || currentRole === 'bendahara';

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        firebaseUser,
        currentRole,
        setCurrentRole,
        loading,
        isSigningIn,
        authError,
        authSuccess,
        clearAuthError,
        clearAuthSuccess,
        signInWithEmail,
        signUpWithEmail,
        sendPasswordReset,
        signOut,
        canEditFinance,
        canApproveExpenses,
        canManageActivities,
        canManageMembers,
        canEditSettings,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

