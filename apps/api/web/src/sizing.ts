// The size of a cake is a weight and a number of tiers, chosen separately. The
// shop sets the limits; the server checks them again at every price and order.
import type {Catalog} from './types';

export const kgText = (g: number) => `${(g / 1000).toLocaleString('pt-BR')} kg`;
export const tiersText = (n: number) => (n === 1 ? '1 andar' : `${n} andares`);

export const rule = (doc: Catalog, tiers: number) => doc.sizing.tiers.find(r => r.count === tiers);
// Lightest cake with this many tiers; without a choice, the lightest of all.
export const minFor = (doc: Catalog, tiers: number) =>
  tiers ? Math.max(doc.sizing.minG, rule(doc, tiers)?.minG || 0) : Math.max(doc.sizing.minG, Math.min(...doc.sizing.tiers.map(r => r.minG)));
export const allowed = (doc: Catalog, weightG: number, tiers: number) =>
  !!rule(doc, tiers) && weightG > 0 && weightG % doc.sizing.stepG === 0 && weightG >= minFor(doc, tiers) && weightG <= doc.sizing.maxG;
export const roundUp = (grams: number, step: number) => Math.ceil(grams / step) * step;
// The first number of tiers that can hold this weight, for when none is chosen.
export const tiersFor = (doc: Catalog, weightG: number) => doc.sizing.tiers.find(r => allowed(doc, weightG, r.count))?.count || 0;
