// The allergen block, the same on every screen. Only what the shop declared.
import {el} from './dom';
import type {Cart} from './types';

const NAMES: Record<string, string> = {gluten: 'glúten', leite: 'leite', lactose: 'lactose', ovos: 'ovos', soja: 'soja',
  amendoim: 'amendoim', castanhas: 'castanhas e nozes', peixes: 'peixes', crustaceos: 'crustáceos', latex: 'látex'};

export function allergenBlock(cart: Cart, complete: boolean): HTMLElement[] {
  const a = cart.allergens;
  // The wording of the legal warning: capital letters.
  const list = (codes: string[]) => codes.map(c => (NAMES[c] || c).toUpperCase()).join(', ').replace(/, ([^,]*)$/, ' E $1');
  const warning: string[] = [];
  if (a.contains.length) warning.push(`ALÉRGICOS: CONTÉM ${list(a.contains)}.`);
  if (a.mayContain.length) warning.push(`ALÉRGICOS: PODE CONTER ${list(a.mayContain)}.`);
  if (a.contains.includes('gluten')) warning.push('CONTÉM GLÚTEN.');
  if (a.contains.includes('lactose')) warning.push('CONTÉM LACTOSE.');
  const out: HTMLElement[] = [el('h3', {textContent: 'Alergênicos'})];
  if (warning.length) out.push(el('div', {className: 'allergen-warning', role: 'note'}, ...warning.map(w => el('p', {textContent: w}))));
  else if (complete && !a.unknown) out.push(el('p', {textContent: 'A confeitaria não declarou alergênicos aqui. Isso não garante ausência de contaminação cruzada: se houver alergia, fale com ela antes de pedir.'}));
  if (a.unknown) out.push(el('p', {className: 'allergen-unknown', textContent: 'Alguns itens ainda estão sem informação de alergênicos. Pergunte à confeitaria antes de pedir.'}));
  if (!complete) out.push(el('p', {textContent: 'A lista ainda está incompleta: termine as escolhas para ver todos os alergênicos.'}));
  out.push(el('p', {className: 'notice', textContent: cart.allergenNotice}));
  return out;
}
