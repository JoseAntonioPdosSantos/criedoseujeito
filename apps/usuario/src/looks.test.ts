import {expect, test} from 'bun:test';
import {readdirSync, readFileSync} from 'node:fs';
import {family, views, visual} from './cake';
import {blank, toggle} from './configured';
import {lookOf, pieceOf, roleOf} from './looks';
import type {ProductType} from './types';

const folder = '../../backend/internal/product/templates';
// As a shop's copy of each model, which remembers where it came from.
const templates: ProductType[] = readdirSync(folder).map(f => JSON.parse(readFileSync(`${folder}/${f}`, 'utf8'))).map(m => ({...m.type, origin: {templateKey: m.key}}));
const byId = (id: string) => templates.find(t => t.id === id)!;

test('every option of every model that shows on the product has a component of its own', () => {
  const missing: string[] = [];
  for (const t of templates) {
    for (const a of t.attributes) {
      const role = roleOf(a);
      // Colour and finish always have a key; a pot's layers are read by name.
      if (!role || !['shape', 'sponge', 'filling', 'frosting', 'decoration'].includes(role)) continue;
      for (const o of a.options) {
        if (lookOf(role, o) === 'generic' && !/personalizado/i.test(o.name)) missing.push(`${t.id}: ${a.name} › ${o.name}`);
      }
    }
  }
  expect(missing).toEqual([]);
});

test('what the customer picks changes the drawing', () => {
  const t = byId('bolo-tradicional');
  const attr = (id: string) => t.attributes.find(a => a.id === id)!;
  const chosen = (id: string, name: string) => {
    const a = attr(id);
    return visual(t, toggle(t, blank(t).config, a, 0, a.options.find(o => o.name === name)!.id));
  };
  expect(chosen('cobertura', 'Chocolate')).toMatchObject({frosting: 'chocolate', color: 'chocolate'});
  expect(chosen('cobertura', 'Chantininho')).toMatchObject({frosting: 'whipped', color: 'white'});
  expect(chosen('cobertura', 'Açúcar de confeiteiro').frosting).toBe('powdered-sugar');
  for (const [name, look] of [['Granulado', 'granulado'], ['Frutas', 'fruits'], ['Velas', 'candle'], ['Cartão de felicitações', 'card']]) {
    expect(chosen('complementos', name).decorations).toEqual([look]);
  }
});

test('the flavour shows before the size is chosen', () => {
  const t = byId('bolo-caseiro'), a = t.attributes.find(x => x.id === 'sabor')!;
  const c = toggle(t, blank(t).config, a, 0, a.options.find(o => o.name === 'Cenoura')!.id);
  expect(visual(t, c, true).tiers).toEqual([{sponge: 'carrot', fillings: []}]);
});

test('views of the inside only where there is something inside', () => {
  expect(views(byId('bolo-confeitado'))).toEqual(['whole', 'cut', 'layers']);
  expect(views(byId('bolo-tradicional'))).toEqual(['whole', 'cut']);
  expect(views(byId('bolo-no-pote'))).toEqual(['whole', 'layers']);
  expect(views(byId('bolo-caseiro'))).toEqual(['whole']);
});

// Every option of the shared library has to change something in the drawing.
test('the whole library of options has its own look', async () => {
  const library = await Bun.file(new URL('../../../backend/internal/web/assets/biblioteca.json', import.meta.url)).json();
  const roles = ['shape', 'sponge', 'filling', 'frosting', 'color', 'finish', 'decoration', 'accessory', 'syrup'] as const;
  const missing = roles.flatMap(role => (library[role] as {items: {name: string}[]}[]).flatMap(g => g.items)
    .filter(i => {
      const look = lookOf(role, i);
      return look === 'generic' || (role === 'finish' && look === 'smooth' && !/liso/i.test(i.name));
    }).map(i => `${role}: ${i.name}`));
  expect(missing).toEqual([]);
});

test('savouries and sweets take the shape and colour of each kind', () => {
  expect(pieceOf('Coxinha').form).toBe('drop');
  expect(pieceOf('Kibe').form).toBe('kibbe');
  expect(pieceOf('Brigadeiro')).toEqual({form: 'sweet', color: '#3E2016'});
  expect(pieceOf('Beijinho').color).not.toBe(pieceOf('Brigadeiro').color);
});

test('what is typed goes on the cake, and a shop product without a model finds its drawing', () => {
  const t = byId('bolo-baby'), a = t.attributes.find(x => x.interaction === 'text')!;
  const c = blank(t).config;
  expect(visual(t, {...c, answers: [...c.answers.filter(r => r.attr !== a.id), {attr: a.id, text: ' Lia '}]}).text).toBe('Lia');
  const own = (name: string) => family({...t, name, drawing: undefined, origin: undefined});
  expect(own('Cento de salgados')).toBe('savory');
  expect(own('Docinhos de festa')).toBe('sweets');
});
