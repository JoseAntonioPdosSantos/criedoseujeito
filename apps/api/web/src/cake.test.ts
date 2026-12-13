import {expect, test} from 'bun:test';
import {describe, isDrawn, sized, visual} from './cake';
import {blank, broken, resize, toggle, weightOf, type Config} from './configured';
import type {PQuestion, ProductType} from './types';

const question = (id: string, visualRole: string, options: [string, string, object?][], extra: Partial<PQuestion> = {}): PQuestion => ({
  id, groupId: 'g', name: id, interaction: 'single', required: true, min: 0, max: 0, visual: visualRole || undefined,
  options: options.map(([oid, name, more]) => ({id: oid, name, look: oid, charge: 'fixed', ...more})), ...extra,
});
const cake: ProductType = {
  id: 'c', name: 'Bolo', summary: '', quantity: {min: 1, max: 1, step: 1}, tiers: {min: 1, max: 4}, groups: [], rules: [],
  tierFees: [{tiers: 2, minG: 2500}, {tiers: 4, off: true}],
  attributes: [
    question('tam', '', [['g1000', '1 kg', {weightG: 1000}], ['g3000', '3 kg', {weightG: 3000}]], {interaction: 'size'}),
    question('forma', 'shape', [['round', 'Redondo'], ['square', 'Quadrado']]),
    question('massa', 'sponge', [['chocolate', 'Chocolate'], ['vanilla', 'Baunilha']], {repeat: 'tier'}),
    question('cob', 'frosting', [['chantilly', 'Chantilly']]),
  ],
};
const pick = (c: Config, attr: number, id: string, tier = 0) => toggle(cake, c, cake.attributes[attr], tier, id);

test('a product with sponge or frosting has a drawing; the others do not', () => {
  expect(isDrawn(cake)).toBe(true);
  expect(isDrawn({...cake, attributes: [cake.attributes[0]]})).toBe(false);
});

test('the drawing waits for the size, then follows each answer by its visual role', () => {
  let c = pick(blank(cake).config, 2, 'chocolate');
  expect(sized(cake, c)).toBe(false);
  expect(visual(cake, c).tiers).toEqual([]);
  expect(describe(cake, c, 'whole')).toContain('escolha o tamanho');
  c = pick(pick(pick(c, 0, 'g3000'), 1, 'square'), 3, 'chantilly');
  c = pick(resize(cake, c, {tiers: 2}), 2, 'vanilla', 1);
  expect(visual(cake, c)).toMatchObject({shape: 'square', frosting: 'chantilly', color: 'ivory', finish: 'smooth',
    tiers: [{sponge: 'chocolate'}, {sponge: 'vanilla'}]});
  expect(describe(cake, c, 'cut')).toContain('Bolo quadrado, 3 kg em 2 andares, vista em corte.');
  expect(describe(cake, c, 'cut')).toContain('Andar 2: massa Baunilha');
});

test('the shop limits for tiers are explained', () => {
  const c = resize(cake, pick(blank(cake).config, 0, 'g1000'), {tiers: 2});
  expect(weightOf(cake, c)).toBe(1000);
  expect(broken(cake, c)).toEqual(['Para 2 andares o mínimo é 2,5 kg.']);
  expect(broken(cake, resize(cake, c, {tiers: 4}))).toContain('Esta quantidade de andares não está disponível.');
});
