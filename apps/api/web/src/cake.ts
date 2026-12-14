// What a configured product looks like: the drawing and the 3D model read the
// "visual" role of each question, never its name. Only the platform's look keys
// reach the renderers.
import {layerOf, lookOf, pieceOf, plain, roleOf, type Role} from './looks';
import {isOn, sizeChosen, sizeOf, tiersOf, weightOf, type Config} from './configured';
import {COLORS, FAMILIES, type Family, type Mode, type Spec} from './render/shared';
import {kgText, tiersText} from './sizing';
import type {PQuestion, ProductType} from './types';

// A product with a drawing is built step by step, beside its preview.
export const isDrawn = (t: ProductType) => t.attributes.some(a => a.visual === 'sponge' || a.visual === 'frosting');
// The drawing appears once the size is known (at once for a product without sizes).
export const sized = (t: ProductType, c: Config) => !sizeOf(t) || sizeChosen(t, c);

// The drawing the shop chose; without a choice, the one of the model it came
// from, and for the shop's own products the one its name asks for.
const BY_MODEL: Record<string, Family> = {'bolo-confeitado': 'cake', 'bolo-casamento': 'wedding', 'bolo-tradicional': 'traditional',
  'bolo-caseiro': 'traditional', 'bolo-mini': 'mini', 'bolo-baby': 'mini', 'bolo-no-pote': 'pot'};
const BY_NAME: [Family, RegExp][] = [['savory', /salgad/], ['sweets', /docinh|doces|brigadeir/], ['pot', /pote|copo/],
  ['wedding', /casamento|noiva/], ['mini', /\bmini\b|bento|baby/], ['traditional', /caseiro|tradicional|fatia/]];
export const family = (t: ProductType): Family =>
  FAMILIES.find(f => f === t.drawing) ?? BY_MODEL[t.origin?.templateKey ?? ''] ?? BY_NAME.find(([, words]) => words.test(plain(t.name)))?.[0]
  ?? (isDrawn(t) ? 'cake' : t.attributes.some(a => a.interaction === 'split') ? 'savory' : 'box');

const MAX_TIERS = 3; // what the renderers draw

// The options picked in the questions of a role. The words on screen use only
// the roles the shop declared; the drawing also guesses the others.
function chosen(t: ProductType, c: Config, role: string, tier: number, guess = false) {
  return t.attributes.filter(a => (guess ? roleOf(a) : a.visual) === role)
    .flatMap(a => a.options.filter(o => isOn(c, a, a.repeat === 'tier' ? tier : 0, o.id)));
}

// The pot's layers, in the order the customer stacked them.
function stacked(t: ProductType, c: Config): string[] {
  return t.attributes.filter(a => a.interaction === 'layers').flatMap(a =>
    (c.answers.find(r => r.attr === a.id)?.options ?? []).map(p => layerOf(a.options.find(o => o.id === p.id)?.name ?? '')));
}

// anySize draws the body even before the size is chosen, for the preview that
// has no empty stand to show.
export function visual(t: ProductType, c: Config, anySize = false): Spec {
  const looks = (role: Role, tier: number) => chosen(t, c, role, tier, true).map(o => lookOf(role, o));
  const look = (role: Role, plain: string, tier = 0) => looks(role, tier).find(k => k !== 'generic') ?? plain;
  // A topping the drawing does not know still shows as a cream; 'generic' is none.
  const coats = looks('frosting', 0);
  const [frosting, own] = (coats.find(k => k !== 'generic') ?? (coats.length ? 'buttercream' : 'generic')).split('#');
  // A topping has its own colour (chocolate is brown) unless a colour was picked.
  const tint = own ? `#${own}` : frosting in COLORS.color ? frosting : family(t) === 'traditional' ? 'white' : 'ivory';
  const [color, sheen] = look('color', tint).split('/');
  // Accessories and structures only show what they name.
  const extras = [...looks('accessory', 0), ...looks('structure', 0)].filter(k => k !== 'generic');
  return {
    family: family(t),
    shape: look('shape', ''),
    color: color === 'rainbow' ? 'ivory' : color,
    sheen: color === 'rainbow' ? 'rainbow' : sheen ?? '',
    finish: look('finish', 'smooth'),
    frosting,
    decorations: [...looks('decoration', 0), ...extras],
    layers: stacked(t, c),
    pack: look('package', ''),
    syrup: look('syrup', ''),
    theme: look('theme', ''),
    text: written(t, c) || initial(t, c),
    scale: scaleOf(t, c),
    tray: tray(t, c),
    tiers: anySize || sized(t, c) ? Array.from({length: Math.max(1, Math.min(tiersOf(t, c), MAX_TIERS))}, (_, i) => ({
      sponge: look('sponge', 'generic', i),
      fillings: looks('filling', i),
    })) : [],
  };
}

// What the customer typed to go on the product.
const written = (t: ProductType, c: Config) => t.attributes.filter(a => a.interaction === 'text' && /topo|nome|frase|personaliz|mensagem/.test(plain(a.name)))
  .map(a => c.answers.find(r => r.attr === a.id)?.text?.trim() ?? '').find(Boolean)?.slice(0, 40) ?? '';

// A number or letter cake shows the age or the initial the customer typed.
const initial = (t: ProductType, c: Config) => t.attributes.filter(a => a.interaction === 'text' && /idade|letra|numero|inicial/.test(plain(a.name)))
  .map(a => c.answers.find(r => r.attr === a.id)?.text?.trim() ?? '').find(Boolean)?.slice(0, 40) ?? '';

// From the smallest to the biggest size the shop sells, the drawing grows.
function scaleOf(t: ProductType, c: Config): number {
  const size = sizeOf(t);
  if (!size || size.options.length < 2) return 1;
  const id = c.answers.find(a => a.attr === size.id && a.options?.length)?.options![0].id;
  const at = size.options.findIndex(o => o.id === id);
  return at < 0 ? 1 : .84 + .28 * at / (size.options.length - 1);
}

// The pieces on the tray, in proportion to how many of each were asked.
function tray(t: ProductType, c: Config): {form: string; color: string}[] {
  const picked = t.attributes.filter(a => a.interaction === 'split' || /salgad|docinh|doces|sabor/.test(plain(a.name))).flatMap(a =>
    (c.answers.find(r => r.attr === a.id)?.options ?? []).map(p => ({
      piece: pieceOf(a.options.find(o => o.id === p.id)?.name ?? ''), n: p.quantity ?? 1})));
  if (!picked.length || !['savory', 'sweets'].includes(family(t))) return [];
  const total = picked.reduce((sum, p) => sum + p.n, 0), room = 20;
  const shares = picked.map(p => ({...p, share: Math.max(1, Math.round(p.n / total * room))}));
  // Alternate the kinds, so the tray does not look sorted into heaps.
  const out: {form: string; color: string}[] = [];
  for (let k = 0; out.length < room + 4 && shares.some(p => p.share > k); k++) for (const p of shares) if (p.share > k) out.push(p.piece);
  return out;
}

// Which views make sense: a slice needs something inside, layers need a stack.
export function views(t: ProductType): Mode[] {
  const has = t.attributes.some(a => a.interaction === 'layers' || roleOf(a) === 'filling');
  const f = family(t);
  if (!has) return ['whole'];
  if (f === 'cake' || f === 'wedding' || f === 'mini') return ['whole', 'cut', 'layers'];
  if (f === 'pot') return ['whole', 'layers'];
  return f === 'traditional' ? ['whole', 'cut'] : ['whole'];
}

// The size in words: the shop's own name of a size sold by the unit ("20 cm"),
// the weight of one sold by the kilo, and the total weight across tiers.
export function sizeText(t: ProductType, c: Config): string {
  const size = sizeOf(t);
  if (!size) return '';
  const id = c.answers.find(a => a.attr === size.id && a.options?.length)?.options![0].id;
  const byUnit = size.repeat !== 'tier' && size.options.some(o => o.id === id && !o.byWeight);
  if (!byUnit && weightOf(t, c)) return kgText(weightOf(t, c));
  return Array.from({length: size.repeat === 'tier' ? tiersOf(t, c) : 1}, (_, i) => answerNames(c, size, i)).filter(Boolean).join(' e ');
}

export const answerNames = (c: Config, attr: PQuestion, tier: number) => {
  const reply = c.answers.find(a => a.attr === attr.id && (a.tier ?? 0) === (attr.repeat === 'tier' ? tier : 0));
  if (attr.interaction === 'text') return reply?.text?.trim() ?? '';
  return (reply?.options ?? []).map(p => {
    const name = attr.options.find(o => o.id === p.id)?.name ?? '';
    return p.quantity && p.quantity > 1 ? `${name} × ${p.quantity}` : name;
  }).join(', ');
};

export function describe(t: ProductType, c: Config, mode: Mode): string {
  if (!sized(t, c)) return 'Suporte vazio: escolha o tamanho para ver o bolo.';
  const spec = visual(t, c);
  const shape = chosen(t, c, 'shape', 0).length ? {round: ' redondo', square: ' quadrado'}[spec.shape as 'round' | 'square'] || '' : '';
  const size = [sizeText(t, c), `em ${tiersText(tiersOf(t, c))}`].filter(Boolean).join(' ');
  const parts = [`Bolo${shape}, ${size}, vista ${{whole: 'inteira', cut: 'em corte', layers: 'em camadas'}[mode]}.`];
  const names = (role: string, tier: number) => chosen(t, c, role, tier).map(o => o.name).join(' e ');
  spec.tiers.forEach((_, i) => parts.push(`Andar ${i + 1}: massa ${names('sponge', i) || 'não escolhida'}, recheio ${names('filling', i) || 'não escolhido'}.`));
  for (const [label, role] of [['Cobertura', 'frosting'], ['Cor', 'color'], ['Acabamento', 'finish'], ['Decoração', 'decoration']]) {
    if (names(role, 0)) parts.push(`${label}: ${names(role, 0)}.`);
  }
  return parts.join(' ');
}
