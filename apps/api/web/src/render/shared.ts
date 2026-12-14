// What the drawing and the 3D model must agree on, so they show the same cake.
// Only the platform's look keys get here: never prices or text typed by a shop.

export type Mode = 'whole' | 'cut' | 'layers';
// One drawing per kind of product; a shop picks it in the panel.
export type Family = 'cake' | 'wedding' | 'traditional' | 'mini' | 'pot' | 'savory' | 'sweets' | 'box';
export const FAMILIES: Family[] = ['cake', 'wedding', 'traditional', 'mini', 'pot', 'savory', 'sweets', 'box'];

export interface Spec {
  family?: Family;
  shape: string;                 // 'round' | 'square'
  color: string;
  finish: string;                // 'smooth' | 'drip' | 'naked'
  frosting: string;
  decorations: string[];
  tiers: { sponge: string; fillings: string[] }[]; // bottom first; none: only the stand
}

export const COLORS: Record<'sponge' | 'filling' | 'color', Record<string, string>> = {
  sponge: {generic: '#E4D3B8', vanilla: '#EDCB85', chocolate: '#6A3D2B', 'red-velvet': '#9B2F3D', carrot: '#D68A35'},
  filling: {generic: '#EBD7AE', brigadeiro: '#3E2016', 'milk-powder': '#F7EBC4', strawberry: '#CF4D66', 'dulce-de-leche': '#B5712F'},
  color: {ivory: '#F6ECD9', rose: '#EBBBC0', cocoa: '#5E392B', blue: '#BDD2DF', green: '#C4D4B8'},
};
export const hue = (group: keyof typeof COLORS, key: string): string =>
  COLORS[group][key] || COLORS[group].generic || COLORS[group].ivory;
export const dripColor = (color: string) => (color === 'cocoa' ? '#F4E4B8' : '#47231A');

// Radius and height of each tier, by number of tiers (drawing units).
export const RADII = [[116], [126, 84], [132, 98, 66]];
export const HEIGHTS = [[104], [88, 76], [74, 66, 58]];
// Sponge, filling, sponge, filling, sponge: where each layer of a tier ends.
export const LAYERS = [0, .27, .365, .635, .73, 1];

const RAD = Math.PI / 180;
export const CUT_FROM = 42 * RAD, CUT_TO = 138 * RAD; // the missing slice faces the viewer

// The floor plan: a circle or a rounded square seen at an angle. Angle π/2 is the front.
export function footprint(shape: string, r: number): (a: number) => [number, number] {
  const round = shape !== 'square', side = r * .8, turn = 27 * RAD, p = 12;
  return a => {
    const rho = round ? r : side / (Math.abs(Math.cos(a - turn)) ** p + Math.abs(Math.sin(a - turn)) ** p) ** (1 / p);
    return [rho * Math.cos(a), rho * Math.sin(a)];
  };
}

// Seeded, so textures and decorations do not jump around at every choice.
export function random(seed: number): () => number {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shade(hex: string, f: number): string {
  return '#' + [1, 3, 5].map(i => {
    const c = parseInt(hex.slice(i, i + 2), 16), v = f < 0 ? c * (1 + f) : c + (255 - c) * f;
    return Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0');
  }).join('');
}
