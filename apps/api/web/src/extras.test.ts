import {describe, expect, test} from 'bun:test';
import {bumpItem, bumpKind, onlyCake, resizePacks, restoreLines, savoryRules, sells, units, type SavoryLine} from './extras';
import type {Catalog} from './types';

const kind = (id: string) => ({id, name: id});
const doc = (over: Partial<Catalog> = {}): Catalog => ({
  shapes: [], singleFlavor: false, maxFillings: 1, maxDecorations: 0, sizing: {} as any, portion: {} as any, options: {}, zones: null,
  products: {enabled: ['festive_cake', 'simple_cake', 'savory_pack', 'item']},
  simpleCakes: {flavors: [kind('fuba')], sizes: [kind('p')], toppings: [kind('choc')], maxQuantity: 3},
  savory: {kinds: [kind('coxinha'), kind('empada'), kind('risole')], packSize: 100, maxPacks: 3, maxKinds: 2, stepPerKind: 25, minPerKind: 25},
  shelf: {items: [{id: 'pao', name: 'Pão', min: 6, step: 6, max: 60}]},
  ...over,
});
const pack = (packs: number, kinds: SavoryLine['kinds'] = []): SavoryLine => ({kind: 'savory_pack', packs, kinds});

describe('products of a shop', () => {
  test('an old catalogue sells only the festive cake', () => {
    const old = doc({products: undefined});
    expect(sells(old)).toEqual(['festive_cake']);
    expect(onlyCake(old)).toBe(true);
    expect(onlyCake(doc())).toBe(false);
  });
});

describe('savouries', () => {
  test('lots of 25, the pack of 100 fills up and stops', () => {
    const d = doc();
    let kinds = bumpKind(d, pack(1), 'coxinha', 1);
    expect(kinds).toEqual([{id: 'coxinha', quantity: 25}]);
    for (let i = 0; i < 5; i++) kinds = bumpKind(d, pack(1, kinds), 'coxinha', 1);
    expect(units(kinds)).toBe(100);
    kinds = bumpKind(d, pack(1, [{id: 'coxinha', quantity: 50}]), 'empada', 1);
    kinds = bumpKind(d, pack(1, kinds), 'empada', 1);
    expect(units(kinds)).toBe(100);
    expect(bumpKind(d, pack(1, kinds), 'empada', 1)).toEqual(kinds);
  });
  test('no more kinds than the pack allows', () => {
    const d = doc();
    const two = [{id: 'coxinha', quantity: 25}, {id: 'empada', quantity: 25}];
    expect(bumpKind(d, pack(1, two), 'risole', 1)).toEqual(two);
    expect(bumpKind(d, pack(2, two), 'risole', 1)).toHaveLength(3); // two packs, up to four kinds
  });
  test('taking a lot off, down to nothing', () => {
    const d = doc();
    expect(bumpKind(d, pack(1, [{id: 'coxinha', quantity: 50}]), 'coxinha', -1)).toEqual([{id: 'coxinha', quantity: 25}]);
    expect(bumpKind(d, pack(1, [{id: 'coxinha', quantity: 25}]), 'coxinha', -1)).toEqual([]);
  });
  test('fewer packs drop what no longer fits', () => {
    const d = doc();
    const two = pack(2, [{id: 'coxinha', quantity: 100}, {id: 'empada', quantity: 100}]);
    expect(resizePacks(d, two, 1).kinds).toEqual([{id: 'coxinha', quantity: 100}]);
    expect(savoryRules(d, 2).total).toBe(200);
  });
});

describe('shelf items', () => {
  const bread = {id: 'pao', name: 'Pão', min: 6, step: 6, max: 60};
  test('first tap gives the least, then lots, never over the most', () => {
    expect(bumpItem(bread, 0, 1)).toBe(6);
    expect(bumpItem(bread, 6, 1)).toBe(12);
    expect(bumpItem(bread, 60, 1)).toBe(60);
    expect(bumpItem(bread, 6, -1)).toBe(0);
    expect(bumpItem(bread, 12, -1)).toBe(6);
  });
});

describe('a saved cart', () => {
  const saved = (lines: unknown[], version = 3) => JSON.stringify({version, lines});
  test('keeps what the shop still offers', () => {
    const ok = {kind: 'simple_cake', flavorId: 'fuba', sizeId: 'p', toppingId: '', quantity: 2};
    expect(restoreLines(saved([ok]), 3, doc())).toEqual([ok]);
  });
  test('drops lines of another version, unknown choices and products turned off', () => {
    const ok = {kind: 'simple_cake', flavorId: 'fuba', sizeId: 'p', toppingId: '', quantity: 2};
    expect(restoreLines(saved([ok], 2), 3, doc())).toEqual([]);
    expect(restoreLines(saved([{...ok, flavorId: 'x'}, {...ok, quantity: 9}, {...ok, toppingId: 'x'}]), 3, doc())).toEqual([]);
    expect(restoreLines(saved([ok]), 3, doc({products: {enabled: ['festive_cake']}}))).toEqual([]);
    expect(restoreLines('lixo', 3, doc())).toEqual([]);
    expect(restoreLines(saved([{kind: 'savory_pack', packs: 1, kinds: [{id: 'pizza', quantity: 25}]}]), 3, doc())).toEqual([]);
  });
});
