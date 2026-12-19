import { DesignDocument, DesignRepository, MockUser, UploadedAsset } from '../types/design';
import { createId } from './bangla';

const DB_NAME = 'card_studio_bd_db';
const DB_VERSION = 1;
const STORE_PROJECTS = 'projects';
const STORE_ASSETS = 'assets';

const LS_FAVORITES_KEY = 'csbd_favorites_v1';
const LS_DRAFT_KEY = 'csbd_autosave_draft_v1';
const LS_THEME_KEY = 'csbd_theme_v1';
const LS_USER_KEY = 'csbd_user_v1';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_PROJECTS)) {
        db.createObjectStore(STORE_PROJECTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_ASSETS)) {
        db.createObjectStore(STORE_ASSETS, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/**
 * Local IndexedDB implementation of the Firebase-ready DesignRepository.
 * Falls back safely to localStorage if IndexedDB is restricted.
 */
export const designRepository: DesignRepository = {
  async listProjects(): Promise<DesignDocument[]> {
    try {
      const db = await openDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_PROJECTS, 'readonly');
        const req = tx.objectStore(STORE_PROJECTS).getAll();
        req.onsuccess = () => {
          const list = (req.result as DesignDocument[]).sort((a, b) => b.updatedAt - a.updatedAt);
          resolve(list);
        };
        req.onerror = () => reject(req.error);
      });
    } catch {
      try {
        const raw = localStorage.getItem('csbd_projects_fallback');
        return raw ? (JSON.parse(raw) as DesignDocument[]) : [];
      } catch {
        return [];
      }
    }
  },

  async getProject(id: string): Promise<DesignDocument | null> {
    try {
      const db = await openDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_PROJECTS, 'readonly');
        const req = tx.objectStore(STORE_PROJECTS).get(id);
        req.onsuccess = () => resolve((req.result as DesignDocument) || null);
        req.onerror = () => reject(req.error);
      });
    } catch {
      const list = await this.listProjects();
      return list.find((p) => p.id === id) ?? null;
    }
  },

  async saveProject(doc: DesignDocument): Promise<DesignDocument> {
    const updated: DesignDocument = { ...doc, updatedAt: Date.now() };
    try {
      const db = await openDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_PROJECTS, 'readwrite');
        tx.objectStore(STORE_PROJECTS).put(updated);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      const list = await this.listProjects();
      const idx = list.findIndex((p) => p.id === updated.id);
      if (idx >= 0) list[idx] = updated;
      else list.unshift(updated);
      try {
        localStorage.setItem('csbd_projects_fallback', JSON.stringify(list.slice(0, 15)));
      } catch {
        // Ignore quota failure
      }
    }
    return updated;
  },

  async deleteProject(id: string): Promise<void> {
    try {
      const db = await openDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_PROJECTS, 'readwrite');
        tx.objectStore(STORE_PROJECTS).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      const list = await this.listProjects();
      localStorage.setItem(
        'csbd_projects_fallback',
        JSON.stringify(list.filter((p) => p.id !== id))
      );
    }
  },
};

export async function duplicateProject(id: string): Promise<DesignDocument | null> {
  const existing = await designRepository.getProject(id);
  if (!existing) return null;
  const copy: DesignDocument = {
    ...existing,
    id: createId('proj'),
    title: `${existing.title} (কপি)`,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  return designRepository.saveProject(copy);
}

export async function renameProject(id: string, title: string): Promise<DesignDocument | null> {
  const existing = await designRepository.getProject(id);
  if (!existing) return null;
  return designRepository.saveProject({ ...existing, title: title.trim() || existing.title });
}

export async function saveUploadedAsset(asset: UploadedAsset): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_ASSETS, 'readwrite');
      tx.objectStore(STORE_ASSETS).put(asset);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Graceful skip if IDB unavailable
  }
}

export async function listUploadedAssets(): Promise<UploadedAsset[]> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_ASSETS, 'readonly');
      const req = tx.objectStore(STORE_ASSETS).getAll();
      req.onsuccess = () => {
        resolve((req.result as UploadedAsset[]).sort((a, b) => b.createdAt - a.createdAt));
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function deleteUploadedAsset(id: string): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_ASSETS, 'readwrite');
      tx.objectStore(STORE_ASSETS).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
}

// Auto-save draft helpers (IndexedDB-friendly lightweight snapshot)
export function saveAutoDraft(doc: DesignDocument): void {
  try {
    localStorage.setItem(LS_DRAFT_KEY, JSON.stringify({ ...doc, updatedAt: Date.now() }));
  } catch {
    // Skip silently if draft includes very large images exceeding localStorage quota
  }
}

export function loadAutoDraft(): DesignDocument | null {
  try {
    const raw = localStorage.getItem(LS_DRAFT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DesignDocument;
  } catch {
    return null;
  }
}

export function clearAutoDraft(): void {
  try {
    localStorage.removeItem(LS_DRAFT_KEY);
  } catch {
    // ignore
  }
}

// Favorites helpers
export function loadFavorites(): string[] {
  try {
    const raw = localStorage.getItem(LS_FAVORITES_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function saveFavorites(ids: string[]): void {
  try {
    localStorage.setItem(LS_FAVORITES_KEY, JSON.stringify(ids));
  } catch {
    // ignore
  }
}

// Theme helpers
export function loadTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(LS_THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(LS_THEME_KEY, theme);
  } catch {
    // ignore
  }
}

// Mock auth helpers (ready for Firebase Auth swap later)
export function loadMockUser(): MockUser | null {
  try {
    const raw = localStorage.getItem(LS_USER_KEY);
    return raw ? (JSON.parse(raw) as MockUser) : null;
  } catch {
    return null;
  }
}

export function saveMockUser(user: MockUser | null): void {
  try {
    if (user) localStorage.setItem(LS_USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(LS_USER_KEY);
  } catch {
    // ignore
  }
}
