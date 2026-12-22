// @ts-nocheck: the counting of pendencies is plain JS shared with the panel (assets/pendencias.js).
import {expect, test} from 'bun:test';
// eslint-disable-next-line
const P = require('../../../backend/internal/web/assets/pendencias.js');

const issue = (o) => ({id: `${o.code}|p|${o.attrId || ''}|${o.optionId || ''}`, severity: 'BLOCKING', productId: 'p', ...o});
const type = {
  groups: [{id: 'g1', position: 0}, {id: 'g2', position: 1}],
  attributes: [
    {id: 'massa', name: 'Massa', groupId: 'g2', position: 0, interaction: 'single', visual: 'sponge', active: true, options: [{id: 'a', active: true}, {id: 'b', active: true}, {id: 'c', active: false}]},
    {id: 'tamanho', name: 'Tamanho', groupId: 'g1', position: 0, interaction: 'size', active: true, options: [{id: 'p', active: true}]},
    {id: 'texto', name: 'Texto', groupId: 'g2', position: 1, interaction: 'text', active: true, options: []},
  ],
};
const issues = [
  issue({code: 'price.missing', category: 'pricing', resolution: 'price', attrId: 'massa', optionId: 'a'}),
  issue({code: 'price.missing', category: 'pricing', resolution: 'price', attrId: 'massa', optionId: 'b'}),
  issue({code: 'allergen.unreviewed', category: 'allergens', resolution: 'allergen', attrId: 'massa', optionId: 'a'}),
  issue({code: 'price.source_missing', category: 'pricing', resolution: 'navigate'}),
  issue({code: 'rule.broken', category: 'rules', resolution: 'rule'}),
  {...issue({code: 'photo.missing', category: 'product', resolution: 'navigate'}), severity: 'SUGGESTION'},
];

test('the kind of each pendency comes from its code and category, never from its sentence', () => {
  expect(issues.map(P.kindOf)).toEqual(['price', 'price', 'allergen', 'origin', 'rule', 'other']);
});

test('groups: Precificação first, then the steps in the customer order, with the real counts', () => {
  const rows = P.groups(type, issues);
  expect(rows.map((r) => r.name)).toEqual(['Precificação', 'Tamanho', 'Massa', 'Texto', 'Regras entre opções']);
  expect(rows.find((r) => r.name === 'Precificação').count).toBe(1);
  expect(rows.find((r) => r.name === 'Massa').count).toBe(3); // 2 prices + 1 allergen
  expect(rows.find((r) => r.name === 'Massa').options).toBe(2); // only the active ones
  expect(rows.find((r) => r.name === 'Tamanho').count).toBe(0);
  expect(rows.find((r) => r.name === 'Texto').options).toBeNull(); // a free-text step has no options
  expect(rows.find((r) => r.name === 'Regras entre opções').count).toBe(1);
  expect(rows.reduce((s, r) => s + r.count, 0)).toBe(P.blocking({issues}).length); // suggestions are not pendencies
});

test('filters and counts agree with each other', () => {
  expect(P.counts(issues)).toEqual({all: 5, price: 2, allergen: 1, rule: 2});
  expect(P.counts(issues, 'massa')).toEqual({all: 3, price: 2, allergen: 1, rule: 0});
  expect(P.select(issues, {filter: 'allergen'}).length).toBe(1);
  expect(P.select(issues, {group: 'massa', filter: 'price'}).length).toBe(2);
  expect(P.select(issues, {filter: 'rule'}).map((i) => i.code)).toEqual(['price.source_missing', 'rule.broken']);
  expect(P.select(issues, {}).length).toBe(5);
});

test('progress is against the pendencies the editor opened with', () => {
  expect(P.progress(48, 48)).toEqual({initial: 48, done: 0, remaining: 48, pct: 0});
  expect(P.progress(48, 12).pct).toBe(75);
  expect(P.progress(48, 0).pct).toBe(100);
  expect(P.progress(0, 0).pct).toBe(100); // nothing to do is ready
  expect(P.progress(10, 14)).toEqual({initial: 14, done: 0, remaining: 14, pct: 0}); // more appeared: the start grows
});
