import {expect, test} from 'bun:test';
import {layout, type ListGroup} from './steps';

const names = (counts: Partial<Record<ListGroup, number>>) => layout(g => counts[g] ?? 0).map(p => p.name);

test('long lists each have their own page', () => {
  expect(names({sponge: 54, filling: 73, frosting: 36, color: 84, finish: 44})).toEqual(
    ['Tamanho', 'Massa', 'Recheio', 'Cobertura', 'Cor', 'Acabamento', 'Decoração', 'Data', 'Revisão']);
});

test('short lists share a page', () => {
  expect(names({sponge: 5, filling: 6, frosting: 4, color: 3, finish: 2})).toEqual(
    ['Tamanho', 'Montagem', 'Decoração', 'Data', 'Revisão']);
});

test('a short list joins the one before only when that one is short too', () => {
  expect(names({sponge: 54, filling: 4, frosting: 5, color: 0, finish: 3})).toEqual(
    ['Tamanho', 'Massa', 'Montagem', 'Decoração', 'Data', 'Revisão']);
  expect(names({sponge: 4, filling: 73, frosting: 3, color: 2, finish: 3})).toEqual(
    ['Tamanho', 'Massa', 'Recheio', 'Montagem', 'Decoração', 'Data', 'Revisão']);
});

test('a group with nothing to choose has no page', () => {
  expect(names({sponge: 12, filling: 12, frosting: 12, finish: 12})).toEqual(
    ['Tamanho', 'Massa', 'Recheio', 'Cobertura', 'Acabamento', 'Decoração', 'Data', 'Revisão']);
});

test('eight options is still short, nine is long', () => {
  expect(names({sponge: 8, filling: 8}).length).toBe(1 + 1 + 3);
  expect(names({sponge: 9, filling: 8}).length).toBe(1 + 2 + 3);
});
