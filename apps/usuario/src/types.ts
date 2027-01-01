// Shapes of the public API. Prices never come in the catalogue.
export interface Sizing { stepG: number; minG: number; maxG: number; }
export interface Portion { sliceG: number; onlyG: number; sweetsG: number; feastG: number; }
export interface Zone { id: string; name: string; }
export interface Catalog {
  portion: Portion; zones: Zone[] | null;
  productTypes?: ProductType[]; // the shop's products, already without prices
}
// A product built with the configuration engine. The customer gets the
// questions and the choices, never the prices; the server prices every answer.
export interface PChoice {
  id: string; name: string; look?: string; charge: string; included?: number; maxQuantity?: number; weightG?: number;
  edible?: boolean; contains?: string[]; mayContain?: string[]; allergensReviewed?: boolean;
  minQuantity?: number; step?: number; category?: string; note?: string;
  byWeight?: boolean; // a size sold by the kilo
  prices?: Record<string, {off?: boolean}>; // of a price table only what is not made
}
export interface PQuestion {
  id: string; groupId: string; name: string; hint?: string; interaction: 'single' | 'multi' | 'layers' | 'size' | 'text' | 'split';
  required: boolean; min: number; max: number; repeat?: string; visual?: string;
  visibleWhen?: {attr: string; in: string[]}[]; options: PChoice[];
  split?: {step: number; minEach: number; maxKinds: number};
}
export interface PRule { kind: 'requires' | 'excludes'; if: {attr: string; option: string}; then: {attr: string; option: string}[]; note?: string; }
export interface TierRule { tiers: number; minG?: number; off?: boolean; }
export interface ProductType {
  id: string; name: string; summary: string; drawing?: string; origin?: {templateKey: string}; quantity: {min: number; max: number; step: number};
  tiers?: {min: number; max: number}; tierFees?: TierRule[]; lot?: {size: number}; groups: {id: string; name: string; position: number}[];
  attributes: PQuestion[]; rules: PRule[];
  presets?: Preset[]; // ready-made starting points, only the ones the shop offers today
}
// A starting point of a product: the same questions, already answered. The estimate is the
// server's price for that configuration, when it is complete; the customer may change anything.
export interface Preset {
  id: string; name: string; summary?: string; featured?: boolean;
  selection: {quantity: number; tiers?: number; answers: {attr: string; tier?: number; options?: {id: string; quantity?: number}[]; text?: string}[]};
  estimateCents?: number; complete?: boolean;
}
export interface Customer { choose?: boolean;  cartKey: string; closed?: boolean; preview?: boolean; shopName: string; slug: string; name?: string; instagramUrl?: string; instagramLabel?: string; timezone?: string; paused?: string; full?: boolean; otherAccount?: boolean; }
export interface CartLine { label: string; amountCents: number | null; }
export interface Allergens { contains: string[]; mayContain: string[]; unknown: boolean; }
export interface CartExtra {
  kind: string; title: string; details: { label: string; value: string }[]; lines: CartLine[]; totalCents: number;
  complete: boolean; missing: string[]; weightG?: number;
}
export interface Cart {
  totalCents: number; floorCents: number; ceilingCents: number; partial: boolean; complete: boolean; missing: string[];
  leadDays: number; extras: CartExtra[]; deliveryCents: number; deliveryLine?: CartLine | null;
  allergens: Allergens; allergenNotice: string;
}
export interface Quote { catalogVersion: number; cart: Cart; }
