// Ready-made starting points of a product (decision 0031). A preset is not a
// product: choosing one opens the same builder as starting from scratch, with the
// answers already filled in, and nothing the customer changes touches the preset.
import {blank, restore, type ConfiguredLine} from './configured';
import {$, brl, el} from './dom';
import type {Catalog, Preset, ProductType} from './types';

export const presetsOf = (t: ProductType): Preset[] => t.presets ?? [];

// The configuration a preset starts from, read again against the catalogue the
// customer has (an answer that is no longer offered is dropped, never trusted).
export function startOf(doc: Catalog, t: ProductType, p: Preset): ConfiguredLine {
  const base = blank(t).config;
  const config = {quantity: p.selection.quantity || base.quantity, tiers: t.tiers ? p.selection.tiers || base.tiers : 0, answers: structuredClone(p.selection.answers)};
  return restore(doc, {productId: t.id, config}) ?? blank(t);
}

// The photo and the extras of a preset: the keys the shop's photos are kept under.
export const photoKeys = (t: ProductType, p: Preset) => [`${t.id}.${p.id}`, ...[2, 3, 4, 5].map(n => `${t.id}.${p.id}.${n}`)];

interface Choices {
  photos?: Record<string, string>;
  scratch(): void;
  pick(p: Preset): void;
  back(): void;
}

// How the customer wants to begin: from scratch, or from one of the shop's suggestions.
export function startScreen(t: ProductType, o: Choices): HTMLElement[] {
  const cards = presetsOf(t).map(p => {
    const photo = o.photos?.[`${t.id}.${p.id}`];
    return el('li', {}, el('button', {type: 'button', className: 'preset', id: `preset-${p.id}`, onclick: () => o.pick(p)},
      photo ? el('img', {className: 'preset-photo', src: photo, alt: '', width: 96, height: 96, loading: 'lazy'}) : el('span', {className: 'preset-photo none', ariaHidden: 'true'}),
      el('span', {className: 'preset-body'},
        el('span', {className: 'preset-name', textContent: p.name}),
        ...(p.summary ? [el('span', {className: 'preset-about', textContent: p.summary})] : []),
        ...(p.estimateCents != null ? [el('span', {className: 'preset-price', textContent: `Estimativa: ${brl(p.estimateCents)}`})] : [])),
      el('span', {className: 'product-go', ariaHidden: 'true', textContent: 'Personalizar →'})));
  });
  return [
    el('button', {type: 'button', className: 'link back-link', textContent: '← Outros produtos', onclick: o.back}),
    el('p', {className: 'lead', textContent: `Como você quer começar ${t.name.toLowerCase().startsWith('bolo') ? 'o seu' : 'o seu pedido de'} ${t.name}?`}),
    el('button', {type: 'button', className: 'scratch', id: 'from-scratch', onclick: o.scratch},
      el('strong', {textContent: 'Criar do zero'}), el('span', {textContent: 'Escolha cada detalhe do seu jeito.'})),
    el('h3', {textContent: 'Ou comece por um modelo da confeitaria'}),
    el('p', {className: 'hint', textContent: 'Você pode mudar tudo depois. O preço é sempre calculado com as opções que você deixar escolhidas.'}),
    el('ul', {className: 'presets', id: 'presets'}, ...cards),
  ];
}

export const heading = () => $('home-title');
