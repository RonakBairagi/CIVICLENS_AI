import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { getFirebaseAuth, mapFirebaseAuthError } from '../lib/firebase';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  configured: boolean;
  error: string;
  clearError: () => void;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function isMobileViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth < 640;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [{ auth, googleProvider, configured }] = useState(() => getFirebaseAuth());
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(configured);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    // Complete mobile redirect sign-in if returning from Google OAuth
    getRedirectResult(auth).catch((err) => {
      setError(mapFirebaseAuthError(err));
    });

    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => {
        setUser(firebaseUser);
        setLoading(false);
      },
      (err) => {
        setError(mapFirebaseAuthError(err));
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [auth]);

  const signInWithGoogle = async () => {
    setError('');
    if (!auth || !googleProvider) {
      setError(
        'Firebase Google sign-in is not configured yet. Add VITE_FIREBASE_* web app variables in .env / Cloudflare build settings and enable Google in Firebase Console.'
      );
      return;
    }

    try {
      if (isMobileViewport()) {
        await signInWithRedirect(auth, googleProvider);
        return;
      }
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code || '')
          : '';
      if (code === 'auth/popup-blocked') {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectErr) {
          setError(mapFirebaseAuthError(redirectErr));
          return;
        }
      }
      setError(mapFirebaseAuthError(err));
    }
  };

  const signOut = async () => {
    setError('');
    if (!auth) return;
    try {
      await firebaseSignOut(auth);
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        configured,
        error,
        clearError: () => setError(''),
        signInWithGoogle,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
