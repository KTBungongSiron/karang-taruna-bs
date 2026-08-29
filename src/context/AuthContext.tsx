import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserRole, UserProfile } from '../types';
import { auth, googleProvider } from '../firebase/config';
import { 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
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
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  signUpWithEmail: (email: string, pass: string, name: string) => Promise<void>;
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

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentRole, setCurrentRoleState] = useState<UserRole>('ketua');
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(DEFAULT_USERS_BY_ROLE['ketua']);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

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
        // Match user email or assign default role
        const matchedRole: UserRole = user.email?.includes('bendahara') 
          ? 'bendahara' 
          : user.email?.includes('sekretaris') 
            ? 'sekretaris' 
            : 'ketua';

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

  const signInWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Google Sign In Error:', error);
      throw error;
    }
  };

  const signInWithEmail = async (email: string, pass: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, pass);
    } catch (error) {
      console.error('Email Sign In Error:', error);
      throw error;
    }
  };

  const signUpWithEmail = async (email: string, pass: string, name: string) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, pass);
      if (cred.user) {
        setCurrentUser({
          uid: cred.user.uid,
          email: email,
          displayName: name,
          role: 'bendahara',
          positionTitle: 'Pengurus Karang Taruna',
        });
      }
    } catch (error) {
      console.error('Sign Up Error:', error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
      setFirebaseUser(null);
      setCurrentRole('ketua');
      setCurrentUser(DEFAULT_USERS_BY_ROLE['ketua']);
    } catch (error) {
      console.error('Sign Out Error:', error);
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
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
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
