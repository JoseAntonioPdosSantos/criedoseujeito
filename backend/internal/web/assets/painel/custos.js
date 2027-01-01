'use strict';
// Custos e rentabilidade: por enquanto, o cadastro de insumos. O custo de cada insumo é calculado
// pelo servidor; a prévia do formulário usa a mesma conta (inteiros, arredondando meio para cima).
const $ = id => document.getElementById(id);
const KIND = {mass: 'Peso', volume: 'Volume', unit: 'Unidade'};
const UNITS = {mass: ['kg', 'g'], volume: ['L', 'ml'], unit: ['un']};
const FACTOR = {kg: 1000n, g: 1n, L: 1000n, ml: 1n, un: 1n};
const CANON = {mass: 'g', volume: 'ml', unit: 'un'};
const SHOW = {mass: ['kg', 1000n], volume: ['L', 1000n], unit: ['un', 1n]}; // unidade em que o custo é mostrado
const PAGE = 25;
const SEARCH = {timer: 0};
let items = [], total = 0, offset = 0, editing = null, opener = null, requestNo = 0;

function say(text, error) {
  $('message').textContent = text;
  $('message').classList.toggle('error', !!error);
}
async function api(method, path, body) {
  const res = await fetch('/api/v1/shop' + path, {method, headers: body ? {'Content-Type': 'application/json'} : {}, body: body && JSON.stringify(body)});
  const data = res.status === 204 ? null : await res.json();
  if (res.status === 401) location.href = '/painel';
  if (!res.ok) { const e = new Error(data.errors?.[0]?.message || data.title); e.status = res.status; e.code = data.code; e.data = data; e.field = data.errors?.[0]?.field; throw e; }
  return data;
}
// el monta um elemento; texto vindo do banco nunca vira HTML.
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(c => c !== null && c !== undefined && c !== false));
  return node;
}

// ---- números, sem ponto flutuante ----
const group = n => n.toLocaleString('pt-BR');
// Custo em micro-reais (1e-6 R$) por g, ml ou un, mostrado por kg, L ou un, com 2 casas (ou 4 se for muito pequeno).
function reais(micro, mult = 1n, digits) {
  const total = BigInt(micro) * mult;
  const d = digits ?? (total > 0n && total < 10_000n ? 4 : 2);
  const scale = 10n ** BigInt(6 - d), p = 10n ** BigInt(d);
  const rounded = (total + scale / 2n) / scale;
  return `R$ ${group(rounded / p)}${d ? ',' + String(rounded % p).padStart(d, '0') : ''}`;
}
const perDisplay = i => `${reais(i.unitCostMicro, SHOW[i.kind][1])} / ${SHOW[i.kind][0]}`;
const perCanon = i => `${reais(i.unitCostMicro, 1n, 4)} por ${CANON[i.kind]}`;
const day = iso => iso.split('-').reverse().join('/');
const when = iso => Fuso.dateTime(iso, {day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'});
const qty = text => text.replace('.', ',');

// A mesma conta do servidor: preço × 1e4 µR$ ÷ (quantidade em g/ml/un × rendimento), meio para cima.
function decimal(text, places) {
  const raw = String(text).replace(/\s/g, '');
  if (!raw) return null;
  const t = raw.includes(',') ? raw.replace(/\./g, '').replace(',', '.') : raw;
  const m = /^(\d{1,12})(?:\.(\d*))?$/.exec(t);
  if (!m || (m[2] || '').length > places) return null;
  return BigInt(m[1] + (m[2] || '').padEnd(places, '0'));
}
function previewMicro(kind, unit, cents, qtyText, yieldText) {
  const q = decimal(qtyText, 3), y = decimal(yieldText === '' ? '100' : yieldText, 2);
  if (q === null || y === null || q < 1n || y < 1n || y > 10000n || cents === null || Number.isNaN(cents) || !UNITS[kind].includes(unit)) return null;
  const num = BigInt(cents) * 10_000n * 1000n * 10_000n, den = q * FACTOR[unit] * y;
  return (2n * num + den) / (2n * den);
}

// ---- abas ----
const TABS = [...document.querySelectorAll('#tabs [role=tab]')];
function pick(tab, focus) {
  if (tab.getAttribute('aria-disabled') === 'true') return;
  for (const t of TABS) {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    $(t.getAttribute('aria-controls')).hidden = !on;
  }
  history.replaceState(null, '', '#' + tab.id.replace('tab-', ''));
  tab.scrollIntoView?.({block: 'nearest', inline: 'nearest'});
  if (focus) tab.focus();
}
for (const t of TABS) {
  t.onclick = () => t.getAttribute('aria-disabled') === 'true' ? say('O seu plano não inclui esta seção.') : (say(''), pick(t));
  t.onkeydown = e => {
    const live = TABS.filter(x => x.getAttribute('aria-disabled') !== 'true');
    const at = live.indexOf(t), go = {ArrowRight: 1, ArrowLeft: -1}[e.key];
    if (go) { e.preventDefault(); pick(live[(at + go + live.length) % live.length], true); }
    if (e.key === 'Home') { e.preventDefault(); pick(live[0], true); }
    if (e.key === 'End') { e.preventDefault(); pick(live[live.length - 1], true); }
  };
}
pick(TABS.find(t => '#' + t.id.replace('tab-', '') === location.hash && t.getAttribute('aria-disabled') !== 'true') || $('tab-geral'));

// What the plan leaves out is shown as unavailable (decision 0050); the server refuses it anyway.
(async () => {
  const {plan} = await api('GET', '/plan'), f = plan.limits.features;
  if (!f) return;
  const has = {'tab-geral': f.costControl, 'tab-fichas': f.sheets, 'tab-insumos': f.supplies, 'tab-preco': f.costControl && f.simulation !== false, 'tab-cmv': f.costControl};
  const out = TABS.filter(t => has[t.id] === false);
  if (!out.length) return;
  for (const t of out) t.setAttribute('aria-disabled', 'true');
  const open = TABS.find(t => t.getAttribute('aria-disabled') !== 'true');
  if (!open) {
    $('tabs').hidden = true;
    for (const t of TABS) $(t.getAttribute('aria-controls')).hidden = true;
  } else if (out.some(t => t.getAttribute('aria-selected') === 'true')) pick(open);
  say(open ? 'Algumas seções não fazem parte do seu plano.' : 'O seu plano não inclui custos e rentabilidade. O que você já cadastrou continua guardado; veja em Meu plano.');
})().catch(() => {});

// ---- lista ----
const query = () => `?${new URLSearchParams({q: $('q').value.trim(), kind: $('kind').value, status: $('status').value, limit: PAGE, offset})}`;
async function load() {
  const no = ++requestNo;
  $('list-area').setAttribute('aria-busy', 'true');
  if (!items.length) $('list-area').replaceChildren(el('p', {className: 'hint', textContent: 'Carregando insumos…'}));
  try {
    const r = await api('GET', '/costs/ingredients' + query());
    if (no !== requestNo) return; // outra busca mais nova já saiu
    ({items, total} = r);
    if (!items.length && offset > 0) { offset = Math.max(0, (Math.ceil(total / PAGE) - 1) * PAGE); return load(); }
    draw();
  } catch (e) {
    if (no !== requestNo) return;
    $('list-area').replaceChildren(el('p', {className: 'message error', role: 'alert', textContent: 'Não foi possível carregar os insumos. '}, el('button', {type: 'button', textContent: 'Tentar de novo', onclick: load})));
    $('pager').hidden = true;
  } finally { $('list-area').removeAttribute('aria-busy'); }
}
function row(i) {
  const edit = el('button', {type: 'button', className: 'cost-edit', textContent: 'Editar', onclick: () => openSheet(i, edit)});
  edit.setAttribute('aria-label', `Editar ${i.name}`);
  const fact = (label, ...value) => el('div', {className: 'fact'}, el('dt', {textContent: label}), el('dd', {}, ...value));
  return el('li', {className: 'cost-row' + (i.active ? '' : ' off')},
    el('div', {className: 'c-name'}, el('strong', {textContent: i.name}), el('span', {className: 'chip', textContent: KIND[i.kind]}), i.active ? null : el('span', {className: 'chip off', textContent: 'Inativo'})),
    el('dl', {className: 'facts'},
      fact('Compra', `${qty(i.packQty)} ${i.purchaseUnit} por `, el('span', {className: 'nw', textContent: `R$ ${Dinheiro.format(i.priceCents)}`})),
      fact('Custo utilizável', el('strong', {textContent: perDisplay(i)}), el('small', {textContent: perCanon(i)})),
      fact('Rendimento', `${qty(i.yieldPercent)}%`),
      fact('Custo desde', day(i.validFrom), i.source ? el('small', {textContent: i.source}) : null)),
    edit);
}
function draw() {
  const filtered = $('q').value.trim() || $('kind').value || $('status').value !== 'active';
  if (!items.length) {
    $('list-area').replaceChildren(el('div', {className: 'cost-empty'},
      el('p', {}, el('strong', {textContent: filtered ? 'Nenhum insumo encontrado.' : 'Nenhum insumo cadastrado ainda.'})),
      el('p', {className: 'hint', textContent: filtered ? 'Mude a busca ou os filtros.' : 'Comece pelos ingredientes e embalagens que você mais usa. Exemplo: farinha, ovos, leite, chocolate, caixa de bolo.'})));
    $('pager').hidden = true;
    return;
  }
  const head = el('li', {className: 'cost-head'}, ...['Insumo', 'Compra', 'Custo utilizável', 'Rendimento', 'Custo desde', ''].map(t => el('span', {textContent: t})));
  head.setAttribute('aria-hidden', 'true');
  $('list-area').replaceChildren(el('ul', {className: 'cost-list'}, head, ...items.map(row)));
  const last = Math.min(offset + items.length, total);
  $('range').textContent = `${offset + 1}–${last} de ${total}`;
  $('prev').disabled = offset === 0;
  $('next').disabled = last >= total;
  $('pager').hidden = total <= PAGE;
}
for (const id of ['kind', 'status']) $(id).onchange = () => { offset = 0; load(); };
$('q').oninput = () => { clearTimeout(SEARCH.timer); SEARCH.timer = setTimeout(() => { offset = 0; load(); }, 250); };
$('filters').onsubmit = e => { e.preventDefault(); offset = 0; load(); };
$('prev').onclick = () => { offset = Math.max(0, offset - PAGE); load(); };
$('next').onclick = () => { offset += PAGE; load(); };

// ---- formulário (gaveta) ----
const sheet = $('sheet');
let unit = 'kg';
Dinheiro.attach($('f-price'), () => refresh());
function fillUnits(kind, chosen) {
  $('f-unit').replaceChildren(...UNITS[kind].map(u => el('option', {value: u, textContent: {kg: 'kg (quilo)', g: 'g (grama)', L: 'L (litro)', ml: 'ml (mililitro)', un: 'un (unidade)'}[u]})));
  unit = UNITS[kind].includes(chosen) ? chosen : UNITS[kind][0];
  $('f-unit').value = unit;
}
function refresh() {
  const kind = $('f-kind').value, cents = Dinheiro.parse($('f-price').value);
  const micro = previewMicro(kind, unit, cents, $('f-qty').value, $('f-yield').value);
  $('preview').replaceChildren(micro === null
    ? el('span', {className: 'hint', textContent: 'Informe a quantidade e o preço para ver o custo utilizável.'})
    : el('span', {}, 'Custo utilizável: ', el('strong', {textContent: `${reais(micro, SHOW[kind][1])} / ${SHOW[kind][0]}`}), ` (${reais(micro, 1n, 4)} por ${CANON[kind]})`));
}
function note(text) { $('sheet-note').textContent = text || ''; $('sheet-note').hidden = !text; }
function mark(field) {
  for (const n of sheet.querySelectorAll('[aria-invalid]')) n.removeAttribute('aria-invalid');
  const input = {name: 'f-name', kind: 'f-kind', purchaseUnit: 'f-unit', packQty: 'f-qty', priceCents: 'f-price', yieldPercent: 'f-yield', source: 'f-source', validFrom: 'f-from'}[field];
  if (input) { $(input).setAttribute('aria-invalid', 'true'); $(input).focus(); }
}
function openSheet(i, from) {
  editing = i || null;
  opener = from || $('new');
  note('');
  mark('');
  $('sheet-title').textContent = i ? 'Editar insumo' : 'Novo insumo';
  $('f-name').value = i?.name || '';
  $('f-kind').value = i?.kind || 'mass';
  fillUnits($('f-kind').value, i?.purchaseUnit);
  $('f-qty').value = i ? qty(i.packQty) : '';
  $('f-price').value = i ? Dinheiro.format(i.priceCents) : '';
  $('f-yield').value = i ? qty(i.yieldPercent) : '100';
  $('f-source').value = i?.source || '';
  $('f-from').value = i?.validFrom || '';
  Fuso.shopToday().then(day => {
    $('f-from').max = day;
    if (!i && !$('f-from').value) $('f-from').value = day;
  });
  const locked = !!i && !i.active;
  for (const n of sheet.querySelectorAll('input,select')) n.disabled = locked;
  $('save').hidden = locked;
  $('toggle-active').hidden = !i;
  $('toggle-active').textContent = i?.active === false ? 'Reativar' : 'Inativar';
  $('history-box').hidden = !i;
  $('history').replaceChildren();
  refresh();
  sheet.showModal();
  (locked ? $('toggle-active') : $('f-name')).focus();
  if (i) loadHistory(i.id);
}
const EVENT = {created: 'Cadastrado', cost: 'Custo alterado', edited: 'Dados alterados', deactivated: 'Inativado', reactivated: 'Reativado'};
async function loadHistory(id) {
  try {
    const r = await api('GET', `/costs/ingredients/${id}`);
    if (editing?.id !== id) return;
    $('history').replaceChildren(...r.history.map(c => el('li', {},
      el('strong', {textContent: EVENT[c.event] || c.event}), ' ',
      c.event === 'cost' ? `R$ ${Dinheiro.format(c.oldPriceCents)} → R$ ${Dinheiro.format(c.newPriceCents)}` : c.event === 'created' ? `R$ ${Dinheiro.format(c.newPriceCents)}` : '',
      el('small', {textContent: `${when(c.changedAt)}${c.changedBy ? ' · ' + c.changedBy : ''}${c.source ? ' · ' + c.source : ''}`}))));
  } catch { $('history').replaceChildren(el('li', {className: 'hint', textContent: 'Não foi possível carregar o histórico.'})); }
}
function closeSheet() { sheet.close(); }
sheet.addEventListener('close', () => { editing = null; (opener?.isConnected ? opener : $('new')).focus(); });
sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); }); // toque fora (no fundo escurecido)
$('sheet-close').onclick = $('cancel').onclick = closeSheet;
$('new').onclick = () => openSheet(null, $('new'));
$('f-kind').onchange = () => { fillUnits($('f-kind').value); refresh(); };
$('f-unit').onchange = () => { unit = $('f-unit').value; refresh(); };
for (const id of ['f-qty', 'f-yield']) $(id).oninput = refresh;

function body() {
  const cents = Dinheiro.parse($('f-price').value);
  return {name: $('f-name').value, kind: $('f-kind').value, purchaseUnit: $('f-unit').value, packQty: $('f-qty').value,
    priceCents: cents === null || Number.isNaN(cents) ? null : cents, yieldPercent: $('f-yield').value, source: $('f-source').value,
    validFrom: $('f-from').value, revision: editing?.revision || 0};
}
async function saved(message) {
  closeSheet();
  say(message);
  await load();
}
$('form').onsubmit = async e => {
  e.preventDefault();
  note(''); mark('');
  $('save').disabled = true;
  try {
    const b = body();
    if (editing) await api('PUT', `/costs/ingredients/${editing.id}`, b); else await api('POST', '/costs/ingredients', b);
    await saved(editing ? 'Insumo salvo.' : 'Insumo cadastrado.');
  } catch (err) {
    note(err.message);
    if (err.field) mark(err.field);
    if (err.status === 409 && err.code === 'INGREDIENT_CHANGED') {
      const again = el('button', {type: 'button', textContent: 'Ver a versão atual', onclick: async () => { const id = editing.id; closeSheet(); await load(); openSheet(items.find(x => x.id === id) || null, opener); }});
      $('sheet-note').append(' ', again);
    }
  } finally { $('save').disabled = false; }
};
$('toggle-active').onclick = async () => {
  const id = editing.id, on = !editing.active;
  const go = async confirm => { await api('POST', `/costs/ingredients/${id}/${on ? 'reactivate' : 'deactivate'}`, confirm ? {confirm: true} : undefined); await saved(on ? 'Insumo reativado.' : 'Insumo inativado. Ele continua no histórico e pode ser reativado.'); };
  try { await go(false); }
  catch (err) {
    note(err.message); if (err.field) mark(err.field);
    if (err.code === 'IN_USE') showUses($('sheet-note'), err.data.usedBy, () => go(true).catch(e => note(e.message)));
  }
};
// Quem usa o que seria inativado: lista, e o botão que confirma.
function showUses(box, uses, confirm) {
  box.append(el('ul', {className: 'uses'}, ...uses.map(u => el('li', {textContent: u.label}))), el('button', {type: 'button', className: 'danger', textContent: 'Inativar mesmo assim', onclick: confirm}));
}

load();
