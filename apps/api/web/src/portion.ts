// How much cake a party needs. It is a guide for choosing a size, never a price:
// what the order costs still comes from the server. A "fatia" of the shop's
// sizes is taken as 100 g of finished cake, the usual rule of thumb.
import type {Portion as Rules, Size} from './types';

export type Party = 'only' | 'sweets' | 'feast';
export type Slice = 'small' | 'normal' | 'large';
export interface Plan { guests: number; party: Party; slice: Slice; kids: boolean; }

export const MAX_GUESTS = 300;

export const PARTIES: {value: Party; name: string; note: string}[] = [
  {value: 'only', name: 'Só o bolo', note: 'é a única sobremesa'},
  {value: 'sweets', name: 'Bolo e docinhos', note: 'festa comum'},
  {value: 'feast', name: 'Mesa farta', note: 'várias sobremesas'},
];
// What the shop decided; the usual rule of thumb until it does.
export const USUAL: Rules = {sliceG: 100, onlyG: 150, sweetsG: 100, feastG: 60};
export const SLICES: {value: Slice; name: string; note: string; factor: number}[] = [
  {value: 'small', name: 'Pequena', note: 'um pedacinho', factor: 0.8},
  {value: 'normal', name: 'Normal', note: 'a padrão', factor: 1},
  {value: 'large', name: 'Generosa', note: 'quem repete', factor: 1.25},
];

export const blankPlan = (): Plan => ({guests: 0, party: 'sweets', slice: 'normal', kids: false});

// Grams of cake for each guest.
export function perGuest(p: Plan, rules: Rules = USUAL): number {
  const base = {only: rules.onlyG, sweets: rules.sweetsG, feast: rules.feastG}[p.party];
  const factor = SLICES.find(x => x.value === p.slice)!.factor;
  return Math.round(base * factor * (p.kids ? 0.8 : 1));
}

export interface Advice {
  grams: number; perGuest: number; kg: number; // kg is rounded up to half a kilo
  slices: number; // slices of 100 g
  size?: Size; // the smallest size that is enough
  tight?: Size; // a smaller one that is only a little short
  spare: number; // slices left over in that size
  short: number; // slices missing even in the biggest size
  roomy: boolean; // even the smallest enough size is much more than needed
}

export function advise(p: Plan, sizes: Size[], rules: Rules = USUAL): Advice | undefined {
  if (!(p.guests >= 1)) return undefined;
  const each = perGuest(p, rules), grams = p.guests * each;
  const slices = Math.ceil(grams / rules.sliceG);
  const ordered = [...sizes].sort((a, b) => a.servings - b.servings);
  const size = ordered.find(s => s.servings >= slices);
  const biggest = ordered[ordered.length - 1];
  // Within 15% of the need counts as a tight fit worth showing next to it.
  const tight = ordered.filter(s => s.servings < slices && s.servings >= Math.ceil(slices * 0.85) && s !== size).pop();
  return {
    grams, perGuest: each, kg: Math.ceil(grams / 500) / 2, slices, size, tight,
    spare: size ? size.servings - slices : 0,
    short: size || !biggest ? 0 : slices - biggest.servings,
    roomy: !!size && size.servings > 2 * slices + 2,
  };
}

// Restores a saved plan, trusting nothing of it.
export function restorePlan(raw: any): Plan {
  const fresh = blankPlan();
  if (!raw || typeof raw !== 'object') return fresh;
  const guests = Math.round(Number(raw.guests));
  return {
    guests: guests >= 1 && guests <= MAX_GUESTS ? guests : 0,
    party: PARTIES.some(x => x.value === raw.party) ? raw.party : fresh.party,
    slice: SLICES.some(x => x.value === raw.slice) ? raw.slice : fresh.slice,
    kids: raw.kids === true,
  };
}
