'use strict';
// The side menu of the whole panel, the same on every page and on every screen: a fixed sidebar on
// wide screens, a drawer on phones. Items, groups, icons and destinations are in ONE list (MENU);
// the pages only carry <nav class="side"> with the shop's brand. What each person may do is decided by the server.
// Icons: Lucide (ISC license), inline, 24x24, stroke 2: no dependency and nothing loaded from a CDN.
(() => {
  const ICON = {
    'layout-dashboard': '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
    'shopping-bag': '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    'package-check': '<path d="m16 16 2 2 4-4"/><path d="M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14"/><path d="M16.5 9.4 7.5 4.21"/><polyline points="3.29 7 12 12 20.71 7"/><line x1="12" x2="12" y1="22" y2="12"/>',
    'calendar-days': '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/>',
    'store': '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/>',
    'layers': '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
    'eye': '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
    'palette': '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
    'building-2': '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
    'message-circle': '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    'star': '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    'log-out': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
    'menu': '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
    'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    'chart-no-axes-combined': '<path d="M12 16v5"/><path d="M16 14v7"/><path d="M20 10v11"/><path d="m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15"/><path d="M4 18v3"/><path d="M8 14v7"/>',
  };

  // The one list of the menu. `also`: other paths that belong to the same item (sub-pages are found by prefix).
  const MENU = [
    {title: 'Operação', items: [
      {label: 'Primeiros passos', href: '/painel/comecar', icon: 'layout-dashboard'},
      {label: 'Pedidos', href: '/painel/pedidos', icon: 'shopping-bag'},
      {label: 'Pronta entrega', href: '/painel/hoje', icon: 'package-check'},
      {label: 'Agenda', href: '/painel/agenda', icon: 'calendar-days'},
      {label: 'Reputação e avaliações', href: '/painel/reputacao', icon: 'star'},
    ]},
    {title: 'Produtos & gestão', items: [
      {label: 'Catálogo e preços', href: '/painel/catalogo', icon: 'store', also: ['/painel/modelos-predefinidos']},
      {label: 'Modelos de produto', href: '/painel/modelos', icon: 'layers'},
      {label: 'Custos e rentabilidade', href: '/painel/custos', icon: 'chart-no-axes-combined'},
      {label: 'Ver como cliente', href: '/painel/simulador', icon: 'eye'},
    ]},
    {title: 'Configurações', items: [
      {label: 'Aparência e marca', href: '/painel/aparencia', icon: 'palette'},
      {label: 'Minha empresa', href: '/painel/empresa', icon: 'building-2'},
      {label: 'Canais e atendimento', href: '/painel', icon: 'message-circle'},
    ]},
  ];

  const SVG = 'http://www.w3.org/2000/svg';
  function icon(name) {
    const svg = document.createElementNS(SVG, 'svg');
    for (const [k, v] of Object.entries({viewBox: '0 0 24 24', width: '20', height: '20', fill: 'none', stroke: 'currentColor',
      'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', focusable: 'false'})) svg.setAttribute(k, v);
    svg.setAttribute('class', 'mn-ico');
    svg.innerHTML = ICON[name]; // a constant of this file, never text of a shop
    return svg;
  }
  function el(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children.filter(Boolean));
    return node;
  }

  const side = document.querySelector('nav.side');
  if (!side) return;
  const brand = side.querySelector('#brand');
  const path = location.pathname.replace(/\/+$/, '') || '/';
  // The item of this page: an exact path, or the longest item whose sub-pages include it (/painel is only itself).
  let current = null, best = -1;
  for (const group of MENU) for (const item of group.items) {
    for (const href of [item.href, ...(item.also || [])]) {
      const hit = path === href || (href !== '/painel' && path.startsWith(href + '/'));
      if (hit && href.length > best) { current = item; best = href.length; }
    }
  }

  const toggle = el('button', {type: 'button', id: 'mn-toggle', className: 'mn-toggle'}, icon('menu'), el('span', {textContent: 'Menu'}));
  toggle.setAttribute('aria-controls', 'menu');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Abrir menu');
  const close = el('button', {type: 'button', className: 'mn-close'}, icon('x'));
  close.setAttribute('aria-label', 'Fechar menu');
  const panel = el('div', {id: 'menu', className: 'mn-panel'}, close);
  MENU.forEach((group, i) => {
    const heading = el('p', {className: 'mn-title', id: `mn-grupo-${i}`, textContent: group.title});
    const list = el('ul', {className: 'mn-list'}, ...group.items.map(item => {
      const link = el('a', {className: 'mn-item', href: item.href}, icon(item.icon), el('span', {textContent: item.label}));
      if (item === current) link.setAttribute('aria-current', 'page');
      return el('li', {}, link);
    }));
    const box = el('div', {className: 'mn-group'}, heading, list);
    box.setAttribute('role', 'group');
    box.setAttribute('aria-labelledby', heading.id);
    panel.append(box);
  });
  panel.append(el('div', {className: 'mn-exit'}, el('button', {type: 'button', id: 'nav-logout', className: 'nav-logout'}, icon('log-out'), el('span', {textContent: 'Sair'}))));
  const scrim = el('div', {className: 'mn-scrim'});
  scrim.hidden = true;
  const bar = el('div', {className: 'mn-bar'}, ...(brand ? [brand] : []), toggle);
  side.replaceChildren(bar, scrim, panel);

  // Phones: the panel is a drawer. Closed, it is not reachable by keyboard or screen reader (inert).
  const wide = matchMedia('(min-width:1024px)');
  const others = () => [...(side.parentElement?.children || [])].filter(n => n !== side && ['MAIN', 'FOOTER'].includes(n.tagName));
  let open = false;
  function set(value, back = true) {
    open = value && !wide.matches;
    toggle.setAttribute('aria-expanded', String(open));
    panel.classList.toggle('aberto', open);
    scrim.hidden = !open;
    panel.inert = !wide.matches && !open;
    for (const n of others()) n.inert = open;
    document.documentElement.classList.toggle('mn-travado', open);
    if (open) (panel.querySelector('a[aria-current=page]') || close).focus();
    else if (back && panel.contains(document.activeElement)) toggle.focus();
  }
  toggle.onclick = () => set(!open);
  close.onclick = () => set(false);
  scrim.onclick = () => set(false);
  panel.addEventListener('click', e => { if (e.target.closest('a.mn-item')) set(false, false); });
  document.addEventListener('keydown', e => {
    if (!open) return;
    if (e.key === 'Escape') { e.preventDefault(); set(false); return; }
    if (e.key !== 'Tab') return;
    const items = [...panel.querySelectorAll('a[href],button:not([disabled])')].filter(n => n.offsetParent !== null);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  wide.addEventListener('change', () => set(false, false));
  addEventListener('pageshow', () => set(false, false));
  set(false, false);

  // The sign-in screen has no menu: only the brand.
  window.PainelNav = {show(logged) { panel.hidden = !logged; toggle.hidden = !logged; if (!logged) set(false, false); }};
})();
