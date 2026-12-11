import {describe, expect, test} from 'bun:test';
import {bumpItem, bumpKind, onlyCake, resizePacks, restoreLines, savoryGroups, savoryMatches, savoryRules, sells, units, type SavoryLine} from './extras';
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

describe('the least of each savoury is the size of every click', () => {
  const withLot = (n: number) => doc({savory: {...doc().savory!, stepPerKind: n, minPerKind: n}});
  test.each([5, 10, 25])('with a least of %i, each + adds %i and each − takes %i', n => {
    const d = withLot(n);
    let kinds = bumpKind(d, pack(1), 'coxinha', 1);
    expect(kinds).toEqual([{id: 'coxinha', quantity: n}]);
    kinds = bumpKind(d, pack(1, kinds), 'coxinha', 1);
    expect(kinds).toEqual([{id: 'coxinha', quantity: 2 * n}]);
    kinds = bumpKind(d, pack(1, kinds), 'coxinha', -1);
    expect(kinds).toEqual([{id: 'coxinha', quantity: n}]);
    expect(bumpKind(d, pack(1, kinds), 'coxinha', -1)).toEqual([]); // below the least, the kind is dropped
  });
});

describe('finding a savoury', () => {
  const k = (id: string, name: string, category?: string) => ({id, name, category});
  const all = [k('a', 'Coxinha', 'Fritos'), k('b', 'Esfiha', 'Assados'), k('c', 'Quiche', 'Folhados'), k('d', 'Mini espetinho', 'Especiais'), k('e', 'Brigadeiro salgado'), k('f', 'Kibe', 'Congelados')];
  test('groups follow the shop order and the rest goes last', () => {
    expect(savoryGroups(all).map(g => `${g.name}:${g.kinds.length}`)).toEqual(['Fritos:1', 'Assados:1', 'Folhados:1', 'Especiais:1', 'Outros:2']);
    expect(savoryGroups([k('a', 'Coxinha', 'Fritos')]).map(g => g.name)).toEqual(['Fritos']);
  });
  test('filters by group, by chosen and by the words typed, ignoring accents and case', () => {
    const f = (group: string, words: string, chosen = false) => all.filter(x => savoryMatches(x, chosen, {group, words})).map(x => x.id).join('');
    expect(f('', '')).toBe('abcdef');
    expect(f('Fritos', '')).toBe('a');
    expect(f('Outros', '')).toBe('ef');
    expect(f('', 'ESFIHA')).toBe('b');
    expect(f('', 'mini esp')).toBe('d');
    expect(f('', 'quíche')).toBe('c');
    expect(f('Escolhidos', '')).toBe('');
    expect(f('Escolhidos', '', true)).toBe('abcdef');
  });
});
