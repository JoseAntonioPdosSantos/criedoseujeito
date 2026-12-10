// The cake being configured: the single source of truth for form, drawing,
// price and summary. Prices are never kept here.
import type {Catalog, Group, Option} from './types';
import type {Mode, Spec} from './render/shared';
import {blankPlan, restorePlan, type Plan} from './portion';
import {allowed, kgText, tiersText} from './sizing';

export interface Tier { spongeId: string; fillingIds: string[]; }
export interface State {
  version: number; weightG: number; tierCount: number; shape: string; tiers: Tier[];
  frostingId: string; colorId: string; finishId: string;
  decorations: { id: string; quantity: number }[];
  zoneId: string; // '-' means picking up
  day: string; window: string; // wanted date and time
  step: number; editing: number;
  plan: Plan; // the guide to choosing a size: never sent anywhere
}

const blankTier = (): Tier => ({spongeId: '', fillingIds: []});

// Nothing comes chosen: only picking up, which costs nothing, is the default.
export const blank = (version: number): State => ({
  version, weightG: 0, tierCount: 0, shape: '', tiers: [blankTier(), blankTier(), blankTier()],
  frostingId: '', colorId: '', finishId: '', decorations: [], zoneId: '-', day: '', window: '', step: 0, editing: 0, plan: blankPlan(),
});

export const options = (doc: Catalog, group: Group): Option[] => doc.options[group] || [];
export const find = (doc: Catalog, group: Group, id: string) => options(doc, group).find(o => o.id === id);
// Size is weight and tiers together: both must be chosen.
export const sized = (s: State) => s.weightG > 0 && s.tierCount > 0;
export const tierCount = (_doc: Catalog, s: State) => s.tierCount;

// A saved draft is only trusted as far as the catalogue confirms it.
export function restore(raw: string | null, version: number, doc: Catalog): State {
  const fresh = blank(version);
  let saved: any;
  try { saved = JSON.parse(raw || 'null'); } catch { return fresh; }
  if (!saved || saved.version !== version) return fresh;
  const known = (group: Group, id: unknown) => (typeof id === 'string' && find(doc, group, id) ? id : '');
  const zone = (doc.zones || []).some(z => z.id === saved.zoneId) ? saved.zoneId : '-';
  const seen = new Set<string>();
  return {
    version,
    ...(allowed(doc, saved.weightG, saved.tierCount) ? {weightG: saved.weightG, tierCount: saved.tierCount} : {weightG: 0, tierCount: 0}),
    shape: doc.shapes.includes(saved.shape) ? saved.shape : '',
    tiers: fresh.tiers.map((_, i) => ({
      spongeId: known('sponge', saved.tiers?.[i]?.spongeId),
      fillingIds: [...new Set<string>((saved.tiers?.[i]?.fillingIds || []).filter((id: unknown) => known('filling', id)))].slice(0, doc.maxFillings),
    })),
    frostingId: known('frosting', saved.frostingId),
    colorId: known('color', saved.colorId),
    finishId: known('finish', saved.finishId),
    decorations: (saved.decorations || []).filter((d: any) => known('decoration', d?.id) && !seen.has(d.id) && seen.add(d.id))
      .slice(0, doc.maxDecorations)
      .map((d: any) => ({id: d.id, quantity: clampQuantity(find(doc, 'decoration', d.id)!, d.quantity)})),
    zoneId: zone,
    day: /^\d{4}-\d{2}-\d{2}$/.test(saved.day) ? saved.day : '',
    window: typeof saved.window === 'string' ? saved.window : '',
    step: Number.isInteger(saved.step) ? Math.min(5, Math.max(0, saved.step)) : 0,
    editing: Number.isInteger(saved.editing) ? Math.min(2, Math.max(0, saved.editing)) : 0,
    plan: restorePlan(saved.plan),
  };
}

export const clampQuantity = (o: Option, value: unknown) =>
  Math.min(o.maxQuantity || 1, Math.max(1, Math.round(Number(value)) || 1));

// What the server is asked to price.
export const selection = (doc: Catalog, s: State) => ({
  weightG: s.weightG, tierCount: s.tierCount, shape: s.shape, tiers: s.tiers.slice(0, tierCount(doc, s)),
  frostingId: s.frostingId, colorId: s.colorId, finishId: s.finishId, decorations: s.decorations,
  delivery: s.zoneId !== '-', zoneId: s.zoneId === '-' ? '' : s.zoneId,
});

// What the renderers are asked to draw. What is not chosen stays plain.
export function visual(doc: Catalog, s: State): Spec {
  const look = (group: Group, id: string, plain: string) => find(doc, group, id)?.look || plain;
  return {
    shape: s.shape || 'round',
    color: look('color', s.colorId, 'ivory'),
    finish: look('finish', s.finishId, 'smooth'),
    frosting: look('frosting', s.frostingId, 'generic'),
    decorations: s.decorations.map(d => look('decoration', d.id, 'generic')),
    tiers: s.tiers.slice(0, tierCount(doc, s)).map(t => ({
      sponge: look('sponge', t.spongeId, 'generic'),
      fillings: t.fillingIds.map(id => look('filling', id, 'generic')),
    })),
  };
}

export const TIER_NAMES = (n: number) => (n === 1 ? ['Único'] : n === 2 ? ['De baixo', 'De cima'] : ['De baixo', 'Do meio', 'De cima']);

export function describe(doc: Catalog, s: State, mode: Mode): string {
  if (!sized(s)) return 'Suporte vazio: escolha o tamanho para ver o bolo.';
  const name = (group: Group, id: string) => find(doc, group, id)?.name;
  const shape = {round: ' redondo', square: ' quadrado'}[s.shape as 'round' | 'square'] || '';
  const parts = [`Bolo${shape}, ${kgText(s.weightG)} em ${tiersText(s.tierCount)}, vista ${{whole: 'inteira', cut: 'em corte', layers: 'em camadas'}[mode]}.`];
  s.tiers.slice(0, tierCount(doc, s)).forEach((t, i) => parts.push(
    `Andar ${i + 1}: massa ${name('sponge', t.spongeId) || 'não escolhida'}, recheio ${t.fillingIds.map(id => name('filling', id)).join(' e ') || 'não escolhido'}.`));
  for (const [label, group, id] of [['Cobertura', 'frosting', s.frostingId], ['Cor', 'color', s.colorId], ['Acabamento', 'finish', s.finishId]] as const) {
    if (name(group, id)) parts.push(`${label}: ${name(group, id)}.`);
  }
  if (s.decorations.length) parts.push(`Decoração: ${s.decorations.map(d => name('decoration', d.id)).join(', ')}.`);
  return parts.join(' ');
}
