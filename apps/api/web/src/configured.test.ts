import {expect, test} from 'bun:test';
import {blank, broken, pending, prune, restore, setUnits, slots, toggle, words} from './configured';
import type {Catalog, ProductType} from './types';

const opt = (id: string, name: string, charge = 'fixed', extra = {}) => ({id, name, charge, ...extra});
const tarte: ProductType = {
  id: 't', name: 'Torta', summary: '', quantity: {min: 1, max: 5, step: 1}, tiers: {min: 1, max: 3},
  groups: [{id: 'g', name: 'Torta', position: 1}],
  attributes: [
    {id: 'tipo', groupId: 'g', name: 'Tipo', interaction: 'single', required: true, min: 0, max: 0, options: [opt('a', 'Limão'), opt('b', 'Chocolate')]},
    {id: 'cal', groupId: 'g', name: 'Calda', interaction: 'single', required: true, min: 0, max: 0, visibleWhen: [{attr: 'tipo', in: ['b']}], options: [opt('q', 'Quente'), opt('f', 'Fria')]},
    {id: 'rec', groupId: 'g', name: 'Recheio', interaction: 'multi', required: false, min: 0, max: 2, repeat: 'tier', options: [opt('x', 'Doce de leite'), opt('y', 'Creme'), opt('z', 'Frutas')]},
    {id: 'vela', groupId: 'g', name: 'Velas', interaction: 'multi', required: false, min: 0, max: 0, options: [opt('v', 'Vela', 'per_unit', {maxQuantity: 4})]},
  ],
  rules: [{kind: 'excludes', if: {attr: 'tipo', option: 'a'}, then: [{attr: 'rec', option: 'z'}], note: 'Limão não leva frutas.'}],
};
const doc = {productTypes: [tarte]} as unknown as Catalog;

test('a question with a condition appears only when the earlier answer allows it', () => {
  let c = blank(tarte).config;
  expect(slots(tarte, c).map(s => s.title)).toEqual(['Tipo', 'Recheio', 'Velas']);
  c = toggle(tarte, c, tarte.attributes[0], 0, 'b');
  expect(slots(tarte, c).map(s => s.title)).toEqual(['Tipo', 'Calda', 'Recheio', 'Velas']);
  expect(pending(tarte, c)).toEqual(['Calda']);
});

test('changing the earlier answer drops the answers that depended on it', () => {
  let c = toggle(tarte, blank(tarte).config, tarte.attributes[0], 0, 'b');
  c = toggle(tarte, c, tarte.attributes[1], 0, 'q');
  expect(c.answers.map(a => a.attr)).toEqual(['tipo', 'cal']);
  c = toggle(tarte, c, tarte.attributes[0], 0, 'a');
  expect(c.answers.map(a => a.attr)).toEqual(['tipo']);
});

test('a repeating question is asked once for each tier, and fewer tiers drop the extra answers', () => {
  let c = {...blank(tarte).config, tiers: 3};
  expect(slots(tarte, c).filter(s => s.attr.id === 'rec').map(s => s.title)).toEqual(['Recheio · andar 1', 'Recheio · andar 2', 'Recheio · andar 3']);
  c = toggle(tarte, c, tarte.attributes[2], 2, 'x');
  expect(c.answers).toHaveLength(1);
  c = prune(tarte, {...c, tiers: 2});
  expect(c.answers).toHaveLength(0);
});

test('a multiple answer stops at its limit, a required single one cannot be emptied', () => {
  let c = blank(tarte).config;
  const rec = tarte.attributes[2];
  c = toggle(tarte, toggle(tarte, toggle(tarte, c, rec, 0, 'x'), rec, 0, 'y'), rec, 0, 'z');
  expect(c.answers[0].options!.map(o => o.id)).toEqual(['x', 'y']);
  c = toggle(tarte, c, tarte.attributes[0], 0, 'a');
  expect(toggle(tarte, c, tarte.attributes[0], 0, 'a')).toEqual(c);
});

test('units are held between 0 and the option limit', () => {
  const vela = tarte.attributes[3];
  let c = setUnits(tarte, blank(tarte).config, vela, 0, 'v', 9);
  expect(c.answers[0].options).toEqual([{id: 'v', quantity: 4}]);
  c = setUnits(tarte, c, vela, 0, 'v', 0);
  expect(c.answers).toEqual([]);
});

test('the shop\'s own sentence explains a broken rule', () => {
  let c = toggle(tarte, blank(tarte).config, tarte.attributes[0], 0, 'a');
  c = toggle(tarte, c, tarte.attributes[2], 0, 'z');
  expect(broken(tarte, c)).toEqual(['Limão não leva frutas.']);
});

test('words and restore', () => {
  let c = toggle(tarte, blank(tarte).config, tarte.attributes[0], 0, 'a');
  c = setUnits(tarte, c, tarte.attributes[3], 0, 'v', 2);
  expect(words(tarte, c)).toEqual({title: '1 × Torta', detail: 'Tipo: Limão · Velas: 2 Vela'});
  expect(restore(doc, JSON.parse(JSON.stringify({productId: 't', config: c})))?.config).toEqual(c);
  expect(restore(doc, {productId: 'x', config: c})).toBeUndefined();
  expect(restore(doc, {productId: 't', config: {...c, quantity: 9}})).toBeUndefined();
  const gone = {productId: 't', config: {...c, answers: [{attr: 'tipo', tier: 0, options: [{id: 'sumiu'}]}]}};
  expect(restore(doc, gone)?.config.answers).toEqual([]);
});

// ---- a quantity divided among options ----
import {bumpSplit, bumpUnits, splitRules, splitSum} from './configured';
import {onlyCake, restoreLines, sells} from './extras';

const kind = (id: string, name: string, category?: string) => ({id, name, charge: 'fixed', ...(category ? {category} : {})});
const cento: ProductType = {
  id: 'cento', name: 'Salgados', summary: '', quantity: {min: 50, max: 500, step: 25}, lot: {size: 100}, groups: [], rules: [],
  attributes: [{id: 's', groupId: 'g', name: 'Salgados', interaction: 'split', required: true, min: 0, max: 0, split: {step: 25, minEach: 25, maxKinds: 4},
    options: [kind('co', 'Coxinha', 'Fritos'), kind('em', 'Empada', 'Assados'), kind('qu', 'Quibe'), kind('ri', 'Risole'), kind('qi', 'Quiche')]}],
};

test('the lots go 25 at a time, from the least, and stop at the total and at the kinds allowed', () => {
  const attr = cento.attributes[0];
  let c = blank(cento).config; // 50 salgados
  expect(splitRules(cento, c, attr)).toMatchObject({units: 50, step: 25, min: 25, maxKinds: 2});
  c = bumpSplit(cento, c, attr, 'co', 1);
  expect(c.answers[0].options).toEqual([{id: 'co', quantity: 25}]);
  c = bumpSplit(cento, bumpSplit(cento, c, attr, 'em', 1), attr, 'qu', 1); // a third kind does not fit in 50
  expect(c.answers[0].options!.map(o => o.id)).toEqual(['co', 'em']);
  expect(splitSum(c, attr)).toBe(50);
  expect(bumpSplit(cento, c, attr, 'co', 1)).toBe(c); // the total is full
  expect(pending(cento, c)).toEqual([]);
  c = bumpSplit(cento, c, attr, 'em', -1);
  expect(pending(cento, c)).toEqual(['dividir os 50 (25 escolhidos)']);
});

test('a smaller quantity keeps the choices that still fit', () => {
  const attr = cento.attributes[0];
  let c = {...blank(cento).config, quantity: 100};
  for (const id of ['co', 'em']) c = bumpSplit(cento, bumpSplit(cento, c, attr, id, 1), attr, id, 1);
  expect(splitSum(c, attr)).toBe(100);
  c = prune(cento, {...c, quantity: 50});
  expect(splitSum(c, attr)).toBe(50);
});

test('a per-unit option goes to its least first, then by its step', () => {
  const pao = {id: 'p', name: 'Pão', charge: 'per_unit', minQuantity: 6, step: 6, maxQuantity: 60};
  expect(bumpUnits(pao, 0, 1)).toBe(6);
  expect(bumpUnits(pao, 6, 1)).toBe(12);
  expect(bumpUnits(pao, 60, 1)).toBe(60);
  expect(bumpUnits(pao, 6, -1)).toBe(0);
  expect(bumpUnits(pao, 12, -1)).toBe(6);
});

test('a shop with only products of its own has no cake page, and the festive cake alone is the old page', () => {
  expect(sells({products: {enabled: []}} as unknown as Catalog)).toEqual([]);
  expect(onlyCake({products: {enabled: ['festive_cake']}} as unknown as Catalog)).toBe(true);
  expect(onlyCake({products: {enabled: ['festive_cake']}, productTypes: [tarte]} as unknown as Catalog)).toBe(false);
  expect(onlyCake({products: {enabled: []}, productTypes: [tarte]} as unknown as Catalog)).toBe(false);
  const raw = JSON.stringify({version: 3, lines: [{kind: 'configured', productId: 't', config: {quantity: 1, tiers: 1, answers: [{attr: 'tipo', tier: 0, options: [{id: 'a'}]}]}}, {kind: 'simple_cake'}]});
  expect(restoreLines(raw, 3, doc)).toHaveLength(1);
  expect(restoreLines(raw, 4, doc)).toEqual([]);
});
