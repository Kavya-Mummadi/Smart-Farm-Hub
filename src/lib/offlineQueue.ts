/**
 * IndexedDB-based offline queue for image uploads.
 * Stores files locally and syncs when connectivity returns.
 */

const DB_NAME = "smartfarm-offline";
const DB_VERSION = 1;
const STORE_UPLOADS = "pending-uploads";
const STORE_REMEDIES = "cached-remedies";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_UPLOADS)) {
        db.createObjectStore(STORE_UPLOADS, { keyPath: "id", autoIncrement: true });
      }
      if (!db.objectStoreNames.contains(STORE_REMEDIES)) {
        db.createObjectStore(STORE_REMEDIES, { keyPath: "diseaseName" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// ── Pending Uploads ──

export interface PendingUpload {
  id?: number;
  cropType: string;
  fileName: string;
  fileData: ArrayBuffer;
  fileType: string;
  createdAt: string;
}

export async function queueUpload(file: File, cropType: string): Promise<void> {
  const db = await openDB();
  const buf = await file.arrayBuffer();
  const tx = db.transaction(STORE_UPLOADS, "readwrite");
  tx.objectStore(STORE_UPLOADS).add({
    cropType,
    fileName: file.name,
    fileData: buf,
    fileType: file.type,
    createdAt: new Date().toISOString(),
  } as PendingUpload);
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getPendingUploads(): Promise<PendingUpload[]> {
  const db = await openDB();
  const tx = db.transaction(STORE_UPLOADS, "readonly");
  const store = tx.objectStore(STORE_UPLOADS);
  return new Promise((resolve, reject) => {
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function removePendingUpload(id: number): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_UPLOADS, "readwrite");
  tx.objectStore(STORE_UPLOADS).delete(id);
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// ── Cached Remedies ──

export interface CachedRemedy {
  diseaseName: string;
  cropType: string;
  data: any;
  cachedAt: string;
}

export async function cacheRemedy(diseaseName: string, cropType: string, data: any): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_REMEDIES, "readwrite");
  tx.objectStore(STORE_REMEDIES).put({
    diseaseName,
    cropType,
    data,
    cachedAt: new Date().toISOString(),
  } as CachedRemedy);
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getCachedRemedy(diseaseName: string): Promise<CachedRemedy | undefined> {
  const db = await openDB();
  const tx = db.transaction(STORE_REMEDIES, "readonly");
  return new Promise((resolve, reject) => {
    const req = tx.objectStore(STORE_REMEDIES).get(diseaseName);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function getAllCachedRemedies(): Promise<CachedRemedy[]> {
  const db = await openDB();
  const tx = db.transaction(STORE_REMEDIES, "readonly");
  return new Promise((resolve, reject) => {
    const req = tx.objectStore(STORE_REMEDIES).getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
