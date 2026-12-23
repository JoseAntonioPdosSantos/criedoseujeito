// Reference photos: the customer shows what they have in mind. A picture is
// sent alone and gets a number; the order then carries the numbers.
// The same reduction every screen of the system uses before sending a picture.
import '../../../packages/comum/foto.js';

declare const Foto: {reduzir(file: File): Promise<Blob>};

export interface Picture { id: string; preview: string; }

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
  const blob = await Foto.reduzir(file);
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
