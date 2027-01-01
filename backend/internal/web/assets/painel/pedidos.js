'use strict';
const $ = id => document.getElementById(id);
const STATUS = {ENVIADO: 'Aguardando sua resposta', CONFIRMADO: 'Confirmado', RECUSADO: 'Recusado',
  EXPIRADO: 'Venceu sem resposta', CANCELADO: 'Cancelado'};
const ALLERGENS = {gluten: 'glúten', castanhas: 'castanhas e nozes', crustaceos: 'crustáceos', latex: 'látex'};

function say(text, error) {
  $('message').textContent = text;
  $('message').classList.toggle('error', !!error);
}

async function api(method, path, body) {
  const res = await fetch('/api/v1/shop' + path, {method,
    headers: body ? {'Content-Type': 'application/json'} : {}, body: body && JSON.stringify(body)});
  const data = res.status === 204 ? null : await res.json();
  if (res.status === 401) location.href = '/painel';
  if (!res.ok) throw new Error(data.errors?.[0]?.message || data.title);
  return data;
}
const guard = fn => async event => {
  event?.preventDefault();
  try { await fn(event); } catch (e) { say(e.message, true); }
};

// el builds an element; text from the customer never becomes HTML.
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(c => c !== null && c !== undefined && c !== false)); // a missing child is nothing, never the word "null"
  return node;
}

const brl = cents => (cents / 100).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});
const brDay = iso => new Date(iso + 'T12:00:00').toLocaleDateString('pt-BR', {weekday: 'short', day: '2-digit', month: '2-digit'});
// The pickup in the zone of who is looking: the shop keeps day and window in its own.
const pickup = o => {
  if (!o.endsAt) return `${brDay(o.day)} ${o.window}`;
  const time = iso => Fuso.dateTime(iso, {hour: '2-digit', minute: '2-digit'});
  const day = Fuso.date(o.startsAt || o.endsAt, {weekday: 'short', day: '2-digit', month: '2-digit'});
  return `${day} ${o.startsAt ? `${time(o.startsAt)}-${time(o.endsAt)}` : `até ${time(o.endsAt)}`}`;
};
const instant = iso => Fuso.dateTime(iso, {day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'});

function card(o) {
  const quote = o.snapshot.quote;
  const names = codes => codes.map(c => ALLERGENS[c] || c).join(', ');
  const lines = [
    ...o.snapshot.items.map(i => `${i.label}: ${i.value}`),
    o.snapshot.zone ? `Entrega (${o.snapshot.zone}): ${o.contact.address}` : 'Cliente retira',
    o.contact.cakeMessage && `Frase no bolo: ${o.contact.cakeMessage}`,
    o.contact.notes && `Observações: ${o.contact.notes}`,
    quote.allergens.contains.length && `Contém: ${names(quote.allergens.contains)}`,
    quote.allergens.mayContain.length && `Pode conter: ${names(quote.allergens.mayContain)}`,
  ].filter(Boolean);
  const value = o.floorCents === o.ceilingCents ? brl(o.totalCents)
    : `${brl(o.totalCents)} (entre ${brl(o.floorCents)} e ${brl(o.ceilingCents)})`;

  const box = el('fieldset', {className: 'order'},
    el('legend', {}, `${o.kind === 'PRONTA' ? 'Pronta entrega · ' : ''}${pickup(o)} · ${o.protocol}`),
    el('p', {}, el('strong', {textContent: STATUS[o.status] || o.status}),
      o.status === 'ENVIADO' ? ` — responda até ${instant(o.holdExpiresAt)}` : ''),
    el('p', {textContent: o.erased ? 'Dados pessoais apagados' : `${o.contact.name} · ${o.contact.phone}`}),
    el('ul', {}, ...lines.map(text => el('li', {textContent: text}))),
    ...(o.photos.length ? [el('p', {textContent: `Fotos de referência (${o.photos.length})`}),
      el('div', {className: 'photos'}, ...o.photos.map((p, i) => {
        const url = window.Contexto.url(`/api/v1/shop/orders/${o.id}/photos/${p.id}`);
        return el('a', {href: url, target: '_blank', rel: 'noopener noreferrer'},
          el('img', {src: url, alt: `Foto de referência ${i + 1} do pedido ${o.protocol}`, loading: 'lazy', width: 96, height: 96}));
      }))] : []),
    el('p', {textContent: value + (o.partial ? ' + itens a calcular' : '')}),
    ...(o.erased ? [] : [el('a', {className: 'button', href: `https://wa.me/${o.contact.phone.replace(/\D/g, '')}`,
      target: '_blank', rel: 'noopener noreferrer', textContent: 'Conversar no WhatsApp'})]));
  if (o.note) box.append(el('p', {textContent: `Seu recado: ${o.note}`}));
  if (o.status === 'CONFIRMADO') box.append(delivery(o));
  if (o.status !== 'ENVIADO' && o.status !== 'CONFIRMADO') return box;

  // The production reviews what the customer authorised, on a page of its own (decision 0069): nothing of it here.
  if (o.kitchen) {
    box.append(el('p', {}, el('strong', {textContent: o.kitchen === 'CLEARED' ? 'Revisado na cozinha protegida. ' : 'Aguarda revisão na cozinha protegida. '}),
      el('a', {href: window.Contexto.url('/painel/cozinha'), textContent: 'Abrir a cozinha protegida'})));
  }
  // A present is judged again by the server when confirmed; the shop says it looked at how it is made.
  const gift = el('input', {type: 'checkbox'});
  if (o.gift && o.status === 'ENVIADO') {
    box.append(el('p', {textContent: 'Este pedido é um presente. Antes de aceitar, confira os ingredientes, o preparo e o contato cruzado.'}),
      el('label', {}, gift, 'Conferi a composição e o preparo deste presente'));
  }
  if (o.giftReview) {
    box.append(el('div', {className: 'gift-alert', role: 'alert'},
      el('strong', {textContent: 'Presente retido: reconfira antes de produzir ou entregar.'}),
      el('p', {textContent: 'Algo usado na conferência mudou depois dela. Confira os ingredientes, o preparo e o contato cruzado. Não substitua nada por conta própria: se não der para manter como foi escolhido, cancele e fale com o cliente.'}),
      el('label', {}, gift, 'Reconferi a composição e o preparo deste presente'),
      el('button', {type: 'button', textContent: 'Registrar nova conferência', onclick: guard(async () => {
        await api('POST', `/orders/${o.id}/gift-check`, {giftChecked: gift.checked});
        await loadOrders();
        say('Conferência registrada.');
      })})));
  }
  const note = el('input', {maxLength: 300});
  const agreed = el('input', {type: 'checkbox'});
  // O valor fechado com o cliente: é ele que entra na receita e na margem.
  let agreedCents = null, agreedDelivery = null;
  box.append(el('label', {}, 'Recado para o cliente (opcional)', note));
  if (o.partial && o.status === 'ENVIADO') {
    box.append(el('label', {}, 'Valor combinado dos produtos, sem a entrega (R$)', Dinheiro.input(null, c => { agreedCents = c; }, {name: 'agreedCents'})),
      el('label', {}, 'Valor combinado da entrega (R$, só se mudou)', Dinheiro.input(null, c => { agreedDelivery = c; }, {name: 'agreedDeliveryCents'})),
      el('label', {}, agreed, 'Já combinei com o cliente o valor dos itens a calcular'));
  }
  const decide = (action, label, primary) => el('button', {type: 'button', textContent: label, className: primary ? 'primary' : '',
    onclick: guard(async e => {
      // Refusing and cancelling ask for a second tap: they cannot be undone.
      const button = e.target;
      if (action !== 'confirm' && button.textContent === label) {
        button.textContent = `Tocar de novo para ${label.toLowerCase()}`;
        return;
      }
      button.disabled = true;
      try {
        const out = await api('POST', `/orders/${o.id}/decision`, {action, note: note.value, agreed: agreed.checked, giftChecked: gift.checked, agreedCents, agreedDeliveryCents: agreedDelivery});
        await loadOrders();
        say(out.notified ? 'Feito. O cliente foi avisado no WhatsApp.' : 'Feito. O aviso não saiu pelo WhatsApp: ');
        if (!out.notified) {
          $('message').append(el('a', {target: '_blank', rel: 'noopener noreferrer', textContent: 'enviar à mão',
            href: `https://wa.me/${o.contact.phone.replace(/\D/g, '')}?text=${encodeURIComponent(out.message)}`}));
        }
        $('message').scrollIntoView({block: 'center'});
      } finally { button.disabled = false; }
    })});
  box.append(...(o.status === 'ENVIADO'
    ? [decide('confirm', 'Confirmar', true), decide('refuse', 'Recusar')]
    : [decide('cancel', 'Cancelar pedido')]));
  return box;
}

// What the shop declared and what the customer said are two things, shown apart.
let deliveries = {};
const ANSWERS = {RECEIVED: 'recebeu', PROBLEM: 'recebeu, mas teve um problema', NOT_RECEIVED: 'ainda não recebeu'};
function delivery(o) {
  const d = deliveries[o.id] || {};
  const box = el('div', {className: 'delivery'},
    el('p', {textContent: d.declaredAt ? `Você marcou como entregue em ${instant(d.declaredAt)}.` : 'Entrega ainda não marcada por você.'}),
    el('p', {textContent: d.answer
      ? `Cliente respondeu que ${ANSWERS[d.answer]} (${d.evidence === 'LINK' ? 'pelo link do pedido, sem confirmação de contato' : 'com contato confirmado'}).`
      : 'O cliente ainda não respondeu.'}));
  if (!d.declaredAt && !o.giftReview) box.append(el('button', {type: 'button', textContent: 'Marcar como entregue', onclick: guard(async e => {
    e.target.disabled = true;
    await api('POST', `/orders/${o.id}/delivered`);
    await loadOrders();
    say('Marcado como entregue. O cliente confirma pelo link do pedido.');
  })}));
  return box;
}

async function loadOrders() {
  const [{orders}, said] = await Promise.all([api('GET', '/orders'), api('GET', '/deliveries')]);
  deliveries = said;
  $('orders').replaceChildren(...(orders.length ? orders.map(card) : [el('p', {textContent: 'Nenhum pedido ainda.'})]));
}

async function loadCustomers() {
  const {items} = await api('GET', '/links');
  const people = items.filter(l => !l.erasedAt);
  $('customers').replaceChildren(...(people.length ? people.map(l => {
    const label = `${l.name || 'Sem nome'} · ${l.phone}`;
    const button = el('button', {type: 'button', textContent: 'Apagar dados', onclick: guard(async () => {
      // It cannot be undone: a second tap confirms.
      if (button.textContent === 'Apagar dados') {
        button.textContent = 'Tocar de novo para apagar tudo';
        return;
      }
      button.disabled = true;
      try {
        const r = await api('POST', `/links/${l.id}/erase`);
        await Promise.all([loadCustomers(), loadOrders()]);
        say(`Dados apagados: ${r.orders} pedido(s), ${r.photos} foto(s).`);
        $('message').scrollIntoView({block: 'center'});
      } catch (e) {
        button.disabled = false;
        button.textContent = 'Apagar dados';
        throw e;
      }
    })});
    // How many orders of this customer may wait for your answer at once.
    const limit = el('input', {type: 'number', min: 0, max: 50, value: l.maxWaiting, id: `limit-${l.id}`});
    const save = el('button', {type: 'button', textContent: 'Salvar limite', onclick: guard(async () => {
      await api('PUT', `/links/${l.id}/limit`, {maxWaiting: Number(limit.value)});
      say(Number(limit.value) ? `Limite salvo: até ${limit.value} pedidos aguardando.` : 'Limite removido: sem limite de pedidos aguardando.');
      $('message').scrollIntoView({block: 'center'});
    })});
    return el('div', {className: 'customer'}, el('p', {textContent: label}),
      el('label', {}, 'Pedidos aguardando resposta (0 = sem limite)', limit), save, button);
  }) : [el('p', {textContent: 'Nenhum cliente com dados guardados.'})]));
}

$('reload').onclick = guard(async () => { await loadOrders(); say('Lista atualizada.'); });

guard(async () => {
  const me = await api('GET', '/me');
  await Promise.all([loadOrders(), loadCustomers()]);
  if (me.role !== 'OWNER') $('privacy').hidden = true;
  $('panel').hidden = false;
})();
