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
  products?: { enabled: string[] }; // fixed kinds the shop sells (only the festive cake now)
  productTypes?: ProductType[]; // the shop's own products, already without prices
}
// A product the shop built with the configuration engine. The customer gets the
// questions and the choices, never the prices; the server prices every answer.
export interface PChoice {
  id: string; name: string; look?: string; charge: string; included?: number; maxQuantity?: number; weightG?: number;
  edible?: boolean; contains?: string[]; mayContain?: string[]; allergensReviewed?: boolean;
  minQuantity?: number; step?: number; category?: string; note?: string;
}
export interface PQuestion {
  id: string; groupId: string; name: string; hint?: string; interaction: 'single' | 'multi' | 'layers' | 'size' | 'text' | 'split';
  required: boolean; min: number; max: number; repeat?: string; visual?: string;
  visibleWhen?: {attr: string; in: string[]}[]; options: PChoice[];
  split?: {step: number; minEach: number; maxKinds: number};
}
export interface PRule { kind: 'requires' | 'excludes'; if: {attr: string; option: string}; then: {attr: string; option: string}[]; note?: string; }
export interface ProductType {
  id: string; name: string; summary: string; quantity: {min: number; max: number; step: number};
  tiers?: {min: number; max: number}; lot?: {size: number}; groups: {id: string; name: string; position: number}[];
  attributes: PQuestion[]; rules: PRule[];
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
  totalCents: number; floorCents?: number; ceilingCents: number; partial: boolean; complete: boolean; missing: string[];
  leadDays: number; extras: CartExtra[]; deliveryCents: number;
  allergens: Quote['allergens']; allergenNotice: string;
}
