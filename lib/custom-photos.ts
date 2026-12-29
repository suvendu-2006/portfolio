"use client";

/**
 * Client-side Custom Photo library backed by IndexedDB (`shuv_studio_photos_v1`),
 * with automatic high-resolution downscaling (<= 2200px) to keep persistence fast,
 * same-origin safe for WebGL2 Liquid Glass `<canvas>` readback, and resilient across
 * reloads and Next.js routes (`/` <-> `/music`).
 */

export interface CustomPhoto {
  id: string;
  name: string;
  fullDataUrl: string;
  thumbDataUrl: string;
  width: number;
  height: number;
  createdAt: number;
}

const DB_NAME = "shuv_studio_db";
const DB_VERSION = 1;
const STORE_NAME = "photos";
const MAX_FULL_DIM = 2200;
const MAX_THUMB_W = 360;
const MAX_THUMB_H = 220;

let memoryPhotos: CustomPhoto[] = [];
let hydrated = false;
let hydratePromise: Promise<CustomPhoto[]> | null = null;
const listeners = new Set<(photos: CustomPhoto[]) => void>();

function notify(): void {
  const snapshot = [...memoryPhotos];
  listeners.forEach((cb) => cb(snapshot));
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error("Failed to open photo DB"));
  });
}

async function idbGetAll(): Promise<CustomPhoto[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => {
      const rows = (Array.isArray(req.result) ? req.result : []) as CustomPhoto[];
      rows.sort((a, b) => b.createdAt - a.createdAt);
      resolve(rows);
    };
    req.onerror = () => reject(req.error || new Error("Failed reading photos"));
    tx.oncomplete = () => db.close();
  });
}

async function idbPut(photo: CustomPhoto): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(photo);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error("Failed saving photo"));
    };
  });
}

async function idbDelete(id: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error("Failed deleting photo"));
    };
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not decode image"));
    img.src = src;
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error || new Error("Failed reading file"));
    reader.readAsDataURL(file);
  });
}

async function processImageFile(file: File): Promise<CustomPhoto> {
  const rawUrl = await readFileAsDataUrl(file);
  const img = await loadImageElement(rawUrl);

  const srcW = Math.max(1, img.naturalWidth || 1);
  const srcH = Math.max(1, img.naturalHeight || 1);

  // Compute full-res scaled output (keep crisp up to 2200px)
  const scale = Math.min(1, MAX_FULL_DIM / Math.max(srcW, srcH));
  const outW = Math.max(1, Math.round(srcW * scale));
  const outH = Math.max(1, Math.round(srcH * scale));

  const fullCanvas = document.createElement("canvas");
  fullCanvas.width = outW;
  fullCanvas.height = outH;
  const fCtx = fullCanvas.getContext("2d");
  if (!fCtx) {
    throw new Error("Canvas context unavailable");
  }
  fCtx.imageSmoothingEnabled = true;
  fCtx.imageSmoothingQuality = "high";
  fCtx.drawImage(img, 0, 0, outW, outH);

  // Preserve transparency for PNG/WebP if small, otherwise crisp high-quality JPEG
  const isPng = file.type === "image/png" || file.name.toLowerCase().endsWith(".png");
  const fullDataUrl = fullCanvas.toDataURL(isPng ? "image/png" : "image/jpeg", 0.9);

  // Compute cover-fit thumbnail for drawer cards
  const thumbCanvas = document.createElement("canvas");
  thumbCanvas.width = MAX_THUMB_W;
  thumbCanvas.height = MAX_THUMB_H;
  const tCtx = thumbCanvas.getContext("2d");
  let thumbDataUrl = fullDataUrl;
  if (tCtx) {
    tCtx.imageSmoothingEnabled = true;
    tCtx.imageSmoothingQuality = "high";
    const srcRatio = outW / outH;
    const dstRatio = MAX_THUMB_W / MAX_THUMB_H;
    let sx = 0;
    let sy = 0;
    let sw = outW;
    let sh = outH;
    if (srcRatio > dstRatio) {
      sw = outH * dstRatio;
      sx = (outW - sw) * 0.5;
    } else {
      sh = outW / dstRatio;
      sy = (outH - sh) * 0.5;
    }
    tCtx.drawImage(fullCanvas, sx, sy, sw, sh, 0, 0, MAX_THUMB_W, MAX_THUMB_H);
    thumbDataUrl = thumbCanvas.toDataURL("image/jpeg", 0.82);
  }

  const baseName = file.name.replace(/\.[^.]+$/, "").trim() || "Custom photo";
  const id = `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

  return {
    id,
    name: baseName.slice(0, 48),
    fullDataUrl,
    thumbDataUrl,
    width: outW,
    height: outH,
    createdAt: Date.now(),
  };
}

export function isImageFile(file: File): boolean {
  if (file.type && file.type.startsWith("image/")) return true;
  return /\.(jpe?g|png|webp|avif|gif|bmp)$/i.test(file.name);
}

export async function hydrateCustomPhotos(): Promise<CustomPhoto[]> {
  if (hydrated) return memoryPhotos;
  if (hydratePromise) return hydratePromise;
  hydratePromise = (async () => {
    try {
      const rows = await idbGetAll();
      // Merge in case user uploaded before initial hydrate resolved
      const existingIds = new Set(memoryPhotos.map((p) => p.id));
      memoryPhotos = [...memoryPhotos, ...rows.filter((r) => !existingIds.has(r.id))];
      memoryPhotos.sort((a, b) => b.createdAt - a.createdAt);
    } catch {
      /* keep memory fallback if IDB blocked */
    } finally {
      hydrated = true;
      notify();
    }
    return memoryPhotos;
  })();
  return hydratePromise;
}

export function getCustomPhotos(): CustomPhoto[] {
  return memoryPhotos;
}

export function getCustomPhotoById(id: string): CustomPhoto | undefined {
  return memoryPhotos.find((p) => p.id === id);
}

export async function addCustomPhotoFiles(files: FileList | File[]): Promise<CustomPhoto[]> {
  const list = Array.from(files).filter(isImageFile);
  if (list.length === 0) return [];

  const added: CustomPhoto[] = [];
  for (const file of list) {
    const processed = await processImageFile(file);
    try {
      await idbPut(processed);
    } catch {
      /* memory fallback still retains photo for active session */
    }
    added.push(processed);
  }

  memoryPhotos = [...added.reverse(), ...memoryPhotos];
  hydrated = true;
  notify();
  return added;
}

export async function removeCustomPhoto(id: string): Promise<void> {
  memoryPhotos = memoryPhotos.filter((p) => p.id !== id);
  try {
    await idbDelete(id);
  } catch {
    /* ignore */
  }
  notify();
}

export function subscribeCustomPhotos(cb: (photos: CustomPhoto[]) => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
