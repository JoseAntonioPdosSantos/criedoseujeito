// The lines of an order: products the shop configured, waiting to be sent. Pure
// helpers; the server prices everything.
import {restore, typeOf, words as configuredWords, type ConfiguredLine} from './configured';
import type {Catalog} from './types';

export type ExtraLine = ConfiguredLine;

// ---- what a saved cart is worth ----
// Only what the catalogue still offers is kept.
export function restoreLines(raw: string | null, version: number, doc: Catalog): ExtraLine[] {
  let saved: any;
  try { saved = JSON.parse(raw || 'null'); } catch { return []; }
  if (!saved || saved.version !== version || !Array.isArray(saved.lines)) return [];
  return saved.lines.slice(0, 12).flatMap((l: unknown) => restore(doc, l) ?? []);
}

// ---- the cart shared by the pages ----
let current: ExtraLine[] = [];
let storageKey = '';
let cartVersion = 0;
export const lines = () => current;
export function loadLines(slug: string, version: number, doc: Catalog) {
  storageKey = `extras.v2:${slug}`;
  cartVersion = version;
  let raw: string | null = null;
  try { raw = sessionStorage.getItem(storageKey); } catch { /* private mode */ }
  current = restoreLines(raw, version, doc);
}
export function setLines(next: ExtraLine[]) {
  current = next;
  try { sessionStorage.setItem(storageKey, JSON.stringify({version: cartVersion, lines: current})); } catch { /* nothing kept */ }
}

// The cart and the pieces being built are kept by shop in this tab. When the shop is now open for someone
// else than the one who started them, they are dropped.
export function claimCart(slug: string, key: string) {
  try {
    const owner = `dono:${slug}`, before = sessionStorage.getItem(owner);
    if (before && before !== key) {
      for (const name of Object.keys(sessionStorage)) {
        if (name === `extras.v2:${slug}` || name.startsWith(`cake.v8:${slug}:`)) sessionStorage.removeItem(name);
      }
    }
    sessionStorage.setItem(owner, key);
  } catch { /* private mode: nothing was kept */ }
}

// Words for a saved line, using the catalogue's names.
export function words(doc: Catalog, line: ExtraLine): {title: string; detail: string} {
  const t = typeOf(doc, line.productId);
  return t ? configuredWords(t, line.config) : {title: 'Produto', detail: ''};
}
