// What the drawing and the 3D model must agree on, so they show the same cake.
// What gets here: the platform's look keys, colours from its own tables and the
// words the customer typed to be written on the product, which are only painted
// on a canvas. Never prices, and never a name or a description typed by a shop.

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
  /** A pot's layers, bottom first, as "sponge:key" or "filling:key". */
  layers?: string[];
  /** How it is packed: 'bow', 'plastic', 'lid'. */
  pack?: string;
  /** 'metal', 'pearl' or 'rainbow' colour. */
  sheen?: string;
  /** Colour of the syrup that soaks the sponge, seen in the cut. */
  syrup?: string;
  /** The event: 'baby', 'reveal', 'baptism', 'month'... */
  theme?: string;
  /** What the customer typed to be written on it. */
  text?: string;
  /** How big it is among the sizes of the shop: 1 is the middle one. */
  scale?: number;
  /** The pieces of a tray of savouries or sweets. */
  tray?: {form: string; color: string}[];
  tiers: { sponge: string; fillings: string[] }[]; // bottom first; none: only the stand
}

export const COLORS: Record<'sponge' | 'filling' | 'color', Record<string, string>> = {
  sponge: {generic: '#E4D3B8', vanilla: '#EDCB85', chocolate: '#6A3D2B', 'red-velvet': '#9B2F3D', carrot: '#D68A35',
    cornmeal: '#F0C24E', orange: '#F0A93C', lemon: '#EFDD7E', coconut: '#F1E4C6'},
  filling: {generic: '#EBD7AE', brigadeiro: '#3E2016', 'milk-powder': '#F7EBC4', strawberry: '#CF4D66', 'dulce-de-leche': '#B5712F',
    'red-fruits': '#8E2444', 'vanilla-cream': '#F6E3AE', mousse: '#8A5A44'},
  // The last ones are what a topping looks like when the customer picked no colour.
  color: {ivory: '#F6ECD9', rose: '#EBBBC0', cocoa: '#5E392B', blue: '#BDD2DF', green: '#C4D4B8',
    chocolate: '#4A2717', ganache: '#2E170D', goiabada: '#A51E2D', milk: '#F4E2BC', lemon: '#F6EFB8', white: '#F7E9CB'},
};
// A key of the platform, or a colour read from the name of the option.
export const hue = (group: keyof typeof COLORS, key: string): string =>
  key.startsWith('#') ? key : COLORS[group][key] || COLORS[group].generic || COLORS[group].ivory;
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
  const turn = 27 * RAD, p = 12;
  // Half the sides of a square or of a rectangle.
  const [a0, b0] = shape === 'square' ? [r * .8, r * .8] : shape === 'rectangle' ? [r * 1.02, r * .66] : [0, 0];
  return a => {
    if (shape === 'heart') { // the point faces the viewer
      const s = Math.sin(a), h = 2 + 2 * s - s * Math.sqrt(Math.abs(Math.cos(a))) / (1.4 - s);
      const rho = r * (.66 + .18 * h);
      return [rho * Math.cos(a), rho * Math.sin(a) - r * .18];
    }
    if (shape === 'oval') return [r * 1.12 * Math.cos(a), r * .78 * Math.sin(a)];
    const lobed = shape === 'flower' ? .9 + .13 * Math.abs(Math.cos((a - turn) * 3))
      : shape === 'wavy' ? 1 + .045 * Math.cos(a * 16)
        : shape === 'star' ? .66 + .48 * (1 - Math.abs(((((a - Math.PI / 2) / (72 * RAD)) % 1) + 1) % 1 * 2 - 1)) ** 1.3
          : 0;
    if (lobed) return [r * lobed * Math.cos(a), r * lobed * Math.sin(a)];
    if (shape === 'half-moon') { // a crescent facing the viewer
      const outer = r * 1.05, bite = Math.max(0, Math.sin(a)) ** 2 * .55;
      return [outer * Math.cos(a), outer * Math.sin(a) * (1 - bite) - r * .1];
    }
    if (shape === 'octagon') {
      const slice = (((a - turn) % (45 * RAD)) + 45 * RAD) % (45 * RAD);
      const d = r * .924 / Math.cos(slice - 22.5 * RAD);
      return [d * Math.cos(a), d * Math.sin(a)];
    }
    const rho = a0 ? 1 / (Math.abs(Math.cos(a - turn) / a0) ** p + Math.abs(Math.sin(a - turn) / b0) ** p) ** (1 / p)
      : shape === 'hexagon' ? r * .866 / Math.cos(((((a - turn) % (60 * RAD)) + 60 * RAD) % (60 * RAD)) - 30 * RAD)
        : r;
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
