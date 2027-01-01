// Ordering again: an earlier order becomes a new one, checked against the menu
// as it is today. Nothing is sent; the customer changes what they want, picks
// a date and sends it like any other order. The server prices it anew.
import {pending, restore, typeOf, type ConfiguredLine} from './configured';
import {brl, el} from './dom';
import {feedbackBlock} from './feedback';
import {longDay, orderDay} from './agenda';
import {STATUS, type SentOrder} from './order';
import type {Availability} from './ready';
import type {Catalog} from './types';

export interface Again {
  protocol: string; lines: ConfiguredLine[]; zoneId: string; address: string; cakeMessage: string; notes: string;
  // What could not be kept as it was, for the customer to see before sending.
  notices: string[];
}

const chosen = (l: any): number => (Array.isArray(l?.config?.answers) ? l.config.answers.reduce((n: number, a: any) => n + (Array.isArray(a?.options) ? a.options.length : 0), 0) : 0);
const count = (l: ConfiguredLine): number => chosen(l);

export const isReady = (order: SentOrder): boolean => !!order.ready?.length;
export function canRepeat(order: SentOrder): boolean {
  return isReady(order) || (!!order.lines?.length && order.lines.length === order.items?.length);
}

export function again(doc: Catalog, order: SentOrder): Again | undefined {
  if (!canRepeat(order)) return;
  const lines: ConfiguredLine[] = [], notices: string[] = [];
  order.lines!.forEach((saved, i) => {
    const title = order.items![i]?.title || 'Item';
    const line = restore(doc, saved);
    if (!line) { notices.push(`${title} não está mais disponível e ficou de fora.`); return; }
    if (count(line) < chosen(saved)) notices.push(`${title}: algumas opções não são mais oferecidas e foram tiradas. Confira.`);
    const t = typeOf(doc, line.productId)!, left = pending(t, line.config);
    if (left.length) notices.push(`${title}: falta escolher ${left.join(', ')}.`);
    lines.push(line);
  });
  if (!lines.length) return;
  return {protocol: order.protocol, lines, notices,
    zoneId: (doc.zones ?? []).some(z => z.id === order.zoneId) ? order.zoneId! : '-',
    address: order.address ?? '', cakeMessage: order.cakeMessage ?? '', notes: order.notes ?? ''};
}

// The customer's earlier orders, each with the way to order it again.
// By a link or code alone the server gives only what is still going on (decision 0063), and that is said.
let onlyGoingOn = false;
export const setOnlyGoingOn = (yes: boolean) => { onlyGoingOn = yes; };

// A ready-made reservation can only be repeated while there is stock: `ready`
// says what today allows (undefined: not known yet, the button decides).
export function pastOrders(orders: SentOrder[], repeat: (order: SentOrder) => void, ready?: (order: SentOrder) => Availability, closed = false): HTMLElement[] {
  if (!orders.length) return [];
  return [el('details', {className: 'orders', open: closed},
    el('summary', {textContent: `Seus pedidos (${orders.length})` + (!closed && orders.some(canRepeat) ? ' · pedir de novo' : '')}),
    ...(onlyGoingOn ? [el('p', {className: 'hint', textContent: 'Aqui aparecem os pedidos em andamento. O histórico fica na sua conta, com e-mail e senha.'})] : []),
    el('ul', {className: 'past'}, ...orders.map(x => el('li', {className: 'past-order'},
      el('div', {className: 'past-head'},
        el('strong', {textContent: x.protocol}),
        el('span', {textContent: `${longDay(orderDay(x))} · ${STATUS[x.status] || x.status}`})),
      ...(x.note ? [el('p', {className: 'hint', textContent: x.note})] : []),
      ...(isReady(x) ? [el('ul', {className: 'past-items'}, ...x.ready!.map(l => el('li', {},
        el('span', {}, el('strong', {textContent: l.name || 'Item'}), el('small', {textContent: 'Pronta entrega'})),
        el('span', {textContent: `${l.quantity} un.`}))))]
      : x.items?.length ? [el('ul', {className: 'past-items'}, ...x.items.map(i => el('li', {},
        el('span', {}, el('strong', {textContent: i.title}), el('small', {textContent: i.details.map(d => d.value).filter(Boolean).join(' · ')})),
        el('span', {textContent: brl(i.totalCents)}))))] : []),
      ...stockNote(x, ready),
      ...feedbackBlock(x),
      el('div', {className: 'past-foot'},
        el('span', {textContent: `Total ${brl(x.totalCents)}${x.partial ? ' + itens a calcular' : ''}`}),
        ...(!closed && canRepeat(x) ? [el('button', {type: 'button', className: 'again', textContent: 'Pedir de novo',
          disabled: isReady(x) && ready?.(x).ok === false,
          'aria-label': `Pedir de novo o pedido ${x.protocol}`, onclick: () => repeat(x)})] : [])))))) ];
}

// For a reservation: what is on offer today, said before the customer taps.
function stockNote(x: SentOrder, ready?: (order: SentOrder) => Availability): HTMLElement[] {
  if (!isReady(x) || !ready) return [];
  const got = ready(x);
  const text = !got.ok ? got.reason : got.cut || got.left.length ? 'Hoje há menos do que você reservou: a quantidade será ajustada.' : '';
  return text ? [el('p', {className: 'hint', textContent: text})] : [];
}

// Said at the top of the order that was started from another.
export function againNote(a: Again): HTMLElement {
  return el('div', {className: 'notice again-note', role: 'status'},
    el('strong', {textContent: `Pedido ${a.protocol} carregado. `}),
    'Troque o que quiser e escolha a data: a data do pedido anterior não vale para este.',
    ...(a.notices.length ? [el('ul', {}, ...a.notices.map(n => el('li', {className: 'warning', textContent: n})))] : []));
}
