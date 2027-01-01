'use strict';
// The guide's cards beside the real tasks (decision 0059). nav.js only loads this while the guide is on. It reads
// what the server picked for each place; it changes nothing of the catalog and blocks nothing.
(async () => {
  const load = src => new Promise((done, failed) => document.head.append(Object.assign(document.createElement('script'), {src, onload: done, onerror: failed})));
  if (!window.Guia) await load('/assets/guia-comum.js');
  document.head.append(Object.assign(document.createElement('link'), {rel: 'stylesheet', href: '/assets/guia.css'}));
  const {el, api, card} = window.Guia;
  const path = location.pathname.replace(/\/+$/, '');
  const product = new URLSearchParams(location.search).get('id');

  function go(action, event) {
    if (action !== 'REVIEW_ALLERGENS') return;
    if (path === '/painel/modelos/editar' && product) {
      event.currentTarget.href = `/painel/modelos/editar?id=${encodeURIComponent(product)}&central=1`;
      return;
    }
    const button = document.querySelector('button[aria-label^="Conferir alergênicos"]');
    if (path === '/painel/catalogo' && button) {
      event.preventDefault();
      const menu = button.closest('details'); // it lives inside "Mais ações"
      if (menu) menu.open = true;
      button.scrollIntoView({block: 'center'});
      button.focus();
    }
  }
  // Where each page shows the cards of each moment of the work.
  const PLACES = {
    '/painel/catalogo': [['PUBLICATION', () => document.getElementById('editor')]],
    '/painel/modelos/editar': [['PRODUCT', () => document.getElementById('editor')?.parentElement], ['INGREDIENT', () => document.getElementById('editor')?.parentElement]],
    '/painel/custos': [['INGREDIENT', () => document.getElementById('panel-insumos')], ['SHEET', () => document.getElementById('panel-fichas')]],
  }[path] || [];
  const shown = new Set();
  for (const [place, host] of PLACES) {
    const box = host();
    if (!box) continue;
    const {cards} = await api('GET', `/context?place=${place}`).catch(() => ({cards: []}));
    const fresh = cards.filter(c => path === '/painel/custos' || !shown.has(c.item));
    fresh.forEach(c => shown.add(c.item));
    if (!fresh.length) continue;
    const region = el('aside', {className: 'guia guia-context'}, el('ul', {className: 'cards'}, ...fresh.map(c => card(c, {go}))));
    region.setAttribute('aria-label', 'Guia da Loja');
    if (path === '/painel/modelos/editar') box.insertBefore(region, document.getElementById('editor'));
    else box.prepend(region);
  }
})();
