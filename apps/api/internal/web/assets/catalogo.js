'use strict';
const $ = id => document.getElementById(id);
const GROUPS = [['sponge', 'Massas', ['per_kg']], ['filling', 'Recheios', ['per_kg']],
  ['frosting', 'Coberturas', ['per_kg', 'fixed']], ['color', 'Cores', ['fixed']],
  ['finish', 'Acabamentos', ['fixed', 'on_request']], ['decoration', 'Decorações', ['fixed', 'per_unit', 'on_request']]];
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
const ALLERGENS = {gluten: 'Glúten', leite: 'Leite', lactose: 'Lactose', ovos: 'Ovos', soja: 'Soja', amendoim: 'Amendoim',
  castanhas: 'Castanhas e nozes', peixes: 'Peixes', crustaceos: 'Crustáceos', latex: 'Látex'};
let doc, revision, dirty = false, owner = false;

function say(text, error) {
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
const changed = () => { dirty = true; say('Há mudanças não salvas.'); };

function text(label, obj, key, max = 60) {
  return field(label, el('input', {value: obj[key] ?? '', maxLength: max, oninput: e => { obj[key] = e.target.value; changed(); }}));
}
function number(label, obj, key, scale = 1) {
  return field(label, el('input', {type: 'number', min: 0, value: (obj[key] ?? 0) / scale,
    oninput: e => { obj[key] = Math.round(Number(e.target.value) * scale); changed(); }}));
}
// Money is typed in reais and kept in cents; empty means "no value yet".
const reais = cents => cents == null ? '' : (cents / 100).toFixed(2).replace('.', ',');
function money(label, obj, key) {
  return field(label, el('input', {inputMode: 'decimal', value: reais(obj[key]), placeholder: 'sem valor',
    oninput: e => {
      const raw = e.target.value.trim();
      const ok = /^(\d{1,3}(\.\d{3})+|\d+)(,\d{1,2})?$/.test(raw);
      e.target.setCustomValidity(raw && !ok ? 'Use o formato 85,00' : '');
      e.target.reportValidity();
      if (raw && !ok) return;
      obj[key] = raw ? Math.round(Number(raw.replace(/\./g, '').replace(',', '.')) * 100) : null;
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
  return el('details', {}, el('summary', {}, title + (active ? '' : ' (desativado)')), ...fields);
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
const remover = remove => el('button', {type: 'button', textContent: 'Remover', onclick: remove});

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

function sizeView(size, remove) {
  const weights = field('Quilos de cada andar, de baixo para cima (ex.: 2,3 + 1,2)', el('input', {
    value: size.tierWeightsG.map(g => String(g / 1000).replace('.', ',')).join(' + '),
    oninput: e => {
      size.tierWeightsG = e.target.value.split('+').map(w => Math.round(Number(w.trim().replace(',', '.')) * 1000) || 0);
      changed();
    }}));
  return item(size.name, size.active, check('Oferecido', size.active, on => { size.active = on; }),
    text('Nome', size, 'name'), weights, number('Fatias', size, 'servings'),
    money('Montagem (R$)', size, 'assemblyCents'), money('Preço fechado deste tamanho (vazio = usa o quilo)', size, 'priceCents'),
    number('Antecedência (dias)', size, 'leadDays'), number('Pontos de produção', size, 'points'), remover(remove));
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
    return item(option.name, option.active, check('Oferecido', option.active, on => { option.active = on; }),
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
  return item(zone.name, zone.active, check('Atendida', zone.active, on => { zone.active = on; }),
    text('Nome', zone, 'name'), money('Taxa (vazio = a combinar)', zone, 'feeCents'), remover(remove));
}

function simulator() {
  const choice = {sizeId: '', shape: doc.shapes[0] || 'round', spongeId: '', fillingId: '', frostingId: '', finishId: '', decorationId: '', zoneId: '-'};
  const names = list => [['', '—'], ...list.filter(x => x.active).map(x => [x.id, x.name])];
  const pick = (label, key, entries) => {
    const input = el('select', {onchange: e => { choice[key] = e.target.value; }},
      ...entries.map(([value, textContent]) => el('option', {value, textContent})));
    input.value = choice[key] = entries.find(e => e[0])?.[0] ?? '';
    if (key === 'decorationId' || key === 'zoneId') input.value = choice[key] = entries[0][0];
    return field(label, input);
  };
  $('simulator').replaceChildren(pick('Tamanho', 'sizeId', names(doc.sizes)),
    pick('Massa (todos os andares)', 'spongeId', names(doc.options.sponge)),
    pick('Recheio (todos os andares)', 'fillingId', names(doc.options.filling)),
    pick('Cobertura', 'frostingId', names(doc.options.frosting)),
    pick('Acabamento', 'finishId', names(doc.options.finish)),
    pick('Decoração', 'decorationId', names(doc.options.decoration)),
    pick('Entrega', 'zoneId', [['-', 'Retirada'], ...doc.zones.filter(z => z.active).map(z => [z.id, z.name])]));
  $('simulate').onclick = guard(async () => {
    $('result').hidden = true;
    if (dirty) throw new Error('Salve o rascunho antes de simular.');
    const size = doc.sizes.find(s => s.id === choice.sizeId);
    const deco = doc.options.decoration.find(d => d.id === choice.decorationId);
    const r = await api('POST', '/catalog/preview', {sizeId: choice.sizeId, shape: choice.shape,
      tiers: (size?.tierWeightsG || []).map(() => ({spongeId: choice.spongeId, fillingIds: choice.fillingId ? [choice.fillingId] : []})),
      frostingId: choice.frostingId, finishId: choice.finishId,
      decorations: deco ? [{id: deco.id, quantity: Math.max(1, deco.maxQuantity || 1)}] : [],
      delivery: choice.zoneId !== '-', zoneId: choice.zoneId === '-' ? '' : choice.zoneId});
    $('result').textContent = [...r.lines.map(l => `${l.label}: ${l.amountCents == null ? 'a calcular' : 'R$ ' + reais(l.amountCents)}`),
      `Total: R$ ${reais(r.totalCents)}`, `${r.weightG / 1000} kg · ${r.servings} fatias · ${r.leadDays} dias de antecedência`, '',
      r.terms.text].join('\n').replace(/(\d)\.(\d+ kg)/, '$1,$2');
    $('result').hidden = false;
  });
}

function render(data) {
  doc = data.draft.document;
  revision = data.draft.revision;
  dirty = false;
  const published = data.publishedVersion ? `Os clientes veem a versão ${data.publishedVersion}.` : 'Nada publicado ainda: os clientes não veem preços.';
  $('state').textContent = published + (revision ? ` Há um rascunho (versão ${data.draft.version}) para publicar.` : '');
  policy();
  $('sizes').replaceChildren(listWithAdd(doc.sizes, sizeView, '+ Tamanho', () =>
    ({id: newID(), name: 'Novo tamanho', active: true, tierWeightsG: [1000], servings: 10, assemblyCents: 0, leadDays: 3, points: 1})));
  $('groups').replaceChildren(...GROUPS.map(([key, title, charges]) => el('section', {}, el('h2', {}, title),
    listWithAdd(doc.options[key], optionView(key, charges), '+ Opção', () =>
      ({id: newID(), name: 'Nova opção', active: true, look: LOOKS[key][0], charge: charges[0], priceCents: null,
        included: 0, maxQuantity: 10, edible: !['color', 'finish'].includes(key), allergensReviewed: false, contains: [], mayContain: []})))));
  $('zones').replaceChildren(listWithAdd(doc.zones, zoneView, '+ Região', () => ({id: newID(), name: 'Nova região', active: true, feeCents: null})));
  simulator();
  $('problems').hidden = !data.problems.length;
  $('problem-list').replaceChildren(...data.problems.map(p => el('li', {textContent: p})));
  $('save').hidden = $('publish').hidden = !owner;
  $('editor').hidden = false;
}

async function save() {
  render(await api('PUT', '/catalog', {revision, document: doc}));
}
$('save').onclick = guard(async () => { await save(); say('Rascunho salvo.'); });
$('publish').onclick = guard(async () => {
  if (dirty || !revision) await save();
  render(await api('POST', '/catalog/publish', {revision}));
  say('Publicado.');
});
addEventListener('beforeunload', e => { if (dirty) e.preventDefault(); });

guard(async () => {
  owner = (await api('GET', '/me')).role === 'OWNER';
  render(await api('GET', '/catalog'));
})();
