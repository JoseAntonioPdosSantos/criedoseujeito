// Shapes of the public API. Prices never come in the catalogue.
export interface Option {
  id: string; name: string; look: string; charge: string; category?: string;
  included?: number; maxQuantity?: number;
}
export interface TierRule { count: number; minG: number; splitBps: number[]; }
export interface Sizing { stepG: number; minG: number; maxG: number; tiers: TierRule[]; }
export interface Portion { sliceG: number; onlyG: number; sweetsG: number; feastG: number; }
export interface Zone { id: string; name: string; }
export type Group = 'sponge' | 'filling' | 'frosting' | 'color' | 'finish' | 'decoration';
export interface Catalog {
  shapes: string[]; singleFlavor: boolean; maxFillings: number; maxDecorations: number;
  sizing: Sizing; portion: Portion; options: Partial<Record<Group, Option[]>>; zones: Zone[] | null;
  products?: { enabled: string[] }; // kinds of product the shop sells; absent in old catalogues
}
export interface Customer { shopName: string; name?: string; instagramUrl?: string; instagramLabel?: string; }
export interface Quote {
  catalogVersion: number; complete: boolean; partial: boolean; missing: string[];
  totalCents: number; weightG: number; servings: number; leadDays: number;
  terms: { mode: string; text: string; ceilingCents: number };
  lines: { label: string; amountCents: number | null }[];
  allergens: { contains: string[]; mayContain: string[]; unknown: boolean };
  allergenNotice: string;
}
