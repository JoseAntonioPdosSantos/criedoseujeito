// Shapes of the public API. Prices never come in the catalogue.
export interface Option {
  id: string; name: string; look: string; charge: string; category?: string;
  included?: number; maxQuantity?: number;
}
export interface TierRule { count: number; minG: number; splitBps: number[]; }
export interface Sizing { stepG: number; minG: number; maxG: number; tiers: TierRule[]; }
export interface Portion { sliceG: number; onlyG: number; sweetsG: number; feastG: number; }
// One pick inside a product other than the festive cake. Prices never come here.
export interface Entry {
  id: string; name: string; category?: string; note?: string; slices?: number;
  min?: number; max?: number; step?: number; leadDays?: number;
  edible?: boolean; contains?: string[]; mayContain?: string[];
}
export interface SimpleCakes { flavors: Entry[]; sizes: Entry[]; toppings: Entry[]; maxQuantity: number; }
export interface SavoryPacks { kinds: Entry[]; packSize: number; maxPacks: number; maxKinds: number; stepPerKind: number; minPerKind: number; minTotal?: number; }
export interface Zone { id: string; name: string; }
export type Group = 'sponge' | 'filling' | 'frosting' | 'color' | 'finish' | 'decoration';
export interface Catalog {
  shapes: string[]; singleFlavor: boolean; maxFillings: number; maxDecorations: number;
  sizing: Sizing; portion: Portion; options: Partial<Record<Group, Option[]>>; zones: Zone[] | null;
  products?: { enabled: string[] }; // kinds of product the shop sells; absent in old catalogues
  simpleCakes?: SimpleCakes; savory?: SavoryPacks; shelf?: { items: Entry[] };
}
export interface Customer { shopName: string; name?: string; instagramUrl?: string; instagramLabel?: string; }
export interface Quote {
  catalogVersion: number; complete: boolean; partial: boolean; missing: string[];
  totalCents: number; weightG: number; servings: number; leadDays: number;
  terms: { mode: string; text: string; ceilingCents: number };
  lines: { label: string; amountCents: number | null }[];
  allergens: { contains: string[]; mayContain: string[]; unknown: boolean };
  allergenNotice: string;
  cart?: Cart; // the whole order, when the answer was asked for one
}
export interface CartLine { label: string; amountCents: number | null; }
export interface CartExtra { kind: string; title: string; details: { label: string; value: string }[]; lines: CartLine[]; totalCents: number; complete: boolean; missing: string[]; }
export interface Cart {
  totalCents: number; ceilingCents: number; partial: boolean; complete: boolean; missing: string[];
  leadDays: number; extras: CartExtra[]; deliveryCents: number;
  allergens: Quote['allergens']; allergenNotice: string;
}
