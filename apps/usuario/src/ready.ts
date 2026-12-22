// "Pronta entrega hoje": what the shop already made, reserved to be picked up.
// It stands apart from building a product, so it works from any screen. The
// server holds the stock and the price; here is only what the customer picks.
import {clockIn, viewerZone} from './fuso';
import {allergenBlock} from './allergens';
import {$, brl, el} from './dom';
import {stepper} from './questions';
import {simulatedMessage, simulationNote} from './simulated';
import type {SentOrder} from './order';
import type {Cart} from './types';

interface Item { id: string; name: string; priceCents: number; left: number; contains: string[]; mayContain: string[]; }
export interface Sales { open: boolean; selling?: boolean; closes: string; closesAt?: string | null; items: Item[]; allergenNotice: string; }

// What an earlier reservation can be today: each item as far as there is stock.
export type Availability =
  | {ok: true; take: {id: string; name: string; quantity: number; asked: number}[]; left: string[]; cut: boolean}
  | {ok: false; reason: string};

export function availability(order: SentOrder, sales: Sales | undefined): Availability {
  const lines = order.ready ?? [];
  if (sales && !sales.selling) return {ok: false, reason: 'As vendas de pronta entrega de hoje estão encerradas.'};
  if (!sales) return {ok: false, reason: 'Não foi possível consultar a pronta entrega agora.'};
  const all = lines.map(l => {
    const item = sales.items.find(i => i.id === l.id);
    return {id: l.id, name: item?.name ?? l.name, asked: l.quantity, quantity: Math.min(l.quantity, item?.left ?? 0)};
  });
  const take = all.filter(t => t.quantity > 0);
  if (!take.length) return {ok: false, reason: `Hoje não há mais ${all.map(t => t.name).join(' nem ')}.`};
  return {ok: true, take, left: all.filter(t => !t.quantity).map(t => t.name), cut: all.some(t => t.quantity < t.asked)};
}

export interface Ready {
  // What an earlier reservation can be today, as last read.
  check(order: SentOrder): Availability;
  // Opens the reservation filled in from an earlier one, if there is stock now.
  // Answers why not, when there is none.
  again(order: SentOrder): Promise<string | undefined>;
}

async function read(): Promise<Sales | undefined> {
  try {
    const res = await fetch('/api/v1/public/ready');
    return res.ok ? await res.json() : undefined;
  } catch { return undefined; }
}

export async function readyMade(customer: string): Promise<Ready> {
  let sales = await read();
  const picked = new Map<string, number>();
  let name = customer, notes = '', accepted = false, message = '', done: SentOrder | undefined, sending = false;
  let last = '', key = '';
  let intro: HTMLElement | undefined; // said above the list when it began from an earlier reservation

  // Only made when there is something to reserve, now or later in the visit.
  let dialog: HTMLDialogElement;
  function ensure() {
    if (dialog) return;
    const banner = el('button', {type: 'button', id: 'ready-banner', className: 'ready-banner', textContent: 'Pronta entrega hoje · ver o que tem'});
    dialog = el('dialog', {id: 'ready'}) as HTMLDialogElement;
    dialog.setAttribute('aria-label', 'Pronta entrega hoje');
    $('message').after(banner);
    document.body.append(dialog);
    banner.onclick = async () => {
      sales = await read() ?? sales;
      done = undefined; message = ''; intro = undefined;
      paint();
      dialog.showModal();
    };
  }
  if (sales?.open) ensure();

  const chosen = () => (sales?.items ?? []).filter(i => picked.get(i.id));
  const total = () => chosen().reduce((sum, i) => sum + i.priceCents * picked.get(i.id)!, 0);
  // A new choice has to be read and agreed to again.
  const set = (id: string, n: number) => { picked.set(id, n); accepted = false; message = ''; paint(); };

  async function send() {
    if (sending) return;
    if (!chosen().length) { message = 'Escolha o que levar.'; return paint(); }
    const order = {items: chosen().map(i => ({id: i.id, quantity: picked.get(i.id)!})), name, notes, totalCents: total(), accepted, timezone: viewerZone()};
    const body = JSON.stringify(order);
    // The same reservation keeps the same key: a retry never makes a second one.
    if (body !== last) {
      last = body;
      key = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
    }
    sending = true; message = ''; paint();
    try {
      const res = await fetch('/api/v1/public/ready/orders', {method: 'POST', headers: {'Content-Type': 'application/json', 'Idempotency-Key': key}, body});
      const data = await res.json();
      if (res.ok) {
        done = data; last = ''; picked.clear(); accepted = false; notes = '';
      } else {
        message = data.errors?.[0]?.message || data.title;
        if (data.code === 'SOLD_OUT' || data.code === 'PRICE_CHANGED' || data.code === 'SALES_CLOSED') {
          sales = await read() ?? sales;
          for (const [id, n] of picked) picked.set(id, Math.min(n, sales!.items.find(i => i.id === id)?.left ?? 0));
          accepted = false;
        }
      }
    } catch {
      message = 'Sem conexão. Toque em reservar de novo: a reserva não será duplicada.';
    }
    sending = false;
    paint();
  }

  function paint() {
    const focused = document.activeElement?.getAttribute('aria-label') || document.activeElement?.id;
    const close = el('button', {type: 'button', className: 'link', textContent: 'Fechar', onclick: () => dialog.close()});
    if (done) {
      dialog.replaceChildren(el('h3', {textContent: 'Reserva enviada'}), ...simulationNote(done),
        el('p', {id: 'ready-done', textContent: `Protocolo ${done.protocol}. Ela ainda não está confirmada: a confeitaria responde pelo WhatsApp.`}), ...simulatedMessage(done), close);
      return;
    }
    const items = sales?.items ?? [], notice = sales?.allergenNotice ?? '';
    const rows = items.map(i => {
      const n = picked.get(i.id) ?? 0;
      return el('li', {className: 'kind-row' + (n ? ' on' : '')},
        el('span', {className: 'name'}, i.name, el('small', {textContent: `${brl(i.priceCents)} · restam ${i.left}`})),
        stepper(i.name, n, () => set(i.id, n - 1), () => set(i.id, n + 1), n > 0, n < i.left));
    });
    const parts: (HTMLElement | string)[] = [
      el('h3', {textContent: 'Pronta entrega hoje'}),
      ...(intro ? [intro] : []),
      el('p', {className: 'hint', textContent: items.length && sales?.open
        ? `Você reserva aqui e busca na confeitaria até ${sales!.closesAt ? clockIn(new Date(sales!.closesAt)) : sales!.closes}. Sem pagamento agora.`
        : 'Acabou por hoje.'}),
      el('ul', {className: 'kind-rows'}, ...rows),
      ...(chosen().length ? [el('button', {type: 'button', className: 'link clear-choice', id: 'ready-clear', textContent: 'Limpar seleção',
        onclick: () => { picked.clear(); accepted = false; message = ''; paint(); }})] : []),
    ];
    if (chosen().length) {
      const allergens = {contains: [...new Set(chosen().flatMap(i => i.contains))],
        mayContain: [...new Set(chosen().flatMap(i => i.mayContain))], unknown: false};
      allergens.mayContain = allergens.mayContain.filter(a => !allergens.contains.includes(a));
      const who = el('input', {type: 'text', id: 'ready-name', maxLength: 80, value: name, autocomplete: 'name'});
      who.oninput = () => { name = who.value; };
      const note = el('input', {type: 'text', id: 'ready-notes', maxLength: 500, value: notes});
      note.oninput = () => { notes = note.value; };
      const agree = el('input', {type: 'checkbox', id: 'ready-accept', checked: accepted});
      agree.onchange = () => { accepted = agree.checked; };
      parts.push(
        el('p', {id: 'ready-total'}, el('strong', {textContent: `Total: ${brl(total())}`})),
        ...allergenBlock({allergens, allergenNotice: notice} as unknown as Cart, true),
        el('label', {className: 'field'}, 'Seu nome', who),
        el('label', {className: 'field'}, 'Observação (opcional)', note),
        el('label', {className: 'option accept'}, agree, el('span', {className: 'name', textContent: 'Li o valor e os alergênicos'})));
    }
    if (message) parts.push(el('p', {className: 'warning', role: 'alert', textContent: message}));
    if (items.length) {
      parts.push(el('button', {type: 'button', id: 'ready-send', className: 'primary wide', textContent: sending ? 'Enviando…' : 'Reservar para buscar',
        disabled: sending, onclick: send}));
    }
    dialog.replaceChildren(...parts, close);
    const again = focused && (dialog.querySelector<HTMLElement>(`[aria-label="${CSS.escape(focused)}"]`) ?? document.getElementById(focused));
    if (again) again.focus({preventScroll: true});
  }

  return {
    check: order => availability(order, sales),
    async again(order) {
      sales = await read() ?? sales;
      const got = availability(order, sales);
      if (!got.ok) return got.reason;
      ensure();
      picked.clear();
      for (const t of got.take) picked.set(t.id, t.quantity);
      notes = order.notes ?? ''; accepted = false; done = undefined; message = '';
      const said = [
        ...got.take.filter(t => t.quantity < t.asked).map(t => `Hoje restam só ${t.quantity} de ${t.name} (você reservou ${t.asked}).`),
        ...got.left.map(n => `${n} acabou hoje e ficou de fora.`)];
      intro = el('div', {className: 'notice again-note', role: 'status'},
        el('strong', {textContent: `Reserva ${order.protocol} carregada. `}), 'Confira as quantidades e reserve de novo.',
        ...(said.length ? [el('ul', {}, ...said.map(n => el('li', {className: 'warning', textContent: n})))] : []));
      paint();
      if (!dialog.open) dialog.showModal();
      return undefined;
    },
  };
}
