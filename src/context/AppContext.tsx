import {
  User as FirebaseUser,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { auth, googleProvider } from '../firebase/config';
import {
  fetchCloudFavorites,
  setCloudFavorite,
  syncUserProfile,
} from '../firebase/service';
import { MockUser, ToastMessage } from '../types/design';
import { createId } from '../utils/bangla';
import {
  loadFavorites,
  loadTheme,
  saveFavorites,
  saveTheme,
} from '../utils/storage';

interface AuthUser extends MockUser {
  photoURL?: string | null;
}

interface AppContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  favorites: string[];
  toggleFavorite: (templateId: string) => void;
  isFavorite: (templateId: string) => boolean;
  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  user: AuthUser | null;
  authReady: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

function mapFirebaseUser(fbUser: FirebaseUser): AuthUser {
  const providerId = fbUser.providerData[0]?.providerId || 'password';
  const name = fbUser.displayName || fbUser.email?.split('@')[0] || 'ব্যবহারকারী';
  return {
    id: fbUser.uid,
    name,
    email: fbUser.email || '',
    avatarInitials: name.trim().charAt(0).toUpperCase() || 'ব',
    provider: providerId.includes('google') ? 'google' : 'email',
    photoURL: fbUser.photoURL,
  };
}

function getFriendlyAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  if (code === 'auth/popup-closed-by-user') return 'লগইন উইন্ডো বন্ধ করা হয়েছে।';
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।';
  }
  if (code === 'auth/email-already-in-use') return 'এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট তৈরি করা হয়েছে।';
  if (code === 'auth/weak-password') return 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।';
  if (code === 'auth/invalid-email') return 'সঠিক ইমেইল ঠিকানা লিখুন।';
  if (code === 'auth/operation-not-allowed') {
    return 'Firebase Console থেকে Email/Password লগইন চালু করুন অথবা এখন Google দিয়ে লগইন করুন।';
  }
  if (code === 'auth/network-request-failed') return 'ইন্টারনেট সংযোগ পরীক্ষা করুন।';
  return 'লগইন করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।';
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());
  const [favorites, setFavorites] = useState<string[]>(() => loadFavorites());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const showToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = createId('toast');
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Auth Readiness Gate + cloud favorites sync
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const mapped = mapFirebaseUser(fbUser);
        setUser(mapped);
        setAuthReady(true);
        try {
          await syncUserProfile(fbUser, mapped.provider, mapped.name);
          const cloudFavs = await fetchCloudFavorites(fbUser.uid);
          if (cloudFavs.length > 0) {
            setFavorites((prev) => {
              const merged = Array.from(new Set([...prev, ...cloudFavs]));
              saveFavorites(merged);
              return merged;
            });
          }
        } catch {
          // Keep local UX functional even if offline or restricted
        }
      } else {
        setUser(null);
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  const toggleFavorite = useCallback(
    (templateId: string) => {
      setFavorites((prev) => {
        const exists = prev.includes(templateId);
        const next = exists ? prev.filter((id) => id !== templateId) : [...prev, templateId];
        saveFavorites(next);
        if (user) {
          void setCloudFavorite(user.id, templateId, !exists).catch(() => {
            // Keep UI responsive
          });
        }
        showToast(
          exists ? 'পছন্দের তালিকা থেকে সরানো হয়েছে' : 'পছন্দের তালিকায় যোগ করা হয়েছে',
          'info'
        );
        return next;
      });
    },
    [showToast, user]
  );

  const isFavorite = useCallback((templateId: string) => favorites.includes(templateId), [favorites]);

  const signInWithGoogle = useCallback(async () => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await syncUserProfile(cred.user, 'google');
      showToast(`স্বাগতম, ${cred.user.displayName || 'ব্যবহারকারী'}!`, 'success');
    } catch (err) {
      showToast(getFriendlyAuthError(err), 'error');
      throw err;
    }
  }, [showToast]);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      try {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        await syncUserProfile(cred.user, 'email');
        showToast(`স্বাগতম, ${cred.user.displayName || 'ব্যবহারকারী'}!`, 'success');
      } catch (err) {
        showToast(getFriendlyAuthError(err), 'error');
        throw err;
      }
    },
    [showToast]
  );

  const registerWithEmail = useCallback(
    async (name: string, email: string, password: string) => {
      try {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        const cleanName = name.trim().slice(0, 120);
        if (cleanName) {
          await updateProfile(cred.user, { displayName: cleanName });
        }
        await syncUserProfile(cred.user, 'email', cleanName);
        setUser(mapFirebaseUser(cred.user));
        showToast(`অ্যাকাউন্ট তৈরি হয়েছে! স্বাগতম, ${cleanName}`, 'success');
      } catch (err) {
        showToast(getFriendlyAuthError(err), 'error');
        throw err;
      }
    },
    [showToast]
  );

  const logout = useCallback(async () => {
    try {
      await signOut(auth);
      showToast('সফলভাবে লগআউট হয়েছে', 'info');
    } catch {
      showToast('লগআউট করতে সমস্যা হয়েছে', 'error');
    }
  }, [showToast]);

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        favorites,
        toggleFavorite,
        isFavorite,
        toasts,
        showToast,
        dismissToast,
        user,
        authReady,
        signInWithGoogle,
        signInWithEmail,
        registerWithEmail,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
