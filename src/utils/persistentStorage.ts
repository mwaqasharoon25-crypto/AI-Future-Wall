/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Reliable IndexedDB + localStorage hybrid storage for large data objects (like images).
 * Prevents DOMException QuotaExceededErrors while preserving instant synchronous load & offline persistence.
 */

const DB_NAME = 'riphah_app_db_v1';
const STORE_NAME = 'key_value_store';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      return reject(new Error('IndexedDB not supported'));
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function setPersistentItem<T>(key: string, value: T): Promise<void> {
  // 1. Save to IndexedDB (has multi-hundred MB quota)
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(value, key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('IndexedDB setPersistentItem failed:', err);
  }

  // 2. Also mirror to localStorage if possible (ignoring QuotaExceededError)
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    // Ignore quota errors gracefully
  }
}

export async function getPersistentItem<T>(key: string): Promise<T | null> {
  // 1. Try IndexedDB first
  try {
    const db = await openDB();
    const result = await new Promise<T | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result !== undefined ? req.result : null);
      req.onerror = () => reject(req.error);
    });
    if (result !== null && result !== undefined) {
      return result;
    }
  } catch (err) {
    console.warn('IndexedDB getPersistentItem failed:', err);
  }

  // 2. Fallback to localStorage
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (err) {
    console.warn('localStorage getPersistentItem failed:', err);
  }

  return null;
}

export async function removePersistentItem(key: string): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(key);
  } catch (e) {
    // ignore
  }
  try {
    localStorage.removeItem(key);
  } catch (e) {
    // ignore
  }
}
