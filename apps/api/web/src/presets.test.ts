import {describe, expect, test} from 'bun:test';
import {startOf, presetsOf, photoKeys} from './presets';
import type {Catalog, ProductType} from './types';

const type: ProductType = {
  id: 'buque', name: 'Buquê', summary: '', quantity: {min: 1, max: 5, step: 1}, groups: [{id: 'g', name: 'g', position: 0}], rules: [],
  attributes: [{id: 'flor', groupId: 'g', name: 'Flor', interaction: 'single', required: true, min: 0, max: 0,
    options: [{id: 'rosa', name: 'Rosa', charge: 'fixed'}, {id: 'girassol', name: 'Girassol', charge: 'fixed'}]}],
  presets: [{id: 'rosas', name: 'Rosas', selection: {quantity: 0, answers: [{attr: 'flor', options: [{id: 'rosa'}]}]}},
    {id: 'velho', name: 'Velho', selection: {quantity: 1, answers: [{attr: 'flor', options: [{id: 'lirio'}]}]}}],
};
const doc: Catalog = {portion: {sliceG: 0, onlyG: 0, sweetsG: 0, feastG: 0}, zones: [], productTypes: [type]};

describe('a preset is a starting point, never the product', () => {
  test('its answers fill the configuration, with the product\'s own quantity', () => {
    const line = startOf(doc, type, presetsOf(type)[0]);
    expect(line.productId).toBe('buque');
    expect(line.config.quantity).toBe(1);
    expect(line.config.answers[0].options?.[0].id).toBe('rosa');
  });
  test('what the customer changes does not reach the preset', () => {
    const line = startOf(doc, type, presetsOf(type)[0]);
    line.config.answers[0].options![0].id = 'girassol';
    line.config.answers.push({attr: 'x'});
    expect(presetsOf(type)[0].selection.answers[0].options?.[0].id).toBe('rosa');
    expect(presetsOf(type)[0].selection.answers.length).toBe(1);
  });
  test('an answer the shop no longer offers is dropped, not trusted', () => {
    const line = startOf(doc, type, presetsOf(type)[1]);
    expect(JSON.stringify(line.config.answers)).not.toContain('lirio');
  });
  test('photos are kept under the product and preset', () => {
    expect(photoKeys(type, presetsOf(type)[0])).toEqual(['buque.rosas', 'buque.rosas.2', 'buque.rosas.3', 'buque.rosas.4', 'buque.rosas.5']);
  });
});
