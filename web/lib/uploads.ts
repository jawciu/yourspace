// In-memory photo store for uploaded images. Survives HMR via globalThis. Dev-server scale only.
import { randomUUID } from 'node:crypto';

export interface Stored { mime: string; data: Buffer; scene: string }
const g = globalThis as unknown as { __uploads?: Map<string, Stored> };
export const uploads = g.__uploads ?? (g.__uploads = new Map<string, Stored>());

// Unguessable ids: uploads are photos of people's homes, served to anyone who has the id.
export const newId = () => 'up_' + randomUUID().replace(/-/g, '');

// Photos only. SVG is excluded because it can carry script when served from this origin.
const PHOTO_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic', 'image/heif', 'image/avif']);
export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
export const MAX_STORED_UPLOADS = 200;
const MAX_STORED_BYTES = 64 * 1024 * 1024;

export function isAllowedPhotoType(mime: string): boolean {
  return PHOTO_TYPES.has(mime.toLowerCase());
}

/** Store an upload, evicting the oldest entries so the in-memory map cannot grow without bound. */
export function storeUpload(id: string, item: Stored): void {
  uploads.set(id, item);
  let bytes = 0;
  for (const upload of uploads.values()) bytes += upload.data.byteLength;
  while (uploads.size > MAX_STORED_UPLOADS || bytes > MAX_STORED_BYTES) {
    const oldest = uploads.keys().next().value;
    if (oldest === undefined) break;
    bytes -= uploads.get(oldest)!.data.byteLength;
    uploads.delete(oldest);
  }
}
