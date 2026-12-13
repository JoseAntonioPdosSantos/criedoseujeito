// A product built with the configuration engine, on the customer's side: which
// questions are asked now, how a tap changes the answers, what is still open.
// Pure helpers. The server decides what is allowed and what it costs; this only
// keeps the page from offering what the server would refuse.
import {kgText} from './sizing';
import type {Catalog, ProductType, PChoice, PQuestion} from './types';

export interface Pick { id: string; quantity?: number; }
export interface Reply { attr: string; tier?: number; options?: Pick[]; text?: string; }
export interface Config { quantity: number; tiers: number; answers: Reply[]; }
export interface ConfiguredLine { kind: 'configured'; productId: string; config: Config; }
// One question as the customer meets it: a repeating question appears once per tier.
export interface Slot { attr: PQuestion; tier: number; title: string; }

export const productsOf = (doc: Catalog): ProductType[] => doc.productTypes ?? [];
export const typeOf = (doc: Catalog, id: string) => productsOf(doc).find(t => t.id === id);

export function blank(t: ProductType): ConfiguredLine {
  const min = Math.max(1, t.quantity.min);
  return {kind: 'configured', productId: t.id, config: {quantity: min, tiers: t.tiers ? Math.max(1, t.tiers.min) : 0, answers: []}};
}

export const tiersOf = (t: ProductType, c: Config) => (t.tiers ? Math.max(1, c.tiers) : 1);
export const sizeOf = (t: ProductType) => t.attributes.find(a => a.interaction === 'size');
// The weight the size answers add up to; 0 while none is chosen.
export function weightOf(t: ProductType, c: Config): number {
  const attr = sizeOf(t);
  if (!attr) return 0;
  let grams = 0;
  for (let tier = 0; tier < (attr.repeat === 'tier' ? tiersOf(t, c) : 1); tier++) {
    for (const p of c.answers.find(a => a.attr === attr.id && (a.tier ?? 0) === tier)?.options ?? []) {
      grams += attr.options.find(o => o.id === p.id)?.weightG ?? 0;
    }
  }
  return grams;
}
export const sizeChosen = (t: ProductType, c: Config) => !!c.answers.find(a => a.attr === sizeOf(t)?.id && a.options?.length);

// ---- sizes sold by the unit or by the kilo, and what is not made in each ----
export type SizeMode = 'unit' | 'kilo';
const modeOf = (o: PChoice): SizeMode => (o.byWeight ? 'kilo' : 'unit');
export const sizeModes = (attr: PQuestion): SizeMode[] => (['unit', 'kilo'] as const).filter(m => attr.options.some(o => modeOf(o) === m));
export const inMode = (attr: PQuestion, mode: SizeMode) => attr.options.filter(o => modeOf(o) === mode);
// The way chosen: the size answered says it; before that, what the customer tapped.
export function sizeMode(c: Config, attr: PQuestion, tapped?: SizeMode | ''): SizeMode | undefined {
  const modes = sizeModes(attr);
  if (modes.length < 2) return modes[0];
  const id = c.answers.find(a => a.attr === attr.id && a.options?.length)?.options![0].id;
  const chosen = attr.options.find(o => o.id === id);
  return chosen ? modeOf(chosen) : tapped || undefined;
}
// A price table is read by the size's column: "*" for every size sold by the kilo.
const made = (o: PChoice, size: PChoice) => o.charge !== 'by_size' || !o.prices?.[size.byWeight ? '*' : size.id]?.off;

// The sizes that price an answer of attr in a tier.
function sizesFor(t: ProductType, c: Config, attr: PQuestion, tier: number): PChoice[] {
  const size = sizeOf(t);
  if (!size) return [];
  const tiers = size.repeat !== 'tier' ? [0] : attr.repeat === 'tier' ? [tier] : Array.from({length: tiersOf(t, c)}, (_, i) => i);
  return tiers.flatMap(i => picked(t, c, size, i).flatMap(id => size.options.filter(o => o.id === id)));
}
// The table options chosen that a size of this tier would price.
function pricedBy(t: ProductType, c: Config, size: PQuestion, tier: number): PChoice[] {
  return slots(t, c).filter(s => s.attr.id !== size.id && (size.repeat !== 'tier' || s.attr.repeat !== 'tier' || s.tier === tier))
    .flatMap(s => picked(t, c, s.attr, s.tier).flatMap(id => s.attr.options.filter(o => o.id === id && o.charge === 'by_size')));
}

// Why an option cannot be chosen now, in a few words; empty when it can.
export function unavailable(t: ProductType, c: Config, attr: PQuestion, tier: number, o: PChoice, tapped?: SizeMode | ''): string {
  if (attr.interaction === 'size') {
    const clash = pricedBy(t, c, attr, tier).find(x => !made(x, o));
    return clash ? `não é feito com ${clash.name}` : '';
  }
  if (o.charge !== 'by_size') return '';
  const chosen = sizesFor(t, c, attr, tier);
  if (chosen.length) {
    const size = chosen.find(s => !made(o, s));
    return size ? `não é feito no tamanho ${size.name}` : '';
  }
  const size = sizeOf(t);
  if (!size) return '';
  const mode = sizeMode(c, size, tapped);
  const open = mode ? inMode(size, mode) : size.options;
  if (open.some(s => made(o, s))) return '';
  return mode === 'kilo' ? 'não é vendido por quilo' : mode === 'unit' ? 'não é vendido por tamanho' : 'indisponível';
}

const reply = (c: Config, attr: string, tier: number) => c.answers.find(a => a.attr === attr && (a.tier ?? 0) === tier);
const picked = (t: ProductType, c: Config, attr: PQuestion, tier: number) =>
  (reply(c, attr.id, attr.repeat === 'tier' ? tier : 0)?.options ?? []).map(o => o.id);

// Same rule as the server: every condition names an earlier answer.
export function shown(t: ProductType, c: Config, attr: PQuestion, tier: number): boolean {
  return (attr.visibleWhen ?? []).every(cond => {
    const src = t.attributes.find(a => a.id === cond.attr);
    if (!src) return false;
    const at = src.repeat === 'tier' && attr.repeat === 'tier' ? tier : 0;
    return picked(t, c, src, at).some(id => cond.in.includes(id));
  });
}

export function slots(t: ProductType, c: Config): Slot[] {
  const out: Slot[] = [];
  const n = tiersOf(t, c);
  for (const attr of t.attributes) {
    const times = attr.repeat === 'tier' ? n : 1;
    for (let tier = 0; tier < times; tier++) {
      if (!shown(t, c, attr, tier)) continue;
      out.push({attr, tier, title: times > 1 ? `${attr.name} · andar ${tier + 1}` : attr.name});
    }
  }
  return out;
}

// Takes out answers whose question is no longer asked, or whose option is gone.
export function prune(t: ProductType, c: Config): Config {
  let answers = c.answers;
  for (let again = true; again;) {
    const open = slots(t, {...c, answers});
    const next = answers.flatMap((a): Reply[] => {
      const attr = t.attributes.find(x => x.id === a.attr);
      if (!attr || !open.some(s => s.attr.id === a.attr && s.tier === (a.tier ?? 0))) return [];
      const options = (a.options ?? []).filter(o => attr.options.some(x => x.id === o.id));
      if (attr.interaction === 'split') return fitSplit(t, c, attr, {...a, options});
      if (attr.interaction === 'text') return a.text?.trim() ? [{attr: a.attr, tier: a.tier ?? 0, text: a.text}] : [];
      return options.length ? [{...a, options}] : [];
    });
    again = next.length !== answers.length;
    answers = next;
  }
  return {...c, answers};
}

// ---- a quantity divided among options (savouries by the hundred) ----
export interface SplitRules { units: number; step: number; min: number; maxKinds: number; }
export function splitRules(t: ProductType, c: Config, attr: PQuestion): SplitRules {
  const r = attr.split ?? {step: 1, minEach: 0, maxKinds: 1};
  const step = Math.max(r.step, 1), min = Math.max(r.minEach, step), lot = Math.max(t.lot?.size ?? 1, 1);
  const kinds = Math.max(1, Math.min(Math.floor(r.maxKinds * c.quantity / lot), Math.floor(c.quantity / min)));
  return {units: c.quantity, step, min, maxKinds: kinds};
}
export const splitSum = (c: Config, attr: PQuestion) => current(c, attr, 0).reduce((n, p) => n + (p.quantity ?? 0), 0);
export const splitOf = (c: Config, attr: PQuestion, id: string) => current(c, attr, 0).find(p => p.id === id)?.quantity ?? 0;
// A smaller quantity keeps the choices that still fit, in the order they were made.
function fitSplit(t: ProductType, c: Config, attr: PQuestion, a: Reply): Reply[] {
  const {units, min, step, maxKinds} = splitRules(t, c, attr);
  const kept: Pick[] = [];
  let used = 0;
  for (const p of a.options ?? []) {
    const q = p.quantity ?? 0;
    if (q >= min && q % step === 0 && kept.length < maxKinds && used + q <= units) { kept.push(p); used += q; }
  }
  return kept.length ? [{...a, options: kept}] : [];
}
// One lot more or less of an option. Returns the same config when it is not allowed.
export function bumpSplit(t: ProductType, c: Config, attr: PQuestion, id: string, direction: 1 | -1): Config {
  const {units, step, min, maxKinds} = splitRules(t, c, attr);
  const now = splitOf(c, attr, id);
  const next = direction > 0 ? (now === 0 ? min : now + step) : (now - step < min ? 0 : now - step);
  const others = current(c, attr, 0).filter(p => p.id !== id);
  if (next > 0 && (others.length + 1 > maxKinds || others.reduce((n, p) => n + (p.quantity ?? 0), 0) + next > units)) return c;
  const before = current(c, attr, 0);
  const list = next === 0 ? others : [...others, {id, quantity: next}].sort((x, y) => {
    const i = before.findIndex(p => p.id === x.id), j = before.findIndex(p => p.id === y.id);
    return (i < 0 ? 1e9 : i) - (j < 0 ? 1e9 : j);
  });
  return prune(t, withReply(c, attr, 0, list));
}
// How a per-unit option moves: the first tap goes to its least, then by its step, never past its limit.
export function bumpUnits(o: PChoice, now: number, direction: 1 | -1): number {
  const step = Math.max(o.step ?? 1, 1), min = Math.max(o.minQuantity ?? 1, 1), max = o.maxQuantity ?? 1;
  if (direction > 0) return now === 0 ? min : Math.min(now + step, max - ((max - min) % step));
  return now - step < min ? 0 : now - step;
}

const withReply = (c: Config, attr: PQuestion, tier: number, options: Pick[] | undefined, text?: string): Config => {
  const t = attr.repeat === 'tier' ? tier : 0;
  const rest = c.answers.filter(a => !(a.attr === attr.id && (a.tier ?? 0) === t));
  const empty = text === undefined ? !options?.length : !text.trim();
  return {...c, answers: empty ? rest : [...rest, text === undefined ? {attr: attr.id, tier: t, options} : {attr: attr.id, tier: t, text}]};
};
const current = (c: Config, attr: PQuestion, tier: number): Pick[] => [...(reply(c, attr.id, attr.repeat === 'tier' ? tier : 0)?.options ?? [])];
const entry = (o: PChoice): Pick => (o.charge === 'per_unit' ? {id: o.id, quantity: 1} : {id: o.id});

// A tap on an option. A single answer is replaced, and taken off by tapping it again
// when the question is optional; a multiple one adds or removes, up to its limit.
export function toggle(t: ProductType, c: Config, attr: PQuestion, tier: number, optionId: string): Config {
  const opt = attr.options.find(o => o.id === optionId);
  if (!opt) return c;
  const now = current(c, attr, tier);
  const has = now.some(p => p.id === optionId);
  let next: Pick[];
  if (attr.interaction === 'single' || attr.interaction === 'size') next = has ? (attr.required ? now : []) : [entry(opt)];
  else if (has) next = now.filter(p => p.id !== optionId);
  else if (attr.max > 0 && now.length >= attr.max) return c;
  else next = [...now, entry(opt)];
  return prune(t, withReply(c, attr, tier, next));
}

// Layers may repeat an option: add one more, or take the last one of that option away.
export function stack(t: ProductType, c: Config, attr: PQuestion, tier: number, optionId: string, direction: 1 | -1): Config {
  const opt = attr.options.find(o => o.id === optionId);
  const now = current(c, attr, tier);
  if (!opt) return c;
  if (direction > 0) return attr.max > 0 && now.length >= attr.max ? c : prune(t, withReply(c, attr, tier, [...now, entry(opt)]));
  const at = now.map(p => p.id).lastIndexOf(optionId);
  return at < 0 ? c : prune(t, withReply(c, attr, tier, now.filter((_, i) => i !== at)));
}
export const countOf = (c: Config, attr: PQuestion, tier: number, optionId: string) => current(c, attr, tier).filter(p => p.id === optionId).length;

// Quantity of a per-unit option already chosen.
export const unitsOf = (c: Config, attr: PQuestion, tier: number, optionId: string) => current(c, attr, tier).find(p => p.id === optionId)?.quantity ?? 0;
export function setUnits(t: ProductType, c: Config, attr: PQuestion, tier: number, optionId: string, quantity: number): Config {
  const opt = attr.options.find(o => o.id === optionId);
  if (!opt) return c;
  const rest = current(c, attr, tier).filter(p => p.id !== optionId);
  const q = Math.min(Math.max(0, quantity), opt.maxQuantity ?? 1);
  if (q === 0) return prune(t, withReply(c, attr, tier, rest));
  const single = attr.interaction === 'single' || attr.interaction === 'size';
  if (!rest.length || single) return prune(t, withReply(c, attr, tier, [{id: optionId, quantity: q}]));
  if (attr.max > 0 && rest.length >= attr.max && !current(c, attr, tier).some(p => p.id === optionId)) return c;
  return prune(t, withReply(c, attr, tier, [...current(c, attr, tier).filter(p => p.id !== optionId), {id: optionId, quantity: q}]));
}

export const clear = (t: ProductType, c: Config, attr: PQuestion, tier: number) => prune(t, withReply(c, attr, tier, []));
export const setText = (t: ProductType, c: Config, attr: PQuestion, tier: number, text: string) => prune(t, withReply(c, attr, tier, undefined, text));
export const textOf = (c: Config, attr: PQuestion, tier: number) => reply(c, attr.id, attr.repeat === 'tier' ? tier : 0)?.text ?? '';
export const isOn = (c: Config, attr: PQuestion, tier: number, optionId: string) => current(c, attr, tier).some(p => p.id === optionId);

// Changing the quantity or the tiers keeps what still applies.
export function resize(t: ProductType, c: Config, patch: Partial<Pick2>): Config {
  return prune(t, {...c, ...patch});
}
type Pick2 = {quantity: number; tiers: number};

// What the rules say about the answers now: the shop's own sentence for each one broken.
export function broken(t: ProductType, c: Config): string[] {
  const out: string[] = [];
  const rule = t.tierFees?.find(f => f.tiers === tiersOf(t, c));
  if (rule?.off) out.push('Esta quantidade de andares não está disponível.');
  const grams = weightOf(t, c);
  if (rule?.minG && grams && grams < rule.minG) out.push(`Para ${tiersOf(t, c)} andares o mínimo é ${kgText(rule.minG)}.`);
  for (const {attr, tier} of slots(t, c)) {
    for (const id of picked(t, c, attr, tier)) {
      const o = attr.options.find(x => x.id === id && x.charge === 'by_size');
      const size = o && sizesFor(t, c, attr, tier).find(s => !made(o, s));
      if (o && size) out.push(`${o.name} não é feito no tamanho ${size.name}.`);
    }
  }
  for (let tier = 0; tier < tiersOf(t, c); tier++) {
    const has = (r: {attr: string; option: string}) => {
      const attr = t.attributes.find(a => a.id === r.attr);
      return !!attr && picked(t, c, attr, tier).includes(r.option);
    };
    for (const r of t.rules) {
      if (!has(r.if)) continue;
      if (r.kind === 'requires' && r.then.some(x => !has(x))) out.push(r.note || 'Esta combinação precisa de outra escolha.');
      if (r.kind === 'excludes' && r.then.some(has)) out.push(r.note || 'Esta combinação não é possível.');
    }
  }
  return [...new Set(out)];
}

// What is still to answer, for the button and the hint at the bottom.
export function pending(t: ProductType, c: Config): string[] {
  const out: string[] = [];
  for (const {attr, tier, title} of slots(t, c)) {
    const r = reply(c, attr.id, attr.repeat === 'tier' ? tier : 0);
    if (attr.interaction === 'split') {
      const sum = (r?.options ?? []).reduce((n, o) => n + (o.quantity ?? 0), 0);
      if (sum < c.quantity) out.push(`dividir os ${c.quantity} (${sum} escolhidos)`);
      continue;
    }
    if (attr.interaction === 'text') { if (attr.required && !r?.text?.trim()) out.push(title); continue; }
    const n = r?.options?.length ?? 0;
    const need = attr.required ? Math.max(1, attr.min) : n > 0 ? attr.min : 0;
    if (n < need) out.push(title);
  }
  return out;
}

// The choices in words, for the order and the cart.
export function words(t: ProductType, c: Config): {title: string; detail: string} {
  const parts: string[] = [];
  for (const {attr, tier, title} of slots(t, c)) {
    const r = reply(c, attr.id, attr.repeat === 'tier' ? tier : 0);
    const value = attr.interaction === 'text' ? r?.text?.trim() ?? '' : (r?.options ?? []).map(o => {
      const name = attr.options.find(x => x.id === o.id)?.name ?? '';
      return o.quantity && o.quantity > 1 ? `${o.quantity} ${name}` : name;
    }).join(', ');
    if (value) parts.push(`${title}: ${value}`);
  }
  return {title: `${c.quantity} × ${t.name}`, detail: parts.join(' · ')};
}

// A saved cart keeps only lines the catalogue still sells, with answers that still exist.
export function restore(doc: Catalog, l: any): ConfiguredLine | undefined {
  const t = typeof l?.productId === 'string' ? typeOf(doc, l.productId) : undefined;
  const c = l?.config;
  if (!t || !c || !Number.isInteger(c.quantity) || !Array.isArray(c.answers)) return;
  const q = t.quantity, step = Math.max(1, q.step);
  if (c.quantity < Math.max(1, q.min) || c.quantity > q.max || (c.quantity - Math.max(1, q.min)) % step) return;
  const tiers = t.tiers ? c.tiers : 0;
  if (t.tiers && !(Number.isInteger(tiers) && tiers >= t.tiers.min && tiers <= t.tiers.max)) return;
  const answers: Reply[] = c.answers.filter((a: any) => a && typeof a.attr === 'string').slice(0, 200).map((a: any): Reply => ({
    attr: a.attr, tier: Number.isInteger(a.tier) ? a.tier : 0,
    ...(typeof a.text === 'string' ? {text: a.text.slice(0, 200)} : {options: Array.isArray(a.options) ? a.options.filter((o: any) => typeof o?.id === 'string').map((o: any) => ({id: o.id, ...(Number.isInteger(o.quantity) ? {quantity: o.quantity} : {})})) : []}),
  }));
  return {kind: 'configured', productId: t.id, config: prune(t, {quantity: c.quantity, tiers, answers})};
}
