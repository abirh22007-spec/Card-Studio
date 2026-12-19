import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { DesignDocument } from '../types/design';
import { OperationType, db, handleFirestoreError } from './config';

export interface CloudDesignMeta {
  id: string;
  ownerId: string;
  title: string;
  category: string;
  width: number;
  height: number;
  templateId?: string;
  elementCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 100);
  return cleaned || `id_${Date.now()}`;
}

/** Creates or updates the signed-in user's private profile in Firestore */
export async function syncUserProfile(
  fbUser: User,
  provider: 'google' | 'email',
  overrideName?: string
): Promise<void> {
  const uid = fbUser.uid;
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  const displayName = (overrideName || fbUser.displayName || fbUser.email?.split('@')[0] || 'ব্যবহারকারী')
    .trim()
    .slice(0, 120);
  const email = (fbUser.email || '').trim().slice(0, 200);
  const photoURL = (fbUser.photoURL || '').slice(0, 600);

  if (!email) return;

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const payload: Record<string, unknown> = {
        uid,
        displayName,
        email,
        provider,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (photoURL) payload.photoURL = photoURL;
      await setDoc(ref, payload);
    } else {
      const updates: Record<string, unknown> = {
        displayName,
        email,
        provider,
        updatedAt: serverTimestamp(),
      };
      if (photoURL) updates.photoURL = photoURL;
      await updateDoc(ref, updates);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchCloudFavorites(uid: string): Promise<string[]> {
  const path = `users/${uid}/favorites`;
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function setCloudFavorite(
  uid: string,
  templateId: string,
  isFav: boolean
): Promise<void> {
  const safeId = sanitizeId(templateId);
  if (!VALID_ID_REGEX.test(safeId)) return;
  const path = `users/${uid}/favorites/${safeId}`;
  const ref = doc(db, 'users', uid, 'favorites', safeId);
  try {
    if (isFav) {
      await setDoc(ref, {
        userId: uid,
        templateId: safeId,
        createdAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(ref);
    }
  } catch (error) {
    handleFirestoreError(error, isFav ? OperationType.CREATE : OperationType.DELETE, path);
  }
}

/** Syncs compact design metadata to Firestore (heavy base64 images stay in IndexedDB) */
export async function syncCloudDesignMeta(uid: string, docData: DesignDocument): Promise<void> {
  const safeId = sanitizeId(docData.id);
  const path = `users/${uid}/designs/${safeId}`;
  const ref = doc(db, 'users', uid, 'designs', safeId);

  const title = (docData.title || 'নতুন ডিজাইন').trim().slice(0, 120);
  const category = (docData.category || 'misc').slice(0, 40);
  const width = Math.max(100, Math.min(8000, Math.round(docData.size.width)));
  const height = Math.max(100, Math.min(8000, Math.round(docData.size.height)));
  const elementCount = Math.max(0, Math.min(500, docData.elements.length));

  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      const payload: Record<string, unknown> = {
        id: safeId,
        ownerId: uid,
        title,
        category,
        width,
        height,
        elementCount,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (docData.templateId) payload.templateId = docData.templateId.slice(0, 100);
      await setDoc(ref, payload);
    } else {
      const updates: Record<string, unknown> = {
        title,
        category,
        width,
        height,
        elementCount,
        updatedAt: serverTimestamp(),
      };
      if (docData.templateId) updates.templateId = docData.templateId.slice(0, 100);
      await updateDoc(ref, updates);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchCloudDesigns(uid: string): Promise<CloudDesignMeta[]> {
  const path = `users/${uid}/designs`;
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as CloudDesignMeta);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteCloudDesignMeta(uid: string, designId: string): Promise<void> {
  const safeId = sanitizeId(designId);
  const path = `users/${uid}/designs/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'designs', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
