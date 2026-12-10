'use strict';
const $ = id => document.getElementById(id);
const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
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
  node.append(...children);
  return node;
}

const brl = cents => (cents / 100).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});
const brDay = iso => new Date(iso + 'T12:00:00').toLocaleDateString('pt-BR', {weekday: 'short', day: '2-digit', month: '2-digit'});
const instant = iso => new Date(iso).toLocaleString('pt-BR', {day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'});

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
    el('legend', {}, `${brDay(o.day)} ${o.window} · ${o.protocol}`),
    el('p', {}, el('strong', {textContent: STATUS[o.status] || o.status}),
      o.status === 'ENVIADO' ? ` — responda até ${instant(o.holdExpiresAt)}` : ''),
    el('p', {textContent: o.erased ? 'Dados pessoais apagados' : `${o.contact.name} · ${o.contact.phone}`}),
    el('ul', {}, ...lines.map(text => el('li', {textContent: text}))),
    ...(o.photos.length ? [el('p', {textContent: `Fotos de referência (${o.photos.length})`}),
      el('div', {className: 'photos'}, ...o.photos.map((p, i) => {
        const url = `/api/v1/shop/orders/${o.id}/photos/${p.id}`;
        return el('a', {href: url, target: '_blank', rel: 'noopener noreferrer'},
          el('img', {src: url, alt: `Foto de referência ${i + 1} do pedido ${o.protocol}`, loading: 'lazy', width: 96, height: 96}));
      }))] : []),
    el('p', {textContent: value + (o.partial ? ' + itens a calcular' : '')}),
    ...(o.erased ? [] : [el('a', {className: 'button', href: `https://wa.me/${o.contact.phone.replace(/\D/g, '')}`,
      target: '_blank', rel: 'noopener noreferrer', textContent: 'Conversar no WhatsApp'})]));
  if (o.note) box.append(el('p', {textContent: `Seu recado: ${o.note}`}));
  if (o.status !== 'ENVIADO' && o.status !== 'CONFIRMADO') return box;

  const note = el('input', {maxLength: 300});
  const agreed = el('input', {type: 'checkbox'});
  box.append(el('label', {}, 'Recado para o cliente (opcional)', note));
  if (o.partial && o.status === 'ENVIADO') {
    box.append(el('label', {}, agreed, 'Já combinei com o cliente o valor dos itens a calcular'));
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
        const out = await api('POST', `/orders/${o.id}/decision`, {action, note: note.value, agreed: agreed.checked});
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

async function loadOrders() {
  const {orders} = await api('GET', '/orders');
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

async function loadAgenda() {
  const {open, settings} = await api('GET', '/schedule');
  $('closed').hidden = open;
  $('weekdays').replaceChildren(...WEEKDAYS.map((name, i) =>
    el('label', {}, name, el('input', {id: 'day' + i, type: 'number', min: 0, max: 1000, value: settings.capacity[i]}))));
  $('windows').value = settings.windows.join('\n');
  $('blocked').value = settings.blocked.map(d => d.split('-').reverse().join('/')).join('\n');
  $('horizon').value = settings.horizonDays;
  $('hold').value = settings.holdHours;
}

const list = id => $(id).value.split('\n').map(t => t.trim()).filter(Boolean);

$('save').onclick = guard(async () => {
  await api('PUT', '/schedule', {
    capacity: WEEKDAYS.map((_, i) => Number($('day' + i).value)),
    windows: list('windows').map(w => w.replace(/\s*(-|–|às|as)\s*/i, '-')),
    blocked: list('blocked').map(d => d.split('/').reverse().join('-')),
    horizonDays: Number($('horizon').value),
    holdHours: Number($('hold').value),
  });
  await loadAgenda();
  say('Agenda salva.');
  $('message').scrollIntoView({block: 'center'});
});
$('reload').onclick = guard(async () => { await loadOrders(); say('Lista atualizada.'); });

guard(async () => {
  const me = await api('GET', '/me');
  await Promise.all([loadOrders(), loadAgenda(), loadCustomers()]);
  if (me.role !== 'OWNER') $('privacy').hidden = true;
  if (me.role !== 'OWNER') $('save').hidden = true;
  $('panel').hidden = false;
})();
