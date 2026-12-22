// Reference photos: the customer shows what they have in mind. A picture is
// sent alone and gets a number; the order then carries the numbers.
import {el} from './dom';

export interface Picture { id: string; preview: string; }

const SIDE = 1600;

// Draws the picture again at a smaller size. That fixes the phone's rotation,
// drops its metadata and turns formats the server does not read (HEIC, WebP)
// into JPEG. If the browser cannot open it, the original goes and the server
// decides.
async function prepare(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file, {imageOrientation: 'from-image'});
    const scale = Math.min(1, SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return await new Promise<Blob>(done => canvas.toBlob(b => done(b || file), 'image/jpeg', 0.85));
  } catch { return file; }
}

// A small data: image for the list (the page does not allow blob: images).
async function thumbnail(blob: Blob): Promise<string> {
  try {
    const bitmap = await createImageBitmap(blob);
    const scale = 120 / Math.min(bitmap.width, bitmap.height);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * Math.min(1, scale)));
    canvas.height = Math.max(1, Math.round(bitmap.height * Math.min(1, scale)));
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return canvas.toDataURL('image/jpeg', 0.7);
  } catch { return ''; }
}

export type Sent = { ok: true; picture: Picture } | { ok: false; message: string };

export async function upload(file: File): Promise<Sent> {
  const blob = await prepare(file);
  try {
    const res = await fetch('/api/v1/public/photos', {method: 'POST', headers: {'Content-Type': blob.type || 'application/octet-stream'}, body: blob});
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return {ok: false, message: data.errors?.[0]?.message || data.title || 'Não foi possível enviar a foto.'};
    return {ok: true, picture: {id: data.id, preview: await thumbnail(blob)}};
  } catch {
    return {ok: false, message: 'Sem conexão. Tente enviar a foto de novo.'};
  }
}

export async function discard(id: string): Promise<void> {
  try { await fetch('/api/v1/public/photos/' + encodeURIComponent(id), {method: 'DELETE'}); } catch { /* it expires by itself */ }
}

export const MAX = 3;
