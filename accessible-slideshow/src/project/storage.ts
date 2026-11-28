/**
 * Minimal IndexedDB-backed storage for every saved project (photos, audio files and durations).
 * IndexedDB can store File/Blob objects directly via structured clone, so no manual serialization
 * is needed. Every function fails silently (resolves to null/[]/no-op) when IndexedDB is
 * unavailable (older browsers, private browsing, or a test environment like jsdom), so the app
 * just falls back to in-memory-only behaviour for that session.
 */
const DB_NAME = 'ssm-project';
const DB_VERSION = 2;
const STORE = 'projects';
/** The pre-multi-project schema (Phase 1 early build); dropped on upgrade, nothing to migrate. */
const LEGACY_STORE = 'project';

function hasIndexedDb(): boolean {
  return typeof indexedDB !== 'undefined';
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (db.objectStoreNames.contains(LEGACY_STORE)) db.deleteObjectStore(LEGACY_STORE);
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveProjectRecord<T extends { id: string }>(data: T): Promise<void> {
  if (!hasIndexedDb()) return;
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(data);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    /* storage unavailable or blocked; this project just won't persist */
  }
}

export async function listProjectRecords<T>(): Promise<T[]> {
  if (!hasIndexedDb()) return [];
  try {
    const db = await openDb();
    const result = await new Promise<T[]>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly');
      const request = tx.objectStore(STORE).getAll();
      request.onsuccess = () => resolve((request.result as T[] | undefined) ?? []);
      request.onerror = () => reject(request.error);
    });
    db.close();
    return result;
  } catch {
    return [];
  }
}

export async function deleteProjectRecord(id: string): Promise<void> {
  if (!hasIndexedDb()) return;
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    /* ignore */
  }
}
