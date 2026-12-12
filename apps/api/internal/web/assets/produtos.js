'use strict';
// The shop's products: the festive cake, which has its own pages, and every product built with the
// configuration engine, each edited in the visual editor. Shares the helpers of catalogo.js.
const KINDS = [
  ['festive_cake', 'Bolo confeitado', 'O cliente monta o bolo para festa: tamanho, sabores, cobertura e decoração.'],
];
const sells = kind => (doc.products?.enabled ?? ['festive_cake']).includes(kind);
const typesOn = () => (doc.productTypes || []).filter(t => t.active).length;

// What still stops a product from being published: options without a price or with allergens to check.
function typeIssues(t) {
  let n = 0;
  for (const a of t.attributes) {
    if (!a.active) continue;
    for (const o of a.options) {
      if (!o.active) continue;
      if (a.interaction !== 'split' && o.charge !== 'on_request' && o.priceCents == null) n++;
      if (o.edible && !o.allergensReviewed) n++;
    }
  }
  if (t.baseCents == null && t.basePerKgCents == null && !t.attributes.some(a => a.options.some(o => o.active && o.priceCents > 0))) n++;
  return n;
}

// Products converted from the old fixed kinds already carry their prices, so nothing is filled here.
function startAtZero() { return 0; }

function productPanes() {
  return [{id: 'produtos', title: 'Seus produtos', node: productsPane()}];
}

// The page the catalogue opens on: one card per product, with what it holds, what is missing and the way in.
function productsPane() {
  const cards = el('div', {className: 'kinds'});
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const live = list => list.filter(o => o.active).length;
  const draw = () => {
    const festive = sells('festive_cake');
    cards.replaceChildren(
      ...(!festive && !typesOn() ? [el('p', {className: 'message', textContent: 'Nenhum produto ligado: o cliente não tem o que pedir.'})] : []),
      el('div', {className: 'kind' + (festive ? ' on' : ''), id: 'kind-festive_cake'},
        el('label', {className: 'kind-switch'}, el('input', {type: 'checkbox', checked: festive, onchange: e => {
          if (!e.target.checked && !typesOn()) { e.target.checked = true; say('Mantenha pelo menos um produto ligado.', true); return; }
          doc.products = {enabled: e.target.checked ? ['festive_cake'] : []};
          changed(); draw();
        }}), el('span', {}, el('strong', {textContent: KINDS[0][1]}), el('small', {textContent: KINDS[0][2]}))),
        el('p', {className: 'kind-state' + (GROUPS.some(([k]) => groupIssues(k)) ? ' warn' : ''), textContent: festive
          ? [plural(live(doc.options.sponge), 'massa', 'massas'), plural(live(doc.options.filling), 'recheio', 'recheios'), plural(live(doc.options.frosting), 'cobertura', 'coberturas')].join(' · ')
          : 'Desligado: não aparece para o cliente.'}),
        festive ? el('button', {type: 'button', className: 'primary', ariaLabel: `Configurar ${KINDS[0][1]}`, textContent: 'Configurar', onclick: () => { location.hash = 'precos'; }}) : ''),
      ...(doc.productTypes || []).map(t => {
        const issues = t.active ? typeIssues(t) : 0;
        const steps = t.attributes.filter(a => a.active).length;
        return el('div', {className: 'kind' + (t.active ? ' on' : ''), id: 'kind-' + t.id},
          el('label', {className: 'kind-switch'}, el('input', {type: 'checkbox', checked: t.active, onchange: e => {
            if (!e.target.checked && typesOn() === 1 && !sells('festive_cake')) { e.target.checked = true; say('Mantenha pelo menos um produto ligado.', true); return; }
            t.active = e.target.checked; changed(); draw();
          }}), el('span', {}, el('strong', {textContent: t.name}), el('small', {textContent: t.summary || ''}))),
          el('p', {className: 'kind-state' + (issues ? ' warn' : ''), textContent: t.active
            ? [plural(steps, 'etapa', 'etapas'), issues ? `${issues} a resolver antes de publicar` : ''].filter(Boolean).join(' · ') : 'Desligado: não aparece para o cliente.'}),
          el('a', {className: 'button', href: `/painel/modelos/editar?id=${encodeURIComponent(t.id)}`, ariaLabel: `Configurar ${t.name}`, textContent: 'Configurar'}));
      }),
      el('div', {className: 'kind on', id: 'kind-modelos'},
        el('div', {className: 'kind-switch'}, el('span', {}, el('strong', {textContent: 'Mais produtos'}),
          el('small', {textContent: 'Escolha modelos prontos (bolo caseiro, bolo no pote, salgados…) ou crie um produto do zero.'}))),
        el('a', {className: 'button', href: '/painel/modelos', textContent: 'Modelos de produto'})),
      el('div', {className: 'kind on', id: 'kind-general'},
        el('div', {className: 'kind-switch'}, el('span', {}, el('strong', {textContent: 'Entrega e regras gerais'}),
          el('small', {textContent: 'Onde você entrega e quanto cobra. Vale para todos os produtos.'}))),
        el('p', {className: 'kind-state', textContent: plural(live(doc.zones), 'região de entrega', 'regiões de entrega')}),
        el('button', {type: 'button', ariaLabel: 'Configurar entrega', textContent: 'Configurar', onclick: () => { location.hash = 'entrega'; }})));
  };
  draw();
  const node = el('div', {className: 'pane-list'}, el('div', {className: 'group-head'}, el('div', {},
    el('h2', {}, 'Seus produtos'),
    el('p', {className: 'blurb', textContent: 'Escolha com o que sua loja trabalha. Cada produto ligado tem suas próprias configurações e aparece no cardápio do cliente depois de publicar.'}))), cards);
  node.refresh = draw;
  return node;
}
