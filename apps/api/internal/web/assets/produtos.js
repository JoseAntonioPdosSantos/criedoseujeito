'use strict';
// The shop's products besides the festive cake: which ones it sells, and one
// editor for the items of each. Shares the helpers of catalogo.js.
const KINDS = [
  ['festive_cake', 'Bolo confeitado', 'O cliente monta o bolo para festa: tamanho, sabores, cobertura e decoração.'],
  ['simple_cake', 'Bolo simples', 'Bolos de café da manhã ou da tarde: o cliente escolhe sabor, tamanho e, se quiser, cobertura.'],
  ['savory_pack', 'Cento de salgados', 'O cliente escolhe quantos pacotes e como dividir entre os tipos de salgado.'],
  ['item', 'Outros produtos', 'Pães, doces e outros itens vendidos por unidade.'],
];
// The groups a savoury is filed under; the customer filters by them.
const SAVORY_CATEGORIES = ['Fritos', 'Assados', 'Folhados', 'Especiais'];
const sells = kind => (doc.products?.enabled || ['festive_cake']).includes(kind);

function categoryField(e) {
  const select = el('select', {onchange: ev => { e.category = ev.target.value; changed(); }},
    el('option', {value: '', textContent: 'Sem categoria (aparece em "Outros")'}),
    ...SAVORY_CATEGORIES.map(c => el('option', {value: c, textContent: c})));
  select.value = SAVORY_CATEGORIES.includes(e.category) ? e.category : '';
  return field('Categoria', select);
}

// One number for the least of each savoury and the size of the + button: it is both the
// first click and every click after it (5 in 5, 25 in 25...).
function lotField(p) {
  const hint = el('small', {className: 'hint'});
  const fits = n => p.packSize % n === 0;
  const paint = () => {
    const n = Math.max(p.minPerKind || 0, p.stepPerKind || 1);
    const divisors = Array.from({length: p.packSize}, (_, i) => i + 1).filter(d => p.packSize % d === 0);
    hint.textContent = fits(n)
      ? `O cliente soma ${n} em ${n} e cada salgado escolhido tem no mínimo ${n}.`
      : `Com pacote de ${p.packSize}, o cliente não consegue fechar o pacote de ${n} em ${n}. Use ${divisors.slice(0, 8).join(', ')}${divisors.length > 8 ? '…' : ''}.`;
    hint.classList.toggle('warn', !fits(n));
  };
  const input = el('input', {type: 'number', min: 1, inputMode: 'numeric', value: Math.max(p.minPerKind || 0, p.stepPerKind || 1),
    oninput: e => { const n = Math.max(1, Math.round(Number(e.target.value)) || 1); p.minPerKind = p.stepPerKind = n; changed(); paint(); }});
  paint();
  return el('div', {}, field('Quantidade mínima de cada salgado (e de quanto em quanto o botão + soma)', input), hint);
}

// The least a customer may order in all. Empty sells whole packs only; with a number
// (50, say) the customer picks 50, 75, 100... and pays the pack price in proportion.
function minTotalField(p) {
  const hint = el('small', {className: 'hint'});
  const paint = () => {
    const lot = Math.max(p.minPerKind || 0, p.stepPerKind || 1), top = (p.maxPacks || 1) * p.packSize, n = p.minTotal || 0;
    const bad = n > 0 && (n % lot !== 0 || n > top || n < lot);
    hint.textContent = n === 0
      ? `Vazio: o cliente só pede pacotes fechados de ${p.packSize}.`
      : bad ? `A quantidade mínima deve ser múltipla de ${lot} e ir até ${top}.`
        : `O cliente pede de ${lot} em ${lot}, a partir de ${n} (${n}, ${n + lot}, ${n + 2 * lot}…) e paga o preço do pacote em proporção.`;
    hint.classList.toggle('warn', bad);
  };
  const input = el('input', {type: 'number', min: 0, inputMode: 'numeric', placeholder: 'Só pacotes fechados', value: p.minTotal || '',
    oninput: e => { p.minTotal = Math.max(0, Math.round(Number(e.target.value)) || 0); changed(); paint(); }});
  paint();
  return el('div', {}, field('Quantidade mínima do pedido (salgados)', input), hint);
}

// Fields every entry shares; `extra` adds what the list needs.
function entryView(opts = {}) {
  return (e, remove) => {
    e.contains ||= []; e.mayContain ||= [];
    const ticks = (key, title) => el('fieldset', {}, el('legend', {}, title), ...Object.entries(ALLERGENS).map(([a, name]) =>
      check(name, e[key].includes(a), on => { e[key] = e[key].filter(x => x !== a).concat(on ? [a] : []); })));
    return el('div', {className: 'fields'},
      check('Oferecido', e.active, on => { e.active = on; }),
      text('Nome', e, 'name'),
      ...(opts.categories ? [categoryField(e)] : []),
      ...(opts.note ? [text(opts.note, e, 'note')] : []),
      ...(opts.price ? [money(opts.price, e, 'priceCents')] : []),
      ...(opts.slices ? [number('Quantas fatias rende (0 = não informar)', e, 'slices')] : []),
      ...(opts.qty ? [number('Quantidade mínima por pedido', e, 'min'), number('Quantidade máxima', e, 'max'),
        number('Vendido de quanto em quanto', e, 'step'), number('Antecedência mínima (dias)', e, 'leadDays')] : []),
      ...(opts.allergens ? [check('É comestível', e.edible, on => { e.edible = on; }),
        ticks('contains', 'Contém'), ticks('mayContain', 'Pode conter'),
        check('Conferi os alergênicos deste item', e.allergensReviewed, on => { e.allergensReviewed = on; })] : []),
      remover(remove));
  };
}
// New items start at R$ 0,00, like the cake's options: the shop raises what costs more.
const blankEntry = (extra = {}) => () => ({id: newID(), name: '', active: true, priceCents: 0, edible: false,
  allergensReviewed: false, contains: [], mayContain: [], ...extra});
const entrySub = (price, what) => e => [e.category, price && (e.priceCents == null ? 'sem valor' : 'R$ ' + reais(e.priceCents)), e.note,
  e.slices ? `${e.slices} fatias` : '', e.edible && !e.allergensReviewed ? 'conferir alergênicos' : ''].filter(Boolean).join(' · ') || what;

function settings(title, blurb, ...fields) {
  return el('div', {className: 'pane-list'}, el('div', {className: 'group-head'},
    el('div', {}, el('h2', {}, title), el('p', {className: 'blurb', textContent: blurb}))),
    el('div', {className: 'card grid'}, ...fields));
}

// A price nobody filled in becomes R$ 0,00, so it never blocks publishing. Says how many it filled, so the shop sees there is something to save.
function startAtZero() {
  let filled = 0;
  const zero = o => { if (o.priceCents == null) { o.priceCents = 0; filled++; } };
  // Every product, sold or not: the field is built once, so a product turned on later is already filled.
  [...doc.simpleCakes.sizes, ...doc.simpleCakes.toppings, ...doc.shelf.items].forEach(zero);
  zero(doc.savory);
  return filled;
}

function productPanes() {
  const s = doc.simpleCakes, p = doc.savory, h = doc.shelf;
  const pending = (list, price) => list.filter(o => o.active && ((price && o.priceCents == null) || (o.edible && !o.allergensReviewed))).length;
  const entries = (title, blurb, noun, list, fields, blank, sub, price) => listEditor(title, blurb, noun, list, fields, blank, sub, null,
    {price, bulk: true});
  const panes = [
    {id: 'produtos', title: 'Seus produtos', node: productsPane()},
    {id: 'simple-flavors', kind: 'simple_cake', title: 'Sabores', list: s.flavors, issues: () => pending(s.flavors, false),
      node: entries('Bolo simples: sabores', 'Fubá, cenoura, chocolate… os sabores que você faz.', 'sabor', s.flavors,
        entryView({allergens: true}), blankEntry({edible: true}), entrySub(false, 'sem valor próprio'), false)},
    {id: 'simple-sizes', kind: 'simple_cake', title: 'Tamanhos e preço', list: s.sizes, issues: () => pending(s.sizes, true),
      node: entries('Bolo simples: tamanhos', 'O preço é o do bolo inteiro de cada tamanho. Informe as fatias só se souber.', 'tamanho', s.sizes,
        entryView({price: 'Preço do bolo (R$)', slices: true}), blankEntry({}), entrySub(true, ''), true)},
    {id: 'simple-toppings', kind: 'simple_cake', title: 'Coberturas', list: s.toppings, issues: () => pending(s.toppings, true),
      node: entries('Bolo simples: coberturas', 'Opcionais. Sem cobertura é sempre uma escolha do cliente; o preço aqui é o acréscimo por bolo.', 'cobertura', s.toppings,
        entryView({price: 'Acréscimo por bolo (R$)', allergens: true}), blankEntry({edible: true, priceCents: 0}), entrySub(true, ''), true)},
    {id: 'simple-rules', kind: 'simple_cake', title: 'Regras do bolo simples', node: settings('Bolo simples: regras', 'Quantidade e prazo.',
      number('Máximo de bolos por pedido', s, 'maxQuantity'), number('Antecedência mínima (dias)', s, 'leadDays'),
      number('Pontos de produção de cada bolo (agenda)', s, 'points'))},
    {id: 'savory-kinds', kind: 'savory_pack', title: 'Tipos de salgado', list: p.kinds, issues: () => pending(p.kinds, false) + (sells('savory_pack') && p.priceCents == null ? 1 : 0),
      node: entries('Cento de salgados: tipos', 'Coxinha, risole, empada… Escolha a categoria de cada um (frito, assado…) para o cliente filtrar. A quantidade mínima de cada salgado fica em "Pacote e preço". Salgados novos começam sem alergênicos marcados: confira um a um.', 'salgado', p.kinds,
        entryView({categories: true, note: 'Observação (opcional)', allergens: true}), blankEntry({edible: true}), entrySub(false, ''), false)},
    {id: 'savory-rules', kind: 'savory_pack', title: 'Pacote e preço', node: settings('Cento de salgados: pacote e preço',
      'Um preço por pacote, qualquer mistura de tipos custa o mesmo. Quantidade mínima, prazo e pedido mínimo são regras da sua loja: informe os seus.',
      money('Preço de um pacote (R$)', p, 'priceCents'), number('Salgados por pacote', p, 'packSize'),
      number('Máximo de pacotes por pedido', p, 'maxPacks'), minTotalField(p), lotField(p), number('Tipos diferentes por pacote (proporcional ao total)', p, 'maxKinds'),
      number('Antecedência mínima (dias)', p, 'leadDays'), number('Pontos de produção de cada pacote (agenda)', p, 'points'))},
    {id: 'shelf-items', kind: 'item', title: 'Itens', list: h.items, issues: () => pending(h.items, true),
      node: entries('Outros produtos: itens', 'Pães, doces, tortas… vendidos por unidade. O preço é o de uma unidade.', 'item', h.items,
        entryView({price: 'Preço por unidade (R$)', qty: true, allergens: true}), blankEntry({min: 1, step: 1, max: 50, leadDays: 1, edible: true}), entrySub(true, ''), true)},
    {id: 'shelf-rules', kind: 'item', title: 'Regras dos outros produtos', node: settings('Outros produtos: regras', 'Agenda.',
      number('Pontos de produção do pedido desses itens (agenda)', h, 'points'))},
  ];
  return panes;
}

// The page the catalogue opens on: one card per product, with what it holds, what
// is missing and the way in.
function productsPane() {
  const cards = el('div', {className: 'kinds'});
  const first = {festive_cake: 'precos', simple_cake: 'simple-flavors', savory_pack: 'savory-kinds', item: 'shelf-items', general: 'entrega'};
  const todo = (list, price) => list.filter(o => o.active && ((price && o.priceCents == null) || (o.edible && !o.allergensReviewed))).length;
  const live = list => list.filter(o => o.active).length;
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  // What each product holds and how many things still stop it from being published.
  const state = {
    festive_cake: () => ({
      facts: [plural(live(doc.options.sponge), 'massa', 'massas'), plural(live(doc.options.filling), 'recheio', 'recheios'), plural(live(doc.options.frosting), 'cobertura', 'coberturas')],
      issues: GROUPS.reduce((n, [key]) => n + groupIssues(key), 0)}),
    simple_cake: () => ({
      facts: [plural(live(doc.simpleCakes.flavors), 'sabor', 'sabores'), plural(live(doc.simpleCakes.sizes), 'tamanho', 'tamanhos')],
      issues: todo(doc.simpleCakes.flavors, false) + todo(doc.simpleCakes.sizes, true) + todo(doc.simpleCakes.toppings, true)}),
    savory_pack: () => ({
      facts: [plural(live(doc.savory.kinds), 'tipo de salgado', 'tipos de salgado'), `mínimo de ${Math.max(doc.savory.minPerKind || 0, doc.savory.stepPerKind || 1)} por salgado`, ...(doc.savory.minTotal ? [`pedido a partir de ${doc.savory.minTotal}`] : []), doc.savory.priceCents == null ? 'sem preço do pacote' : 'R$ ' + reais(doc.savory.priceCents) + ' o pacote'],
      issues: todo(doc.savory.kinds, false) + (doc.savory.priceCents == null ? 1 : 0)}),
    item: () => ({facts: [plural(live(doc.shelf.items), 'item', 'itens')], issues: todo(doc.shelf.items, true)}),
  };
  const draw = () => {
    const only = (doc.products?.enabled || ['festive_cake']).length === 1 && sells('festive_cake');
    cards.replaceChildren(
      ...(only ? [el('p', {className: 'message', textContent: 'Sua loja vende só bolo confeitado. Ligue outros produtos para eles aparecerem no cardápio do cliente.'})] : []),
      ...KINDS.map(([key, name, about]) => {
        const on = sells(key);
        const st = on ? state[key]() : null;
        return el('div', {className: 'kind' + (on ? ' on' : ''), id: 'kind-' + key},
          el('label', {className: 'kind-switch'}, el('input', {type: 'checkbox', checked: on, onchange: e => {
            const now = new Set(doc.products?.enabled || ['festive_cake']);
            e.target.checked ? now.add(key) : now.delete(key);
            if (!now.size) { e.target.checked = true; say('Mantenha pelo menos um produto.', true); return; }
            doc.products = {enabled: KINDS.map(k => k[0]).filter(k => now.has(k))};
            changed(); draw();
          }}), el('span', {}, el('strong', {textContent: name}), el('small', {textContent: about}))),
          el('p', {className: 'kind-state' + (st?.issues ? ' warn' : ''), textContent: on ? [...st.facts, st.issues ? `${st.issues} a resolver antes de publicar` : ''].filter(Boolean).join(' · ') : 'Desligado: não aparece para o cliente.'}),
          on ? el('button', {type: 'button', className: 'primary', ariaLabel: `Configurar ${name}`, textContent: 'Configurar', onclick: () => { location.hash = first[key]; }}) : '');
      }),
      el('div', {className: 'kind on', id: 'kind-general'},
        el('div', {className: 'kind-switch'}, el('span', {}, el('strong', {textContent: 'Entrega e regras gerais'}),
          el('small', {textContent: 'Onde você entrega e quanto cobra. Vale para todos os produtos.'}))),
        el('p', {className: 'kind-state', textContent: plural(live(doc.zones), 'região de entrega', 'regiões de entrega')}),
        el('button', {type: 'button', ariaLabel: 'Configurar entrega', textContent: 'Configurar', onclick: () => { location.hash = first.general; }})));
  };
  draw();
  const node = el('div', {className: 'pane-list'}, el('div', {className: 'group-head'}, el('div', {},
    el('h2', {}, 'Seus produtos'),
    el('p', {className: 'blurb', textContent: 'Escolha com o que sua loja trabalha. Cada produto ligado tem suas próprias configurações e aparece no cardápio do cliente depois de publicar.'}))), cards);
  node.refresh = draw;
  return node;
}
