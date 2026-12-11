'use strict';
const $ = id => document.getElementById(id);
const GROUPS = [['sponge', 'Massas', ['per_kg']], ['filling', 'Recheios', ['per_kg']],
  ['frosting', 'Coberturas', ['per_kg', 'fixed']], ['color', 'Cores', ['fixed']],
  ['finish', 'Acabamentos', ['fixed', 'on_request']], ['decoration', 'Decorações', ['fixed', 'per_unit', 'on_request']],
  ['shape', 'Formatos', ['fixed', 'on_request']], ['structure', 'Estrutura', ['fixed', 'on_request']], ['layers', 'Camadas', ['fixed', 'on_request']],
  ['size', 'Tamanhos', ['fixed', 'on_request']], ['accessory', 'Acessórios', ['fixed', 'per_unit', 'on_request']], ['syrup', 'Caldas', ['fixed', 'on_request']]];
// Groups the customer cannot pick from yet: they are kept in the catalogue, with prices.
const SOON = ['shape', 'structure', 'layers', 'size', 'accessory', 'syrup'];
const CHARGES = {per_kg: 'Por quilo', fixed: 'Valor fixo', per_unit: 'Por unidade', on_request: 'Sob consulta'};
const LOOKS = {sponge: ['generic', 'vanilla', 'chocolate', 'red-velvet', 'carrot'],
  filling: ['generic', 'brigadeiro', 'milk-powder', 'strawberry', 'dulce-de-leche'],
  frosting: ['generic', 'whipped', 'ganache', 'buttercream'], color: ['ivory', 'rose', 'cocoa', 'blue', 'green'],
  finish: ['smooth', 'drip', 'naked'], decoration: ['generic', 'none', 'strawberries', 'flowers', 'sprinkles', 'candle']};
const LOOK_NAMES = {generic: 'Genérico', vanilla: 'Baunilha', chocolate: 'Chocolate', 'red-velvet': 'Red velvet', carrot: 'Cenoura',
  brigadeiro: 'Brigadeiro', 'milk-powder': 'Leite em pó', strawberry: 'Morango', 'dulce-de-leche': 'Doce de leite',
  whipped: 'Chantilly', ganache: 'Ganache', buttercream: 'Buttercream', ivory: 'Marfim', rose: 'Rosa', cocoa: 'Cacau',
  blue: 'Azul', green: 'Verde', smooth: 'Liso', drip: 'Escorrido', naked: 'Naked', none: 'Nenhum', strawberries: 'Morangos',
  flowers: 'Flores', sprinkles: 'Granulado', candle: 'Vela'};
for (const g of SOON) LOOKS[g] = ['generic'];
const ALLERGENS = {gluten: 'Glúten', leite: 'Leite', lactose: 'Lactose', ovos: 'Ovos', soja: 'Soja', amendoim: 'Amendoim',
  castanhas: 'Castanhas e nozes', peixes: 'Peixes', crustaceos: 'Crustáceos', latex: 'Látex'};
let doc, revision, dirty = false, owner = false, last;

// A message that stays in view wherever the page is scrolled.
let toastTimer;
function notify(text, error) {
  const box = $('toast');
  box.textContent = text;
  box.classList.toggle('error', !!error);
  box.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { box.hidden = true; }, error ? 12000 : 6000);
}

function say(text, error) {
  if (error) notify(text, true); // an error must be seen wherever the page is scrolled
  $('message').textContent = text;
  $('message').classList.toggle('error', !!error);
}
async function api(method, path, body) {
  const res = await fetch('/api/v1/shop' + path, {method,
    headers: body ? {'Content-Type': 'application/json'} : {}, body: body && JSON.stringify(body)});
  const data = await res.json();
  if (res.status === 401) location.href = '/painel';
  if (!res.ok) throw new Error((data.errors || []).map(e => e.message).join(' · ') || data.title);
  return data;
}
const guard = fn => async () => {
  try { await fn(); } catch (e) { say(e.message, true); }
};
// el builds an element; text from the shop never becomes HTML.
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}
const field = (label, input) => el('label', {}, label, input);
const changed = () => { dirty = true; say('Há mudanças não salvas.'); paintState(); drawTabs?.(); paintProblems?.(); };

// Sections of the catalogue: prices and sizes first, then one tab per group.
let panes = [], tab = location.hash.slice(1) || 'produtos';
// What the customers see against what the shop has: said plainly, in the header.
function paintState() {
  if (!last) return;
  const pending = last.changes || [], v = last.publishedVersion;
  let text, warn = true;
  if (dirty) text = 'Mudanças não salvas';
  else if (!v) text = 'Nada publicado: clientes não veem o catálogo';
  else if (pending.length) text = `Há alterações não publicadas · clientes veem a versão ${v}`;
  else { text = `Tudo publicado · versão ${v}`; warn = false; }
  $('state').textContent = text;
  $('state').classList.toggle('warn', warn);
  const box = $('pending');
  box.hidden = !pending.length;
  if (pending.length) {
    $('pending-title').textContent = v
      ? `${pending.length} ${pending.length === 1 ? 'grupo tem' : 'grupos têm'} alterações que os clientes ainda não veem`
      : 'Nada foi publicado ainda: tudo abaixo ainda não aparece para os clientes';
    $('pending-list').replaceChildren(...pending.flatMap(ch => ch.lines.map(line => el('li', {}, el('strong', {textContent: ch.title + ': '}), line))));
  }
}

// The pending items of each group, with a way straight to the place that fixes them.
function paintProblems() {
  const rows = [];
  for (const [key, title] of GROUPS) {
    const list = doc.options[key] || [];
    const price = list.filter(o => o.active && o.charge !== 'on_request' && o.priceCents == null).length;
    const allergens = list.filter(o => o.active && o.edible && !o.allergensReviewed).length;
    if (!price && !allergens) continue;
    const parts = [price && `${price} sem preço`, allergens && `${allergens} com alergênicos por conferir`].filter(Boolean).join(' e ');
    rows.push(el('li', {}, el('span', {textContent: `${title}: ${parts}`}), el('button', {type: 'button', textContent: 'Resolver em lote', onclick: () => {
      location.hash = key;
      setTimeout(() => {
        const bulk = $('pane-' + key)?.querySelector('details.bulk');
        if (bulk) { bulk.open = true; bulk.scrollIntoView({block: 'center', behavior: 'smooth'}); }
      }, 50);
    }})));
  }
  $('problem-groups').replaceChildren(...rows);
}

// The catalogue opens on the shop's products; each product then shows only its own sections.
const SECTIONS = {
  festive_cake: [['Preços', ['precos']], ['O bolo', ['sponge', 'filling', 'frosting', 'color', 'finish']],
    ['Decoração e extras', ['decoration', 'accessory', 'syrup', 'shape']], ['Em breve para o cliente', ['structure', 'layers', 'size']]],
  simple_cake: [['Bolo simples', ['simple-flavors', 'simple-sizes', 'simple-toppings', 'simple-rules']]],
  savory_pack: [['Cento de salgados', ['savory-kinds', 'savory-rules']]],
  item: [['Outros produtos', ['shelf-items', 'shelf-rules']]],
  general: [['Entrega', ['entrega']]],
};
// The product a section belongs to ('general' is what every product shares).
const productOf = id => Object.entries(SECTIONS).find(([, groups]) => groups.some(([, ids]) => ids.includes(id)))?.[0];
const productIsOn = kind => kind === 'general' || sells(kind);
const NAV = () => tab === 'produtos' || !productOf(tab) ? [] : SECTIONS[productOf(tab)];
const NAV_KINDS = {simple_cake: 'Bolo simples', savory_pack: 'Cento de salgados', item: 'Outros produtos'};
// A pane is shown when its product is on.
const paneOn = p => !p.kind || sells(p.kind);

// What stops a group from being published: items without price or without reviewed allergens.
function groupIssues(key) {
  return (doc.options[key] || []).filter(o => o.active && ((o.charge !== 'on_request' && o.priceCents == null) || (o.edible && !o.allergensReviewed))).length;
}

function drawTabs() {
  if (!doc) return;
  const all = [{id: 'precos', title: 'Preços e tamanho'}, ...panes];
  if (!all.some(t => t.id === tab) || (tab !== 'produtos' && !productIsOn(productOf(tab)))) tab = 'produtos';
  const hub = tab === 'produtos';
  $('back').hidden = hub;
  $('catnav').hidden = hub;
  $('catalog-layout').classList.toggle('hub', hub);
  $('facts').hidden = hub; // the product cards already say it
  const byId = Object.fromEntries(all.map(t => [t.id, t]));
  const pendingGroups = new Set((last?.changes || []).flatMap(ch => ch.group === 'zones' ? ['entrega'] : ch.group === 'rules' ? ['precos', 'produtos'] : NAV_KINDS[ch.group] ? panes.filter(p => p.kind === ch.group).map(p => p.id) : [ch.group]));
  const item = t => {
    const count = t.list ? t.list.filter(o => o.active).length + (t.id === 'shape' ? doc.shapes.length : 0) : null;
    const issues = t.issues ? t.issues() : groupIssues(t.id);
    const parts = [el('span', {className: 'nav-name', textContent: t.title})];
    if (issues) parts.push(el('span', {className: 'nav-issue', title: `${issues} para resolver antes de publicar`, textContent: `${issues} a resolver`}));
    else if (pendingGroups.has(t.id)) parts.push(el('span', {className: 'nav-dot', title: 'Há alterações que os clientes ainda não veem', textContent: '●'}));
    if (count != null) parts.push(el('span', {className: 'nav-count', textContent: String(count)}));
    const b = el('button', {type: 'button', className: 'nav-item', id: 'tab-' + t.id, onclick: () => { catnav(false); location.hash = t.id; }}, ...parts);
    if (t.id === tab) b.setAttribute('aria-current', 'page');
    return b;
  };
  $('tabs').replaceChildren(...NAV().map(([title, ids]) => el('div', {className: 'nav-section'},
    el('h2', {className: 'nav-title', textContent: title}), ...ids.filter(id => byId[id]).map(id => item(byId[id])))));
  if (hub) {
    byId.produtos.node.refresh?.();
  }
  const now = byId[tab];
  const nowCount = now.list ? now.list.filter(o => o.active).length + (now.id === 'shape' ? doc.shapes.length : 0) : null;
  $('catnav-toggle').replaceChildren(el('span', {className: 'nav-kicker', textContent: 'Seção'}), el('span', {className: 'nav-name', textContent: now.title}),
    ...(nowCount != null ? [el('span', {className: 'nav-count', textContent: String(nowCount)})] : []), el('span', {className: 'nav-chevron'}));
  $('pane-precos').hidden = tab !== 'precos';
  for (const p of panes) $('pane-' + p.id).hidden = tab !== p.id || !paneOn(p);
}
// On a phone the list of sections folds into one button.
function catnav(open) {
  $('catnav').classList.toggle('open', open);
  $('catnav-toggle').setAttribute('aria-expanded', String(open));
}
$('catnav-toggle').onclick = () => catnav(!$('catnav').classList.contains('open'));
addEventListener('keydown', e => { if (e.key === 'Escape' && $('catnav').classList.contains('open')) { catnav(false); $('catnav-toggle').focus(); } });
addEventListener('hashchange', () => { tab = location.hash.slice(1) || 'produtos'; drawTabs(); });

function text(label, obj, key, max = 60) {
  return field(label, el('input', {value: obj[key] ?? '', maxLength: max, oninput: e => { obj[key] = e.target.value; changed(); }}));
}
function number(label, obj, key, scale = 1) {
  return field(label, el('input', {type: 'number', min: 0, value: (obj[key] ?? 0) / scale,
    oninput: e => { obj[key] = Math.round(Number(e.target.value) * scale); changed(); }}));
}
// Money is typed in reais and kept in cents; empty means "no value yet".
// Zero is a value. "12,50", "12.50", "1.250,00" and "R$ 0" are all understood.
function parseMoney(text) {
  const raw = text.replace(/R\$|\s/g, '');
  let plain;
  if (/^\d+(,\d{1,2})?$/.test(raw) || /^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(raw)) plain = raw.replace(/\./g, '').replace(',', '.');
  else if (/^\d+\.\d{1,2}$/.test(raw)) plain = raw;
  else return NaN;
  return Math.round(Number(plain) * 100);
}
const reais = cents => cents == null ? '' : (cents / 100).toFixed(2).replace('.', ',');
function money(label, obj, key) {
  return field(label, el('input', {inputMode: 'decimal', value: reais(obj[key]), placeholder: 'sem valor',
    oninput: e => {
      const raw = e.target.value.trim();
      const cents = raw ? parseMoney(raw) : null;
      e.target.setCustomValidity(Number.isNaN(cents) ? 'Use o formato 85,00 (0,00 se for sem custo)' : '');
      e.target.reportValidity();
      if (Number.isNaN(cents)) return;
      obj[key] = cents;
      changed();
    }}));
}
function check(label, checked, onchange) {
  return el('label', {}, el('input', {type: 'checkbox', checked, onchange: e => { onchange(e.target.checked); changed(); }}), label);
}
function select(label, obj, key, entries, after) {
  const input = el('select', {onchange: e => { obj[key] = e.target.value; changed(); after?.(); }},
    ...entries.map(([value, textContent]) => el('option', {value, textContent})));
  input.value = obj[key];
  return field(label, input);
}
const newID = () => 'i-' + crypto.getRandomValues(new Uint32Array(2)).join('-');

function item(title, active, ...fields) {
  return el('details', {className: 'row'}, el('summary', {}, title + (active ? '' : ' (desativado)')), ...fields);
}
function listWithAdd(list, view, label, blank) {
  const box = el('div');
  const draw = () => box.replaceChildren(...list.map(x => view(x, () => {
    list.splice(list.indexOf(x), 1); changed(); draw();
  })), el('button', {type: 'button', textContent: label, onclick: () => {
    list.push(blank()); changed(); draw(); box.querySelector('details:last-of-type').open = true;
  }}));
  draw();
  return box;
}
// Removing asks twice: the first touch only arms the button.
const remover = remove => {
  const button = el('button', {type: 'button', textContent: 'Remover', onclick: () => {
    if (button.dataset.armed) return remove();
    button.dataset.armed = '1';
    button.textContent = 'Confirmar remoção';
    setTimeout(() => { if (button.isConnected) { delete button.dataset.armed; button.textContent = 'Remover'; } }, 4000);
  }});
  return button;
};

function policy() {
  // Old drafts have no portion yet: the guide's usual one is shown and saved.
  doc.portion = Object.assign({sliceG: 100, onlyG: 150, sweetsG: 100, feastG: 60}, doc.portion);
  const tolerance = el('div', {}, number('Variação de peso aceita (%)', doc.policy, 'toleranceBps', 100));
  const hide = () => { tolerance.hidden = doc.policy.mode !== 'by_weight'; };
  hide();
  const shapes = [['round', 'Redondo'], ['square', 'Quadrado']].map(([key, name]) =>
    check(name, doc.shapes.includes(key), on => { doc.shapes = doc.shapes.filter(s => s !== key).concat(on ? [key] : []); }));
  $('policy').replaceChildren(
    select('Como o preço é fechado', doc.policy, 'mode', [['by_weight', 'Varia conforme o peso do bolo pronto'], ['fixed', 'Preço fechado']], hide),
    tolerance, money('Preço base por quilo (R$)', doc, 'basePerKgCents'),
    el('p', {className: 'message'}, 'Formatos oferecidos'), ...shapes,
    check('Mesmo sabor em todos os andares', doc.singleFlavor, on => { doc.singleFlavor = on; }),
    number('Recheios por andar (1 ou 2)', doc, 'maxFillings'),
    number('Decorações por bolo (0 a 3)', doc, 'maxDecorations'),
    text('Complemento do aviso de alergênicos', doc, 'allergenNote', 500),
    el('p', {className: 'message'}, 'Porção do guia de tamanho (só orienta o cliente, não muda o preço)'),
    number('Gramas de bolo em cada fatia dos tamanhos', doc.portion, 'sliceG'),
    number('Gramas por convidado quando o bolo é a única sobremesa', doc.portion, 'onlyG'),
    number('Gramas por convidado com docinhos na mesa', doc.portion, 'sweetsG'),
    number('Gramas por convidado em mesa farta', doc.portion, 'feastG'));
}

// Weights are typed in kilos and kept in grams.
const kilos = g => String(g / 1000).replace('.', ',');
function weight(label, obj, key) {
  return field(label, el('input', {inputMode: 'decimal', value: kilos(obj[key]),
    oninput: e => { obj[key] = Math.round(Number(e.target.value.replace(',', '.')) * 1000) || 0; changed(); }}));
}

function tierRuleView(r) {
  const split = field('Como o peso se divide, de baixo para cima, em % (ex.: 60 + 40)', el('input', {
    value: r.splitBps.map(b => b / 100).join(' + '),
    oninput: e => {
      r.splitBps = e.target.value.split('+').map(x => Math.round(Number(x.trim().replace(',', '.')) * 100) || 0);
      changed();
    }}));
  return item(r.count === 1 ? '1 andar' : r.count + ' andares', r.active,
    check('Oferecido', r.active, on => { r.active = on; }),
    weight('Peso mínimo com esta quantidade de andares (kg)', r, 'minG'), split,
    money('Montagem (R$)', r, 'assemblyCents'),
    number('Dias extras de antecedência', r, 'extraLeadDays'), number('Pontos extras de produção', r, 'extraPoints'));
}

function bandView(band, remove) {
  return item('Até ' + kilos(band.upToG) + ' kg', true, weight('Até (kg)', band, 'upToG'),
    number('Antecedência (dias)', band, 'leadDays'), number('Pontos de produção', band, 'points'), remover(remove));
}

function sizing() {
  const s = doc.sizing;
  $('sizes').replaceChildren(
    el('p', {className: 'message'}, 'O cliente escolhe os quilos e os andares separadamente. Os quilos andam de passo em passo, entre o mínimo e o máximo.'),
    weight('Passo (kg)', s, 'stepG'), weight('Menor bolo (kg)', s, 'minG'), weight('Maior bolo (kg)', s, 'maxG'),
    el('h3', {}, 'Andares'), ...s.tiers.map(tierRuleView),
    el('h3', {}, 'Prazo e produção por peso'),
    el('p', {className: 'message'}, 'Cada faixa vale até o peso indicado. A última deve chegar ao maior bolo.'),
    listWithAdd(s.bands, bandView, '+ Faixa', () => ({upToG: s.maxG, leadDays: 3, points: 1})));
}

const BLURB = {sponge: 'A base do bolo.', filling: 'O recheio entre as camadas.', frosting: 'A cobertura por fora.',
  color: 'A cor da cobertura.', finish: 'O acabamento da superfície.', decoration: 'Detalhes que encantam.',
  shape: 'As formas de bolo que você faz.', structure: 'Como o bolo é montado.', layers: 'Quantas camadas de massa.',
  size: 'Diâmetros do bolo, em centímetros.', accessory: 'Velas, toppers e embalagens que acompanham o bolo.', syrup: 'A calda que umedece a massa.'};
const SINGULAR = {sponge: 'massa', filling: 'recheio', frosting: 'cobertura', color: 'cor', finish: 'acabamento', decoration: 'decoração',
  shape: 'formato', structure: 'estrutura', layers: 'camada', size: 'tamanho', accessory: 'acessório', syrup: 'calda'};

// What each row says under the name: how it is charged, and what is missing.
function optionSub(o) {
  const price = o.priceCents == null ? 'sem valor' : 'R$ ' + reais(o.priceCents);
  const how = {per_kg: `+ ${price} por kg`, fixed: price, per_unit: `${price} por unidade`, on_request: 'sob consulta'}[o.charge] || '';
  return [how, o.edible && !o.allergensReviewed ? 'conferir alergênicos' : ''].filter(Boolean).join(' · ');
}
const zoneSub = z => z.feeCents == null ? 'taxa a combinar' : 'taxa R$ ' + reais(z.feeCents);

// ---- Library of types: what the shop can work with, picked from a long list ----
const plain = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const sameName = text => plain(text).trim().split(/\s+/).map(w => w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w).join(' ');
let LIB;
const library = async () => LIB ||= await (await fetch('/assets/biblioteca.json')).json();
// The drawing only knows a few looks: a type gets the nearest one.
function guessLook(group, name) {
  const n = plain(name), has = (...words) => words.some(w => n.includes(w));
  const pick = {
    sponge: () => has('red velvet') ? 'red-velvet' : has('cenoura') ? 'carrot' : has('chocolate') && !has('branco') ? 'chocolate' : has('baunilha') ? 'vanilla' : 'generic',
    filling: () => has('brigadeiro') ? 'brigadeiro' : has('ninho', 'leite em po') ? 'milk-powder' : has('morango') ? 'strawberry' : has('doce de leite') ? 'dulce-de-leche' : 'generic',
    frosting: () => has('chantilly') ? 'whipped' : has('ganache') ? 'ganache' : has('buttercream') ? 'buttercream' : 'generic',
    color: () => has('rosa', 'magenta', 'fucsia', 'salmao', 'coral') ? 'rose' : has('azul') ? 'blue' : has('verde') ? 'green'
      : has('marrom', 'chocolate', 'cacau', 'cafe', 'caramelo', 'taupe', 'bronze', 'cobre', 'terracota', 'vinho', 'bordo', 'marsala') ? 'cocoa' : 'ivory',
    finish: () => has('naked') ? 'naked' : has('drip', 'escorrido') ? 'drip' : 'smooth',
    decoration: () => has('morango') ? 'strawberries' : has('flor', 'rosa', 'orquidea', 'margarida', 'girassol', 'lavanda') ? 'flowers'
      : has('granulado', 'confete', 'drageado') ? 'sprinkles' : has('vela') ? 'candle' : 'generic',
  }[group];
  return pick ? pick() : 'generic';
}

// One group of the catalogue: a searchable list; touching a row opens its fields.
function listEditor(title, blurb, noun, list, fields, blank, sub, lib, opts = {}) {
  const priced = opts.price ?? true;
  const soon = lib && SOON.includes(lib.group);
  let open = null, query = '';
  const rows = el('ul', {className: 'rows'});
  const search = el('input', {type: 'search', placeholder: `Buscar ${noun}…`, ariaLabel: `Buscar ${noun}`,
    oninput: e => { query = e.target.value.trim().toLowerCase(); draw(); }});
  const add = el('button', {type: 'button', className: 'primary', textContent: `+ Adicionar ${noun}`, onclick: () => {
    query = ''; search.value = '';
    open = blank(); list.push(open); changed(); draw();
    const field = rows.querySelector('.editor input:not([type])');
    field?.focus(); field?.select();
    field?.closest('li').scrollIntoView({block: 'nearest'});
  }});
  const browse = lib && el('button', {type: 'button', textContent: 'Biblioteca de tipos', onclick: guard(async () => {
    await openLibrary(lib, title, list, blank, () => { open = null; draw(); });
  })});
  const status = o => o.active ? 'Oferecido' : 'Desativado';
  // What still blocks publishing in this group: customers see nothing until it is filled.
  const todo = el('p', {className: 'todo', role: 'status'});
  const missing = () => ({
    price: priced ? list.filter(o => o.active && o.charge !== 'on_request' && o.priceCents == null).length : 0,
    allergens: list.filter(o => o.active && o.edible && !o.allergensReviewed).length,
  });
  function paintTodo() {
    const m = missing();
    const parts = [m.price && `${m.price} sem preço`, m.allergens && `${m.allergens} com alergênicos por conferir`].filter(Boolean);
    todo.hidden = !parts.length;
    todo.textContent = parts.length ? `Para os clientes verem estes itens, falta: ${parts.join(' e ')}. Preencha um a um ou de uma vez, em "Preencher em lote".` : '';
  }
  const bulk = (lib || opts.bulk) && bulkFill(list, () => { draw(); }, priced);
  const unpublished = new Set((last?.changes || []).filter(ch => ch.group === (lib?.group || opts.group || 'zones')).flatMap(ch => ch.ids));
  function paintRow(o, name, hint, badge) {
    name.textContent = o.name || '(sem nome)';
    hint.textContent = sub(o);
    badge.textContent = status(o) + (o.active && unpublished.has(o.id) ? ' · não publicado' : '');
    badge.classList.toggle('off', !o.active);
    badge.classList.toggle('draft', o.active && unpublished.has(o.id));
    paintTodo();
  }
  function draw() {
    paintTodo();
    const shown = list.filter(o => !query || (o.name || '').toLowerCase().includes(query));
    rows.replaceChildren(...shown.map(o => {
      const name = el('strong'), hint = el('small'), badge = el('span', {className: 'badge'});
      const main = el('button', {type: 'button', className: 'row-main', onclick: () => { open = open === o ? null : o; draw(); }},
        el('span', {className: 'row-text'}, name, hint), badge);
      main.setAttribute('aria-expanded', String(o === open));
      paintRow(o, name, hint, badge);
      const li = el('li', {className: 'item' + (o === open ? ' open' : '')}, main);
      if (o === open) {
        const editor = el('div', {className: 'editor'}, fields(o, () => { list.splice(list.indexOf(o), 1); open = null; changed(); draw(); }));
        const live = () => paintRow(o, name, hint, badge);
        editor.addEventListener('input', live);
        editor.addEventListener('change', live);
        li.append(editor);
      }
      return li;
    }), ...(shown.length ? [] : [el('li', {className: 'none', textContent: list.length ? 'Nada encontrado.' : `Nenhum ${noun} ainda.`})]));
  }
  draw();
  return el('div', {className: 'pane-list'},
    el('div', {className: 'group-head'}, el('div', {}, el('h2', {}, title), el('p', {className: 'blurb', textContent: blurb})),
      el('div', {className: 'group-actions'}, ...(browse ? [browse] : []), add)),
    ...(soon ? [el('p', {className: 'notice', textContent: lib.group === 'shape'
      ? 'Redondo e quadrado já aparecem para o cliente montar o bolo. Os outros formatos ficam guardados no seu catálogo, com preço, até o desenho e o pedido passarem a usá-los.'
      : 'Ainda não aparece para o cliente montar o bolo: cadastre e dê preço, que fica guardado no seu catálogo até o pedido passar a usar este grupo.'})] : []),
    todo, ...(bulk ? [bulk] : []),
    el('label', {className: 'search'}, el('span', {className: 'sr', textContent: `Buscar ${noun}`}), search), rows);
}

// Fills the price and the allergens of many items at once: only items that
// have none yet, and the allergens only when the shop says it checked them.
function bulkFill(list, done, priced = true) {
  const price = el('input', {inputMode: 'decimal', placeholder: 'ex.: 12,00 ou 0,00 se for sem custo (vazio: não mexe nos preços)'});
  const ticks = (title) => {
    const boxes = Object.entries(ALLERGENS).map(([key, name]) => el('label', {}, el('input', {type: 'checkbox', value: key}), name));
    return {box: el('fieldset', {}, el('legend', {}, title), ...boxes), values: () => boxes.map(b => b.firstChild).filter(i => i.checked).map(i => i.value)};
  };
  const contains = ticks('Estes itens contêm'), may = ticks('Podem conter');
  const checked = el('input', {type: 'checkbox'});
  const apply = el('button', {type: 'button', className: 'primary', textContent: 'Aplicar aos itens que faltam', onclick: guard(async () => {
    const raw = price.value.trim();
    const cents = raw ? parseMoney(raw) : null;
    if (Number.isNaN(cents)) throw new Error('Preço: use o formato 12,00 (ou 0,00 se for sem custo).');
    let priced = 0, reviewed = 0;
    for (const o of list) {
      if (!o.active) continue;
      if (priced && cents != null && o.charge !== 'on_request' && o.priceCents == null) { o.priceCents = cents; priced++; }
      if (checked.checked && o.edible && !o.allergensReviewed) {
        // With nothing ticked below, each item keeps its own (the guide's suggestions).
        if (contains.values().length || may.values().length) { o.contains = contains.values(); o.mayContain = may.values(); }
        o.allergensReviewed = true; reviewed++;
      }
    }
    if (!priced && !reviewed) throw new Error('Nada a aplicar: preencha um preço, ou marque que conferiu os alergênicos.');
    changed();
    done();
    say(`Aplicado: ${priced} preço(s) e ${reviewed} item(ns) com alergênicos conferidos. Salve o rascunho.`);
  })});
  return el('details', {className: 'bulk'}, el('summary', {}, 'Preencher em lote'),
    el('p', {className: 'message', textContent: 'Só os itens oferecidos que ainda não têm preço, ou ainda não tiveram os alergênicos conferidos. Itens já preenchidos não mudam.'}),
    ...(priced ? [el('label', {}, 'Preço (R$)', price)] : []),
    el('p', {className: 'message', textContent: 'Sem marcar nada abaixo, cada item mantém os alergênicos que já tem (por exemplo, as sugestões do guia) e só é confirmado. Marcando, a lista vale para todos.'}),
    contains.box, may.box,
    el('label', {}, checked, 'Conferi os alergênicos destes itens'), apply);
}

async function openLibrary(lib, title, list, blank, done) {
  const data = (await library())[lib.group] || [];
  const dialog = $('library');
  // Round and square are the shop's offered formats, not options in a list.
  const SHAPES = {'shape:redondo': 'round', 'shape:quadrado': 'square'};
  // An item without a type is the same as a library one when the name matches
  // ignoring accents and plural ("Morangos" = "Morango"), or is a listed alias.
  const same = (a, b) => sameName(a) === sameName(b);
  const found = item => list.find(o => o.type === item.id || (!o.type && [item.name, ...(item.igual || [])].some(n => same(o.name, n))));
  const on = item => SHAPES[item.id] ? doc.shapes.includes(SHAPES[item.id]) : !!found(item)?.active;
  let query = '';
  const body = el('div', {className: 'lib-body'});
  const counter = el('p', {className: 'message', role: 'status'});
  function toggle(item, checked) {
    if (SHAPES[item.id]) {
      const key = SHAPES[item.id];
      if (!checked && doc.shapes.length === 1 && doc.shapes.includes(key)) { say('Mantenha pelo menos um formato.', true); draw(); return; }
      doc.shapes = doc.shapes.filter(s => s !== key).concat(checked ? [key] : []);
      changed(); count();
      return;
    }
    const have = found(item);
    if (have) { have.active = checked; have.type ||= item.id; }
    else if (checked) {
      list.push({...blank(), name: item.name, type: item.id, look: guessLook(lib.group, item.name), category: data.find(s => s.items.includes(item) && s.title !== 'Tipos')?.title, contains: [...(item.contem || [])], ...(item.contem ? {allergensReviewed: true} : {})});
    }
    changed();
    count();
  }
  function count() {
    const all = data.flatMap(s => s.items);
    counter.textContent = `${all.filter(on).length} de ${all.length} marcados. Os marcados entram no seu catálogo; depois informe o preço de cada um.${data.some(s => s.items.some(i => i.contem)) ? ' Os itens que o guia (RDC 727/2022) cobre entram com os alergênicos já marcados e conferidos.' : ''}`;
  }
  function draw() {
    body.replaceChildren(...data.map(section => {
      const items = section.items.filter(i => !query || plain(i.name).includes(query));
      if (!items.length) return el('span');
      const all = (checked) => { for (const i of items) if (on(i) !== checked) toggle(i, checked); draw(); };
      return el('fieldset', {className: 'lib-section'}, el('legend', {}, section.title),
        el('div', {className: 'lib-tools'},
          el('button', {type: 'button', textContent: 'Marcar todos', onclick: () => all(true)}),
          el('button', {type: 'button', textContent: 'Limpar', onclick: () => all(false)})),
        el('div', {className: 'lib-items'}, ...items.map(i => el('label', {}, el('input', {type: 'checkbox', checked: on(i),
          onchange: e => toggle(i, e.target.checked)}), i.name))));
    }));
  }
  dialog.replaceChildren(
    el('h2', {}, 'Biblioteca: ' + title),
    el('label', {className: 'search'}, el('span', {className: 'sr', textContent: 'Buscar na biblioteca'}),
      el('input', {type: 'search', placeholder: 'Buscar na biblioteca…', oninput: e => { query = plain(e.target.value.trim()); draw(); }})),
    counter, body,
    el('button', {type: 'button', className: 'primary', textContent: 'Concluir', onclick: () => dialog.close()}));
  dialog.onclose = () => { policy(); done(); };
  count();
  draw();
  dialog.showModal();
}

function optionView(group, charges) {
  return (option, remove) => {
    const price = el('div');
    const draw = () => {
      const parts = option.charge === 'on_request' ? [] : [money(
        option.charge === 'per_kg' ? 'Acréscimo por quilo (R$)' : 'Valor (R$)', option, 'priceCents')];
      if (option.charge === 'per_unit') parts.push(number('Unidades incluídas', option, 'included'), number('Máximo por bolo', option, 'maxQuantity'));
      price.replaceChildren(...parts);
    };
    draw();
    const ticks = (key, title) => el('fieldset', {}, el('legend', {}, title), ...Object.entries(ALLERGENS).map(([a, name]) =>
      check(name, option[key].includes(a), on => { option[key] = option[key].filter(x => x !== a).concat(on ? [a] : []); })));
    return el('div', {className: 'fields'}, check('Oferecido', option.active, on => { option.active = on; }),
      text('Nome', option, 'name'),
      select('Desenho', option, 'look', LOOKS[group].map(l => [l, LOOK_NAMES[l]])),
      select('Cobrança', option, 'charge', charges.map(c => [c, CHARGES[c]]), draw), price,
      number('Antecedência mínima (dias)', option, 'leadDays'),
      check('É comestível', option.edible, on => { option.edible = on; }),
      ticks('contains', 'Contém'), ticks('mayContain', 'Pode conter'),
      check('Conferi os alergênicos deste item', option.allergensReviewed, on => { option.allergensReviewed = on; }),
      remover(remove));
  };
}

function zoneView(zone, remove) {
  return el('div', {className: 'fields'}, check('Atendida', zone.active, on => { zone.active = on; }),
    text('Nome', zone, 'name'), money('Taxa (vazio = a combinar)', zone, 'feeCents'), remover(remove));
}

function simulator() {
  const choice = {weightG: 0, tierCount: 0, shape: doc.shapes[0] || 'round', spongeId: '', fillingId: '', frostingId: '', finishId: '', decorationId: '', zoneId: '-'};
  const names = list => [['', '—'], ...list.filter(x => x.active).map(x => [x.id, x.name])];
  const pick = (label, key, entries) => {
    const input = el('select', {onchange: e => { choice[key] = e.target.value; }},
      ...entries.map(([value, textContent]) => el('option', {value, textContent})));
    input.value = choice[key] = entries.find(e => e[0])?.[0] ?? '';
    if (key === 'decorationId' || key === 'zoneId') input.value = choice[key] = entries[0][0];
    return field(label, input);
  };
  const tiers = doc.sizing.tiers.filter(r => r.active).map(r => [String(r.count), r.count === 1 ? '1 andar' : r.count + ' andares']);
  const kg = field('Peso (kg)', el('input', {inputMode: 'decimal', value: kilos(doc.sizing.minG), oninput: e => {
    choice.weightG = Math.round(Number(e.target.value.replace(',', '.')) * 1000) || 0;
  }}));
  choice.weightG = doc.sizing.minG;
  $('simulator').replaceChildren(kg, pick('Andares', 'tierCount', tiers),
    pick('Massa (todos os andares)', 'spongeId', names(doc.options.sponge)),
    pick('Recheio (todos os andares)', 'fillingId', names(doc.options.filling)),
    pick('Cobertura', 'frostingId', names(doc.options.frosting)),
    pick('Acabamento', 'finishId', names(doc.options.finish)),
    pick('Decoração', 'decorationId', names(doc.options.decoration)),
    pick('Entrega', 'zoneId', [['-', 'Retirada'], ...doc.zones.filter(z => z.active).map(z => [z.id, z.name])]));
  $('simulate').onclick = guard(async () => {
    $('result').hidden = true;
    if (dirty) throw new Error('Salve o rascunho antes de simular.');
    const deco = doc.options.decoration.find(d => d.id === choice.decorationId);
    const r = await api('POST', '/catalog/preview', {weightG: choice.weightG, tierCount: Number(choice.tierCount), shape: choice.shape,
      tiers: Array.from({length: Number(choice.tierCount)}, () => ({spongeId: choice.spongeId, fillingIds: choice.fillingId ? [choice.fillingId] : []})),
      frostingId: choice.frostingId, finishId: choice.finishId,
      decorations: deco ? [{id: deco.id, quantity: Math.max(1, deco.maxQuantity || 1)}] : [],
      delivery: choice.zoneId !== '-', zoneId: choice.zoneId === '-' ? '' : choice.zoneId});
    $('result').textContent = [...r.lines.map(l => `${l.label}: ${l.amountCents == null ? 'a calcular' : 'R$ ' + reais(l.amountCents)}`),
      `Total: R$ ${reais(r.totalCents)}`, `${kilos(r.weightG)} kg · ${r.servings} fatias · ${r.leadDays} dias de antecedência`, '',
      r.terms.text].join('\n').replace(/(\d)\.(\d+ kg)/, '$1,$2');
    $('result').hidden = false;
  });
}

function render(data) {
  doc = data.draft.document;
  revision = data.draft.revision;
  dirty = false;
  last = data;
  paintState();
  const zeroed = startAtZero(); // prices left empty become R$ 0,00
  $('pending').open = true; // a fresh look at the page: the list is shown
  $('actions').hidden = false;
  const count = key => (doc.options[key] || []).filter(o => o.active).length;
  $('facts').replaceChildren(...[
    ['Produtos à venda', String(KINDS.filter(([k]) => sells(k)).length)],
    ...(sells('festive_cake') ? [
      ['Preço base por quilo', doc.basePerKgCents == null ? 'sem valor' : 'R$ ' + reais(doc.basePerKgCents)],
      ['Peso permitido', `${kilos(doc.sizing.minG)} – ${kilos(doc.sizing.maxG)} kg`],
      ['Massas oferecidas', String(count('sponge'))],
      ['Recheios oferecidos', String(count('filling'))]] : []),
    ...(sells('simple_cake') ? [['Sabores de bolo simples', String(doc.simpleCakes.flavors.filter(f => f.active).length)]] : []),
    ...(sells('savory_pack') ? [['Tipos de salgado', String(doc.savory.kinds.filter(f => f.active).length)]] : []),
    ...(sells('item') ? [['Outros itens', String(doc.shelf.items.filter(f => f.active).length)]] : []),
  ].map(([label, value]) => el('li', {}, el('small', {textContent: label}), el('strong', {textContent: value}))));
  policy();
  sizing();
  panes = GROUPS.map(([key, title, charges]) => ({id: key, title, list: doc.options[key], node: listEditor(title, BLURB[key], SINGULAR[key], doc.options[key],
    optionView(key, charges), () => ({id: newID(), name: '', active: true, look: LOOKS[key][0], charge: charges[0], priceCents: 0, // new items start at R$ 0,00: the shop raises what costs more
      included: 0, maxQuantity: 10, edible: !['color', 'finish', ...SOON.filter(g => g !== 'syrup')].includes(key), allergensReviewed: false, contains: [], mayContain: []}), optionSub,
    {group: key})}));
  panes.push(...productPanes());
  panes.push({id: 'entrega', title: 'Entrega', list: doc.zones, node: listEditor('Entrega por região', 'Onde você entrega e quanto cobra.', 'região', doc.zones,
    zoneView, () => ({id: newID(), name: '', active: true, feeCents: null}), zoneSub)});
  $('groups').replaceChildren(...panes.map(p => Object.assign(p.node, {id: 'pane-' + p.id, hidden: true})));
  drawTabs();
  paintProblems();
  simulator();
  $('problems').hidden = !data.problems.length;
  $('problem-title').textContent = `Falta para publicar (${data.problems.length})`;
  $('problem-list').replaceChildren(...data.problems.map(p => el('li', {textContent: p})));
  $('save').hidden = $('publish').hidden = !owner;
  $('editor').hidden = false;
  if (zeroed) changed(); // the shop saves to keep them
}

// Options from the library carry their shelf, so long lists can be browsed by it.
async function fillCategories() {
  const lib = await library();
  let filled = 0;
  for (const [group, sections] of Object.entries(lib)) {
    for (const o of doc.options?.[group] || []) {
      if (o.category || !o.type) continue;
      const section = sections.find(s => s.items.some(i => i.id === o.type));
      if (section && section.title !== 'Tipos') { o.category = section.title; filled++; }
    }
  }
  return filled;
}
async function save() {
  await fillCategories();
  render(await api('PUT', '/catalog', {revision, document: doc}));
}
$('save').onclick = guard(async () => { await save(); say('Rascunho salvo.'); notify('Rascunho salvo. Os clientes ainda veem a versão publicada: use "Salvar e publicar" para liberar.'); });
$('publish').onclick = guard(async () => {
  if (dirty || !revision || await fillCategories()) await save();
  try {
    const data = await api('POST', '/catalog/publish', {revision});
    render(data);
    say('Publicado.');
    notify(`Publicado. Os clientes já veem a versão ${data.publishedVersion}.`);
  } catch (e) {
    // Nothing was published: show what is missing, where it cannot be missed.
    render(await api('GET', '/catalog'));
    $('problems').open = true;
    $('problems').scrollIntoView({block: 'start', behavior: 'smooth'});
    const n = last.problems.length;
    const what = [last.problems.some(t => t.includes('falta o preço')) && 'preço', last.problems.some(t => t.includes('alergênicos')) && 'alergênicos'].filter(Boolean).join(' e ');
    const text = n ? `Não foi possível publicar: ${n === 1 ? 'falta 1 pendência' : `faltam ${n} pendências`}${what ? ` (${what})` : ''}. Veja a lista "Falta para publicar".` : `Não foi possível publicar: ${e.message}`;
    say(text, true);
    notify(text, true);
  }
});
addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

guard(async () => {
  owner = (await api('GET', '/me')).role === 'OWNER';
  render(await api('GET', '/catalog'));
})();
