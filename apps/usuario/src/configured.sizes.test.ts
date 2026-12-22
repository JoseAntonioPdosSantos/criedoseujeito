import {expect, test} from 'bun:test';
import {sizeText} from './cake';
import {blank, broken, sizeMode, sizeModes, toggle, unavailable} from './configured';
import type {ProductType} from './types';

const table = (off: string[] = []) => Object.fromEntries(off.map(c => [c, {off: true}]));
const size = (id: string, byWeight = false) => ({id, name: id.toUpperCase(), charge: 'fixed', byWeight});
const cake: ProductType = {
  id: 'c', name: 'Bolo', summary: '', quantity: {min: 1, max: 1, step: 1}, groups: [], rules: [],
  attributes: [
    {id: 'tam', groupId: 'g', name: 'Tamanho', interaction: 'size', required: true, min: 0, max: 0,
      options: [size('p'), size('m'), size('kg1', true), size('kg2', true)]},
    {id: 'sabor', groupId: 'g', name: 'Sabor', interaction: 'single', required: true, min: 0, max: 0, options: [
      {id: 'coco', name: 'Coco', charge: 'by_size', prices: table()},
      {id: 'red', name: 'Red velvet', charge: 'by_size', prices: table(['p'])},
      {id: 'trufa', name: 'Trufa', charge: 'by_size', prices: table(['*'])},
    ]},
  ],
};
const [tam, sabor] = cake.attributes;
const flavour = (id: string) => sabor.options.find(o => o.id === id)!;
const sizeOption = (id: string) => tam.options.find(o => o.id === id)!;

test('sold both ways, the way is what was tapped until a size says it', () => {
  expect(sizeModes(tam)).toEqual(['unit', 'kilo']);
  let c = blank(cake).config;
  expect(sizeMode(c, tam)).toBeUndefined();
  expect(sizeMode(c, tam, 'kilo')).toBe('kilo');
  c = toggle(cake, c, tam, 0, 'm');
  expect(sizeMode(c, tam, 'kilo')).toBe('unit');
});

test('a flavour closes the sizes it is not made in, and the other way round', () => {
  let c = toggle(cake, blank(cake).config, sabor, 0, 'red');
  expect(unavailable(cake, c, tam, 0, sizeOption('p'))).toBe('não é feito com Red velvet');
  expect(unavailable(cake, c, tam, 0, sizeOption('m'))).toBe('');
  c = toggle(cake, blank(cake).config, tam, 0, 'p');
  expect(unavailable(cake, c, sabor, 0, flavour('red'))).toBe('não é feito no tamanho P');
  expect(unavailable(cake, c, sabor, 0, flavour('coco'))).toBe('');
  // by the kilo every weight is the same column
  c = toggle(cake, blank(cake).config, tam, 0, 'kg2');
  expect(unavailable(cake, c, sabor, 0, flavour('trufa'))).toBe('não é feito no tamanho KG2');
  expect(unavailable(cake, blank(cake).config, sabor, 0, flavour('trufa'), 'kilo')).toBe('não é vendido por quilo');
  expect(unavailable(cake, blank(cake).config, sabor, 0, flavour('trufa'))).toBe('');
});

test('a combination the shop does not make is explained', () => {
  const c = toggle(cake, toggle(cake, blank(cake).config, tam, 0, 'p'), sabor, 0, 'red');
  expect(broken(cake, c)).toEqual(['Red velvet não é feito no tamanho P.']);
});

test('a size sold by the unit is called by its name, one by the kilo by its weight', () => {
  const t = structuredClone(cake);
  for (const o of t.attributes[0].options) o.weightG = 1000;
  expect(sizeText(t, toggle(t, blank(t).config, t.attributes[0], 0, 'p'))).toBe('P');
  expect(sizeText(t, toggle(t, blank(t).config, t.attributes[0], 0, 'kg1'))).toBe('1 kg');
});
