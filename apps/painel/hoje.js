'use strict';
const $ = id => document.getElementById(id);
const ALLERGENS = {gluten: 'glúten', leite: 'leite', lactose: 'lactose', ovos: 'ovos', soja: 'soja', amendoim: 'amendoim',
  castanhas: 'castanhas', peixes: 'peixes', crustaceos: 'crustáceos', latex: 'látex'};
const brl = cents => (cents / 100).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(c => c !== null && c !== undefined && c !== false)); // a missing child is nothing, never the word "null"
  return node;
}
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
  try { await fn(event); } catch (e) { say(e.message, true); $('message').scrollIntoView({block: 'center'}); }
};

let view, owner = false, editing = null, filled = false;

const button = (text, onclick, label) => {
  const b = el('button', {type: 'button', textContent: text, onclick});
  if (label) b.setAttribute('aria-label', label);
  return b;
};

function draw(next) {
  view = next;
  $('state').textContent = view.open ? `Aberta até ${view.closes}` : 'Fechada: o cliente não vê a pronta entrega';
  $('state').className = 'badge' + (view.open ? '' : ' off');
  $('toggle').textContent = view.open ? 'Encerrar as vendas de hoje' : 'Abrir as vendas de hoje';
  $('closes').value = view.closes;
  $('hold').value = view.holdMinutes;
  $('repeat').hidden = !view.items.length;
  $('items').replaceChildren(...(view.items.length ? view.items.map(i => el('li', {},
    el('div', {}, el('strong', {textContent: i.name}),
      el('small', {textContent: `${brl(i.priceCents)} · restam ${i.left}${i.reserved ? ` · ${i.reserved} reservado(s)` : ''}`}),
      ...(owner ? [button('Editar', () => edit(i), `Editar ${i.name}`)] : [])),
    el('div', {className: 'count'},
      button('−', move(i, -1), `Menos um: ${i.name}`),
      el('output', {textContent: String(i.quantity), ariaLabel: `Quantidade de ${i.name}`}),
      button('+', move(i, 1), `Mais um: ${i.name}`),
      button('+5', move(i, 5), `+5 de ${i.name}`))))
    : [el('li', {textContent: 'Nada cadastrado ainda. Adicione o primeiro item abaixo.'})]));

  $('editor').hidden = !owner;
  if (!filled) {
    filled = true;
    for (const [box, id] of [['contains', 'c'], ['may', 'm']]) {
      $(box).replaceChildren(...view.allergens.map(a => el('label', {className: 'chip'},
        el('input', {type: 'checkbox', value: a, id: `${id}-${a}`}), ALLERGENS[a] || a)));
    }
    if (!view.items.length) $('editor').open = true;
  }
  $('from-label').hidden = !view.suggestions.length;
  $('from').replaceChildren(el('option', {value: '', textContent: 'Digitar do zero'}),
    ...view.suggestions.map((s, i) => el('option', {value: String(i), textContent: `${s.name} · ${brl(s.priceCents)}`})));
}
const move = (item, delta) => guard(async () => draw(await api('POST', '/ready/stock', {itemId: item.id, delta})));

const boxes = id => [...$(id).querySelectorAll('input')];
function fill(item) {
  $('name').value = item.name;
  $('price').value = Dinheiro.format(item.priceCents);
  $('price').setCustomValidity('');
  for (const [box, list] of [['contains', item.contains], ['may', item.mayContain]]) {
    for (const input of boxes(box)) input.checked = (list || []).includes(input.value);
  }
}
function edit(item) {
  editing = item;
  $('editor').open = true;
  $('editor').querySelector('summary').textContent = item ? `Editar ${item.name}` : 'Adicionar item';
  $('cancel-item').hidden = $('remove-item').hidden = !item;
  if (item) fill(item); else $('item').reset();
  $('reviewed').checked = !!item;
  delete $('remove-item').dataset.armed;
  $('remove-item').textContent = 'Tirar da lista';
  if (item) $('name').focus();
}

async function saveItem(archived) {
  const chosen = id => boxes(id).filter(i => i.checked).map(i => i.value);
  const body = {name: $('name').value, priceCents: Dinheiro.parse($('price').value),
    contains: chosen('contains'), mayContain: chosen('may'), reviewed: $('reviewed').checked, archived};
  draw(await api(editing ? 'PUT' : 'POST', '/ready/items' + (editing ? `/${editing.id}` : ''), body));
  edit(null);
  say(archived ? 'Item retirado da lista.' : 'Item salvo. Agora diga quantos tem hoje.');
}

Dinheiro.attach($('price'));
$('item').onsubmit = guard(() => saveItem(false));
$('cancel-item').onclick = () => edit(null);
$('remove-item').onclick = guard(async e => {
  if (!e.target.dataset.armed) { e.target.dataset.armed = '1'; e.target.textContent = 'Tocar de novo para tirar'; return; }
  await saveItem(true);
});
$('from').onchange = () => {
  const s = view.suggestions[Number($('from').value)];
  if ($('from').value !== '' && s) { fill(s); $('reviewed').checked = false; say('Confira os alergênicos: o recheio e a cobertura também contam.'); }
};
const saveDay = open => api('PUT', '/ready/day', {open, closes: $('closes').value, holdMinutes: Number($('hold').value)});
$('toggle').onclick = guard(async () => {
  draw(await saveDay(!view.open));
  say(view.open ? 'Vendas abertas. O cliente vê o que tem no link dele.' : 'Vendas encerradas.');
});
// Changing the time or the wait while open takes effect at once.
for (const id of ['closes', 'hold']) $(id).onchange = guard(async () => { if (view.open) { draw(await saveDay(true)); say('Salvo.'); } });
$('repeat').onclick = guard(async () => { draw(await api('POST', '/ready/repeat')); say('Quantidades repetidas. Confira antes de abrir.'); });

guard(async () => {
  const me = await api('GET', '/me');
  owner = me.role === 'OWNER';
  draw(await api('GET', '/ready'));
  $('panel').hidden = false;
})();
