// What a configured product looks like: the drawing and the 3D model read the
// "visual" role of each question, never its name. Only the platform's look keys
// reach the renderers.
import {isOn, sizeChosen, sizeOf, tiersOf, weightOf, type Config} from './configured';
import {FAMILIES, type Family, type Mode, type Spec} from './render/shared';
import {kgText, tiersText} from './sizing';
import type {PQuestion, ProductType} from './types';

// A product with a drawing is built step by step, beside its preview.
export const isDrawn = (t: ProductType) => t.attributes.some(a => a.visual === 'sponge' || a.visual === 'frosting');
// The drawing appears once the size is known (at once for a product without sizes).
export const sized = (t: ProductType, c: Config) => !sizeOf(t) || sizeChosen(t, c);

// The drawing the shop chose; without a choice, the one of the model it came from.
const BY_MODEL: Record<string, Family> = {'bolo-confeitado': 'cake', 'bolo-casamento': 'wedding', 'bolo-tradicional': 'traditional',
  'bolo-caseiro': 'traditional', 'bolo-mini': 'mini', 'bolo-baby': 'mini', 'bolo-no-pote': 'pot'};
export const family = (t: ProductType): Family =>
  FAMILIES.find(f => f === t.drawing) ?? BY_MODEL[t.origin?.templateKey ?? ''] ?? (isDrawn(t) ? 'cake' : 'box');

const MAX_TIERS = 3; // what the renderers draw

function chosen(t: ProductType, c: Config, role: string, tier: number) {
  return t.attributes.filter(a => a.visual === role)
    .flatMap(a => a.options.filter(o => isOn(c, a, a.repeat === 'tier' ? tier : 0, o.id)));
}

export function visual(t: ProductType, c: Config): Spec {
  const look = (role: string, tier: number, plain: string) => chosen(t, c, role, tier)[0]?.look || plain;
  return {
    family: family(t),
    shape: look('shape', 0, 'round'),
    color: look('color', 0, 'ivory'),
    finish: look('finish', 0, 'smooth'),
    frosting: look('frosting', 0, 'generic'),
    decorations: chosen(t, c, 'decoration', 0).map(o => o.look || 'generic'),
    tiers: sized(t, c) ? Array.from({length: Math.min(tiersOf(t, c), MAX_TIERS)}, (_, i) => ({
      sponge: look('sponge', i, 'generic'),
      fillings: chosen(t, c, 'filling', i).map(o => o.look || 'generic'),
    })) : [],
  };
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
