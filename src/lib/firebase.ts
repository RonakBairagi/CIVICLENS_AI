import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, type Auth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() || '',
};

export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
      !firebaseConfig.apiKey.includes('YOUR_') &&
      firebaseConfig.authDomain &&
      !firebaseConfig.authDomain.includes('YOUR_') &&
      firebaseConfig.projectId &&
      !firebaseConfig.projectId.includes('YOUR_') &&
      firebaseConfig.appId &&
      !firebaseConfig.appId.includes('YOUR_')
  );
}

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let providerInstance: GoogleAuthProvider | null = null;

export function getFirebaseAuth(): {
  auth: Auth | null;
  googleProvider: GoogleAuthProvider | null;
  configured: boolean;
} {
  if (!isFirebaseConfigured()) {
    return { auth: null, googleProvider: null, configured: false };
  }

  try {
    if (!appInstance) {
      appInstance = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
    }
    if (!authInstance) {
      authInstance = getAuth(appInstance);
    }
    if (!providerInstance) {
      providerInstance = new GoogleAuthProvider();
      providerInstance.setCustomParameters({ prompt: 'select_account' });
    }
    return { auth: authInstance, googleProvider: providerInstance, configured: true };
  } catch (err) {
    console.error('[CivicLens Auth] Firebase initialization failed:', err instanceof Error ? err.message : 'unknown');
    return { auth: null, googleProvider: null, configured: false };
  }
}

export function mapFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';

  switch (code) {
    case 'auth/popup-blocked':
      return 'Popup was blocked by the browser. Trying redirect sign-in or allow popups for this site.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Sign-in cancelled before completion.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized in Firebase Authentication. Add it under Firebase Console → Authentication → Settings → Authorized domains.';
    case 'auth/network-request-failed':
      return 'Network error during Google sign-in. Check your connection and retry.';
    case 'auth/operation-not-allowed':
      return 'Google sign-in provider is not enabled yet in Firebase Console → Authentication → Sign-in method.';
    case 'auth/invalid-api-key':
      return 'Firebase API key is invalid. Verify VITE_FIREBASE_API_KEY in your build configuration.';
    default:
      return error instanceof Error ? error.message : 'Unable to complete Google sign-in.';
  }
}
