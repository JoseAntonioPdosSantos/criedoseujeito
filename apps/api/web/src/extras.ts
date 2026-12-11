// The lines of an order besides the festive cake: a simple cake, a pack of
// savouries, shelf items. Pure helpers; the server prices everything.
import type {Catalog, Entry} from './types';

export interface Counted { id: string; quantity: number; }
export interface SimpleLine { kind: 'simple_cake'; flavorId: string; sizeId: string; toppingId: string; quantity: number; }
export interface SavoryLine { kind: 'savory_pack'; units: number; kinds: Counted[]; }
export interface ShelfLine { kind: 'item'; items: Counted[]; }
export type ExtraLine = SimpleLine | SavoryLine | ShelfLine;

export const KIND_NAMES: Record<string, string> = {festive_cake: 'Bolo confeitado', simple_cake: 'Bolo simples', savory_pack: 'Cento de salgados', item: 'Outros produtos'};
export const KIND_ABOUT: Record<string, string> = {
  festive_cake: 'Monte o bolo da sua festa e veja a prévia.',
  simple_cake: 'Para o café da manhã ou da tarde: escolha o sabor, o tamanho e, se quiser, a cobertura.',
  savory_pack: 'Escolha a quantidade e como dividir entre os tipos de salgado.',
  item: 'Pães, doces e outros itens, por unidade.',
};

export const sells = (doc: Catalog): string[] => doc.products?.enabled?.length ? doc.products.enabled : ['festive_cake'];
// Only the festive cake: the page is the cake builder, as it always was.
export const onlyCake = (doc: Catalog) => sells(doc).every(k => k === 'festive_cake');

// ---- savouries ----
// How many savouries in all a customer may ask for: whole packs, or (when the
// bakery sets a least) any total from it up, in lots.
export function savoryTotals(doc: Catalog) {
  const r = doc.savory!;
  const step = Math.max(r.stepPerKind, 1);
  const flexible = (r.minTotal ?? 0) > 0;
  return flexible
    ? {flexible, min: r.minTotal!, step, max: r.maxPacks * r.packSize}
    : {flexible, min: r.packSize, step: r.packSize, max: r.maxPacks * r.packSize};
}
// Mirrors the server: the shop's limit per pack in proportion to the total, and no
// more kinds than the total holds at the least of each (50 at 25 is 2 kinds).
export const kindsAllowed = (r: {maxKinds: number; packSize: number; stepPerKind: number; minPerKind: number}, units: number) =>
  Math.max(1, Math.min(Math.floor(r.maxKinds * units / r.packSize), Math.floor(units / Math.max(r.minPerKind, r.stepPerKind, 1))));
export function savoryRules(doc: Catalog, total: number) {
  const r = doc.savory!;
  const step = Math.max(r.stepPerKind, 1);
  return {total, step, min: Math.max(r.minPerKind, step), maxKinds: kindsAllowed(r, total)};
}
// The groups a savoury is filed under, in the order the customer sees them; one
// without a (known) category goes last, under "Outros".
export const SAVORY_CATEGORIES = ['Fritos', 'Assados', 'Folhados', 'Especiais'];
export const OTHER_CATEGORY = 'Outros';
export function savoryGroups(kinds: Entry[]): {name: string; kinds: Entry[]}[] {
  const of = (k: Entry) => SAVORY_CATEGORIES.includes(k.category ?? '') ? k.category! : OTHER_CATEGORY;
  return [...SAVORY_CATEGORIES, OTHER_CATEGORY].map(name => ({name, kinds: kinds.filter(k => of(k) === name)})).filter(g => g.kinds.length);
}
// A savoury shows when it is in the chosen group (or the pick is "Escolhidos") and its name has the words typed.
export function savoryMatches(k: Entry, chosen: boolean, filter: {group: string; words: string}): boolean {
  const plain = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (filter.group === 'Escolhidos' && !chosen) return false;
  if (filter.group && filter.group !== 'Escolhidos' && savoryGroups([k])[0].name !== filter.group) return false;
  return plain(filter.words).split(/\s+/).filter(Boolean).every(w => plain(k.name).includes(w));
}
export const units = (kinds: Counted[]) => kinds.reduce((n, k) => n + k.quantity, 0);
export const quantityOf = (kinds: Counted[], id: string) => kinds.find(k => k.id === id)?.quantity ?? 0;

// One lot more or less of a kind. Returns the same list when it is not allowed:
// over the pack, too many kinds, or below the least a kind may be.
export function bumpKind(doc: Catalog, line: SavoryLine, id: string, direction: 1 | -1): Counted[] {
  const {total, step, min, maxKinds} = savoryRules(doc, line.units);
  const now = quantityOf(line.kinds, id);
  let next: number;
  if (direction > 0) next = now === 0 ? min : now + step;
  else next = now - step < min ? 0 : now - step;
  const others = line.kinds.filter(k => k.id !== id && k.quantity > 0);
  if (next > 0 && (others.length + 1 > maxKinds || units(others) + next > total)) return line.kinds;
  return next === 0 ? others : [...others, {id, quantity: next}].sort(order(line.kinds));
}
// Keeps the rows where the customer first put them.
const order = (before: Counted[]) => (a: Counted, b: Counted) => {
  const i = before.findIndex(k => k.id === a.id), j = before.findIndex(k => k.id === b.id);
  return (i < 0 ? 1e9 : i) - (j < 0 ? 1e9 : j);
};
// Changing the total keeps the choices that still fit.
export function resizeUnits(doc: Catalog, line: SavoryLine, units: number): SavoryLine {
  const {total, maxKinds} = savoryRules(doc, units);
  const kept: Counted[] = [];
  let used = 0;
  for (const k of line.kinds) {
    if (kept.length < maxKinds && used + k.quantity <= total) { kept.push(k); used += k.quantity; }
  }
  return {kind: 'savory_pack', units, kinds: kept};
}

// ---- shelf ----
export function bumpItem(entry: Entry, now: number, direction: 1 | -1): number {
  const step = Math.max(entry.step || 1, 1), min = Math.max(entry.min || 1, 1), max = entry.max || 100;
  if (direction > 0) return now === 0 ? min : Math.min(now + step, max - ((max - min) % step));
  return now - step < min ? 0 : now - step;
}

// The total of a saved savoury line, 0 when the catalogue no longer allows it.
// Carts saved with a number of packs are read as that many whole packs.
function savoryUnitsOf(l: any, doc: Catalog): number {
  const units = Number.isInteger(l.units) ? l.units : Number.isInteger(l.packs) ? l.packs * doc.savory!.packSize : 0;
  const {min, step, max} = savoryTotals(doc);
  return units >= min && units <= max && units % step === 0 ? units : 0;
}

// ---- what a saved cart is worth ----
// Only what the catalogue still offers is kept.
export function restoreLines(raw: string | null, version: number, doc: Catalog): ExtraLine[] {
  let saved: any;
  try { saved = JSON.parse(raw || 'null'); } catch { return []; }
  if (!saved || saved.version !== version || !Array.isArray(saved.lines)) return [];
  const has = (list: Entry[] | undefined, id: unknown) => typeof id === 'string' && !!list?.some(e => e.id === id);
  const lines: ExtraLine[] = [];
  for (const l of saved.lines.slice(0, 12)) {
    if (!sells(doc).includes(l?.kind)) continue;
    if (l.kind === 'simple_cake' && has(doc.simpleCakes?.flavors, l.flavorId) && has(doc.simpleCakes?.sizes, l.sizeId)
      && (l.toppingId === '' || has(doc.simpleCakes?.toppings, l.toppingId))
      && Number.isInteger(l.quantity) && l.quantity >= 1 && l.quantity <= doc.simpleCakes!.maxQuantity) {
      lines.push({kind: 'simple_cake', flavorId: l.flavorId, sizeId: l.sizeId, toppingId: l.toppingId, quantity: l.quantity});
    } else if (l.kind === 'savory_pack' && doc.savory && savoryUnitsOf(l, doc) !== 0
      && Array.isArray(l.kinds) && l.kinds.every((k: any) => has(doc.savory?.kinds, k?.id) && Number.isInteger(k.quantity) && k.quantity > 0)) {
      lines.push({kind: 'savory_pack', units: savoryUnitsOf(l, doc), kinds: l.kinds.map((k: Counted) => ({id: k.id, quantity: k.quantity}))});
    } else if (l.kind === 'item' && Array.isArray(l.items) && l.items.length && l.items.every((k: any) => has(doc.shelf?.items, k?.id) && Number.isInteger(k.quantity) && k.quantity > 0)) {
      lines.push({kind: 'item', items: l.items.map((k: Counted) => ({id: k.id, quantity: k.quantity}))});
    }
  }
  return lines;
}

// ---- the cart shared by the pages ----
let current: ExtraLine[] = [];
let storageKey = '';
let cartVersion = 0;
export const lines = () => current;
export function loadLines(slug: string, version: number, doc: Catalog) {
  storageKey = `extras.v1:${slug}`;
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
  const name = (list: Entry[] | undefined, id: string) => list?.find(e => e.id === id)?.name ?? '';
  if (line.kind === 'simple_cake') {
    const top = line.toppingId ? `com cobertura ${name(doc.simpleCakes?.toppings, line.toppingId).toLowerCase()}` : 'sem cobertura';
    return {title: `${line.quantity} × Bolo ${name(doc.simpleCakes?.flavors, line.flavorId)}`, detail: `${name(doc.simpleCakes?.sizes, line.sizeId)}, ${top}`};
  }
  if (line.kind === 'savory_pack') {
    return {title: `${line.units} salgados`,
      detail: line.kinds.map(k => `${k.quantity} ${name(doc.savory?.kinds, k.id)}`).join(', ')};
  }
  return {title: 'Itens da padaria', detail: line.items.map(k => `${k.quantity} ${name(doc.shelf?.items, k.id)}`).join(', ')};
}
