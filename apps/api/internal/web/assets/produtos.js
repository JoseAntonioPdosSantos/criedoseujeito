'use strict';
// The shop's products, each edited in the visual editor. Shares the helpers of catalogo.js.
const typesOn = () => (doc.productTypes || []).filter(t => t.active).length;

// What still stops a product from being published: options without a price or with allergens to check.
function typeIssues(t) {
  let n = 0;
  // The columns of the price tables: each size sold by the unit, and the kilo.
  const columns = [...new Set(t.attributes.filter(a => a.active && a.interaction === 'size')
    .flatMap(a => a.options.filter(o => o.active).map(o => o.byWeight ? '*' : o.id)))];
  const filled = c => !!c && (c.off || c.onRequest || (c.cents !== null && c.cents !== undefined));
  for (const a of t.attributes) {
    if (!a.active) continue;
    for (const o of a.options) {
      if (!o.active) continue;
      if (o.charge === 'by_size') { if (!columns.length || columns.some(c => !filled(o.prices?.[c]))) n++; }
      else if (a.interaction !== 'split' && o.charge !== 'on_request' && o.priceCents == null) n++;
      if (o.edible && !o.allergensReviewed) n++;
    }
  }
  if (t.baseCents == null && t.basePerKgCents == null && !t.attributes.some(a => a.options.some(o => o.active && (o.priceCents > 0 || Object.values(o.prices || {}).some(c => c.cents > 0))))) n++;
  return n;
}

function productPanes() {
  return [{id: 'produtos', node: productsPane()}];
}

// Switching a product on or off is kept in the draft at once, so it can be configured right away.
// One save at a time: the switches stay locked while it runs, and go back if it fails.
async function keepSwitch(cards, draw, apply, undo) {
  apply();
  if (!owner) { changed(); draw(); return; }
  for (const box of cards.querySelectorAll('.kind-switch input')) box.disabled = true;
  try {
    await save(); // redraws the page from what the server kept
    say('Salvo no rascunho. Os clientes veem depois de "Salvar e publicar".');
  } catch (e) {
    undo(); draw(); say(e.message, true);
  }
}

// Leaving for another page with something unsaved saves it first, instead of the browser's warning.
function saveThenGo(event) {
  if (!dirty || !owner || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  const to = event.currentTarget.href;
  guard(async () => { await save(); location.assign(to); })();
}

// The page the catalogue opens on: one card per product, with what it holds, what is missing and the way in.
function productsPane() {
  const cards = el('div', {className: 'kinds'});
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const live = list => list.filter(o => o.active).length;
  const draw = () => {
    cards.replaceChildren(
      ...(!typesOn() ? [el('p', {className: 'message', textContent: 'Nenhum produto ligado: o cliente não tem o que pedir.'})] : []),
      ...(doc.productTypes || []).map(t => {
        const issues = t.active ? typeIssues(t) : 0;
        const steps = t.attributes.filter(a => a.active).length;
        return el('div', {className: 'kind' + (t.active ? ' on' : ''), id: 'kind-' + t.id},
          el('label', {className: 'kind-switch'}, el('input', {type: 'checkbox', checked: t.active, onchange: e => {
            if (!e.target.checked && typesOn() === 1) { e.target.checked = true; say('Mantenha pelo menos um produto ligado.', true); return; }
            const on = e.target.checked;
            keepSwitch(cards, draw, () => { t.active = on; }, () => { t.active = !on; });
          }}), drawingPicture(t), el('span', {}, el('strong', {textContent: t.name}), el('small', {textContent: t.summary || ''}))),
          el('p', {className: 'kind-state' + (issues ? ' warn' : ''), textContent: t.active
            ? [plural(steps, 'etapa', 'etapas'), issues ? `${issues} a resolver antes de publicar` : ''].filter(Boolean).join(' · ') : 'Desligado: não aparece para o cliente.'}),
          el('a', {className: 'button', href: `/painel/modelos/editar?id=${encodeURIComponent(t.id)}`, ariaLabel: `Configurar ${t.name}`, textContent: 'Configurar', onclick: saveThenGo}));
      }),
      el('div', {className: 'kind on', id: 'kind-modelos'},
        el('div', {className: 'kind-switch'}, el('span', {}, el('strong', {textContent: 'Mais produtos'}),
          el('small', {textContent: 'Escolha modelos prontos (bolo caseiro, bolo no pote, salgados…) ou crie um produto do zero.'}))),
        el('a', {className: 'button', href: '/painel/modelos', textContent: 'Modelos de produto', onclick: saveThenGo})),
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
