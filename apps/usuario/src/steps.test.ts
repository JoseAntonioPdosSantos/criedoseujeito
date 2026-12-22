import {expect, test} from 'bun:test';
import {layout} from './steps';
import type {PQuestion, ProductType} from './types';

const question = (id: string, name: string, n: number, extra: Partial<PQuestion> = {}): PQuestion => ({
  id, groupId: 'g', name, interaction: 'single', required: true, min: 0, max: 0,
  options: Array.from({length: n}, (_, i) => ({id: `${i}`, name: `${i}`, charge: 'fixed'})), ...extra,
});
const cake = (counts: number[], more: PQuestion[] = []) => ({
  id: 'c', name: 'Bolo', summary: '', quantity: {min: 1, max: 1, step: 1}, groups: [], rules: [],
  attributes: [question('tam', 'Tamanho', 9, {interaction: 'size'}), question('forma', 'Formato', 2, {visual: 'shape'}),
    ...['Massa', 'Recheio', 'Cobertura', 'Cor', 'Acabamento'].flatMap((name, i) => counts[i] ? [question(name, name, counts[i])] : []), ...more],
}) as ProductType;
const names = (t: ProductType) => layout(t).map(p => p.name);
const deco = [question('deco', 'Decoração', 3, {visual: 'decoration'}), question('texto', 'Texto do topo', 0, {interaction: 'text', visibleWhen: [{attr: 'deco', in: ['0']}]})];

test('long lists each have their own page', () => {
  expect(names(cake([54, 73, 36, 84, 44], deco))).toEqual(['Tamanho', 'Massa', 'Recheio', 'Cobertura', 'Cor', 'Acabamento', 'Decoração', 'Data', 'Revisão']);
});

test('short lists share a page, and what depends on the decoration stays with it', () => {
  expect(names(cake([5, 6, 4, 3, 2], deco))).toEqual(['Tamanho', 'Montagem', 'Decoração', 'Data', 'Revisão']);
  expect(layout(cake([5], deco))[0].questions).toEqual(['tam', 'forma']);
  expect(layout(cake([5], deco))[2].questions).toEqual(['deco', 'texto']);
});

test('a short list joins the one before only when that one is short too', () => {
  expect(names(cake([54, 4, 5, 0, 3]))).toEqual(['Tamanho', 'Massa', 'Montagem', 'Data', 'Revisão']);
  expect(names(cake([4, 73, 3, 2, 3]))).toEqual(['Tamanho', 'Massa', 'Recheio', 'Montagem', 'Data', 'Revisão']);
});

test('eight options is still short, nine is long', () => {
  expect(names(cake([8, 8]))).toEqual(['Tamanho', 'Massa e recheio', 'Data', 'Revisão']);
  expect(names(cake([9, 8]))).toEqual(['Tamanho', 'Massa', 'Recheio', 'Data', 'Revisão']);
});
