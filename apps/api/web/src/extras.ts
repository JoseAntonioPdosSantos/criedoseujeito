// The lines of an order besides the festive cake: every one is a product the
// shop configured. Pure helpers; the server prices everything.
import {productsOf, restore, typeOf, words as configuredWords, type ConfiguredLine} from './configured';
import type {Catalog} from './types';

export type ExtraLine = ConfiguredLine;

// The fixed kinds a shop sells: only the festive cake is still one.
export const sells = (doc: Catalog): string[] => doc.products?.enabled ?? ['festive_cake'];
// Only the festive cake: the page is the cake builder, as it always was.
export const onlyCake = (doc: Catalog) => sells(doc).every(k => k === 'festive_cake') && sells(doc).length > 0 && !productsOf(doc).length;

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

// Words for a saved line, using the catalogue's names.
export function words(doc: Catalog, line: ExtraLine): {title: string; detail: string} {
  const t = typeOf(doc, line.productId);
  return t ? configuredWords(t, line.config) : {title: 'Produto', detail: ''};
}
