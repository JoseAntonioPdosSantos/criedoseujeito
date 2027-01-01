'use strict';
// The side menu of the whole panel, the same on every page and on every screen: a fixed sidebar on
// wide screens, a drawer on phones. Items, groups, icons and destinations are in ONE list (MENU);
// the pages only carry <nav class="side"> with the shop's brand. What each person may do is decided by the server.
// Icons: Lucide (ISC license), inline, 24x24, stroke 2: no dependency and nothing loaded from a CDN.
(() => {
  const ICON = {
    'layout-dashboard': '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
    'plug': '<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>',
    'bar-chart': '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    'package': '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73Z"/><path d="M12 22V12"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="m7.5 4.27 9 5.15"/>',
    'sliders-horizontal': '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
    'book-open': '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    'shopping-bag': '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    'package-check': '<path d="m16 16 2 2 4-4"/><path d="M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14"/><path d="M16.5 9.4 7.5 4.21"/><polyline points="3.29 7 12 12 20.71 7"/><line x1="12" x2="12" y1="22" y2="12"/>',
    'calendar-days': '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/>',
    'store': '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/>',
    'layers': '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
    'eye': '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
    'palette': '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
    'building-2': '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
    'message-circle': '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    'power': '<path d="M12 2v10"/><path d="M18.4 6.6a9 9 0 1 1-12.77.04"/>',
    'star': '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    'log-out': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
    'chevrons-up-down': '<path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/>',
    'check': '<path d="M20 6 9 17l-5-5"/>',
    'plus': '<path d="M5 12h14"/><path d="M12 5v14"/>',
    'menu': '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
    'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    'shield': '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    'megaphone': '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
    'file-text': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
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
      {label: 'Meu plano', href: '/painel/plano', icon: 'package'},
      {label: 'Canais e atendimento', href: '/painel', icon: 'message-circle'},
      {label: 'Situação da loja', href: '/painel/situacao', icon: 'power'},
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
  window.MnIcone = icon; // the same drawings for a page that needs one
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
  // A loja em que se está, sempre à vista, e o caminho para as outras (decisão 0043).
  const current_ = el('button', {type: 'button', id: 'mn-shop', className: 'mn-shop', hidden: true});
  current_.setAttribute('aria-haspopup', 'dialog');
  toggle.setAttribute('aria-controls', 'menu');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Abrir menu');
  const close = el('button', {type: 'button', className: 'mn-close'}, icon('x'));
  close.setAttribute('aria-label', 'Fechar menu');
  const panel = el('div', {id: 'menu', className: 'mn-panel'}, close);
  function groupBox(group, i) {
    const heading = el('p', {className: 'mn-title', id: `mn-grupo-${i}`, textContent: group.title});
    const list = el('ul', {className: 'mn-list'}, ...group.items.map(item => {
      const link = el('a', {className: 'mn-item', href: item.href}, icon(item.icon), el('span', {textContent: item.label}));
      if (item === current) link.setAttribute('aria-current', 'page');
      return el('li', {}, link);
    }));
    const box = el('div', {className: 'mn-group'}, heading, list);
    box.setAttribute('role', 'group');
    box.setAttribute('aria-labelledby', heading.id);
    return box;
  }
  panel.append(...MENU.map(groupBox));
  panel.append(el('div', {className: 'mn-exit'}, el('button', {type: 'button', id: 'nav-logout', className: 'nav-logout'}, icon('log-out'), el('span', {textContent: 'Sair'}))));
  const scrim = el('div', {className: 'mn-scrim'});
  scrim.hidden = true;
  const bar = el('div', {className: 'mn-bar'}, ...(brand ? [brand] : []), current_, toggle);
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

  // While the shop is not in its normal state, a band says so on every page of the panel (decision 0047).
  const PARADA = {
    FROZEN: () => ['Loja congelada', 'Seus clientes veem a loja, mas não conseguem enviar encomendas novas.'],
    DEACTIVATED: () => ['Loja desativada', 'A loja está fora do ar para o público.'],
    DELETION_PENDING: s => ['Loja congelada para exclusão', `A loja não será excluída enquanto houver ${s.pendingOrders === 1 ? '1 encomenda em andamento' : `${s.pendingOrders} encomendas em andamento`}. Resolvidas, ela é removida; o prazo final é ${dia(s.eraseOn)}.`],
    DELETION_SCHEDULED: s => ['Exclusão agendada', `A loja está fora do ar e será apagada definitivamente a partir de ${dia(s.eraseOn)}.`],
  };
  const dia = iso => new Date(iso).toLocaleDateString('pt-BR');
  function faixa(state) {
    document.querySelector('.faixa-loja')?.remove();
    const say = state && (state.byPlatform
      ? s => ['Loja em remoção', `A administração da plataforma está removendo esta loja, a partir de ${dia(s.eraseOn)}. Fale com o suporte.`]
      : PARADA[state.mode]);
    document.documentElement.classList.toggle('loja-parada', !!say);
    if (!say) return;
    const [title, text] = say(state);
    const link = state.owner && path !== '/painel/situacao' ? el('a', {href: '/painel/situacao', textContent: 'Gerenciar'}) : null;
    const band = el('div', {className: 'faixa-loja' + (state.mode.startsWith('DELETION') ? ' perigo' : '')}, el('strong', {textContent: title}), el('span', {textContent: text}), link);
    band.setAttribute('role', 'status');
    document.body.prepend(band);
  }
  async function situacao() {
    const res = await fetch('/api/v1/shop/lifecycle').catch(() => null);
    const state = res?.ok ? await res.json() : null;
    faixa(state);
    if (state?.guide) guia();
    if (state?.owner && !document.querySelector('.faixa-loja')) await limiteDoMes();
  }
  // The shop's guide (decision 0059): the server says when it is on, and only then the menu has its entry and the
  // editors get their cards. It comes before the settings; nothing else of the menu moves.
  let guided = false;
  function guia() {
    if (guided) return;
    guided = true;
    const item = {label: 'Guia da Loja', href: '/painel/guia', icon: 'book-open'};
    if (path === item.href) {
      current = item;
      panel.querySelector('a[aria-current=page]')?.removeAttribute('aria-current');
    }
    panel.insertBefore(groupBox({title: 'Desenvolvimento do negócio', items: [item]}, MENU.length), panel.querySelectorAll('.mn-group')[MENU.length - 1]);
    if (['/painel/catalogo', '/painel/modelos/editar', '/painel/custos'].includes(path)) {
      document.body.append(el('script', {src: '/assets/guia-cartao.js'}));
    }
  }

  // Pages of functions that are off by default (decisions 0068 to 0072): the server says which open for this person,
  // and only then the menu links to them. Nothing else of the menu moves.
  const EXTRA = {
    kitchen: {label: 'Cozinha protegida', href: '/painel/cozinha', icon: 'shield'},
    campaigns: {label: 'Campanhas', href: '/painel/campanhas', icon: 'megaphone'},
    quotes: {label: 'Orçamentos', href: '/painel/orcamentos', icon: 'file-text'},
    supply: {label: 'Insumos e compras', href: '/painel/insumos', icon: 'package'},
    market: {label: 'Demanda da cidade', href: '/painel/mercado', icon: 'bar-chart'},
    integrations: {label: 'Integrações', href: '/painel/integracoes', icon: 'plug'},
  };
  async function extras() {
    const res = await fetch('/api/v1/shop/sections').catch(() => null);
    const names = res?.ok ? (await res.json()).sections : [];
    panel.querySelector('.mn-extras')?.remove();
    const items = names.map(n => EXTRA[n]).filter(Boolean).map(i => ({...i, href: window.Contexto?.url(i.href) || i.href}));
    if (!items.length) return;
    const box = groupBox({title: 'Mais funções', items}, MENU.length + 1);
    box.classList.add('mn-extras');
    panel.insertBefore(box, panel.querySelectorAll('.mn-group')[MENU.length - 1]);
  }

  // The plan in force is always in sight, under the menu (decision 0065).
  function estado(plan, usage, limit) {
    panel.querySelector('.mn-plan')?.remove();
    const count = limit === undefined || limit >= 5000 ? '' : ` · ${usage.monthlyOrders} de ${limit} encomendas no mês`;
    panel.append(el('p', {className: 'mn-plan', textContent: `Plano ${plan.name}${count}`}));
  }
  // Orders past the plan's month are still taken (decision 0050): the owner is told.
  async function limiteDoMes() {
    const res = await fetch('/api/v1/shop/plan').catch(() => null);
    if (!res?.ok) return;
    const {plan, usage, ordersResetOn} = await res.json(), limit = plan.limits.maxMonthlyOrders;
    estado(plan, usage, limit);
    // 5.000 or more stands for no limit (decision 0050).
    if (limit === undefined || limit >= 5000 || usage.monthlyOrders < limit) return;
    const band = el('div', {className: 'faixa-loja'}, el('strong', {textContent: 'Limite do plano'}),
      el('span', {textContent: `Este mês chegaram ${usage.monthlyOrders} encomendas e o seu plano prevê ${limit}. A contagem renova em ${ordersResetOn.split('-').reverse().join('/')}. Elas continuam entrando.`}),
      el('a', {href: '/painel/plano', textContent: 'Ver meu plano'}));
    band.setAttribute('role', 'status');
    document.querySelector('.faixa-loja')?.remove();
    document.documentElement.classList.add('loja-parada');
    document.body.prepend(band);
  }
  window.MnFaixa = faixa;

  // The sign-in screen has no menu: only the brand.
  window.PainelNav = {show(logged) {
    panel.hidden = !logged; toggle.hidden = !logged; current_.hidden = !logged || !current_.dataset.loja;
    side.classList.toggle('com-seletor', !current_.hidden);
    if (!logged) set(false, false);
    if (logged) { void situacao(); void extras(); } else faixa(null);
  }};

  void situacao();
  void extras();

  // The switcher of shops.
  const initials = name => { const w = name.split(/\s+/).filter(Boolean); return ((w[0] || '?')[0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase(); };
  const normal = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const place = s => [s.unit, s.city].filter(Boolean).join(' · ');
  let data = null;

  window.Contexto?.on(value => {
    data = value;
    const here = data?.shops.find(s => s.id === window.Contexto.shop);
    if (!here) { current_.hidden = true; delete current_.dataset.loja; side.classList.remove('com-seletor'); return; }
    current_.dataset.loja = here.id;
    const text = el('span', {className: 'mn-shop-text'}, el('strong', {textContent: here.name}),
      here.unit || here.city ? el('small', {textContent: here.unit || here.city}) : null);
    // O nome lido é o próprio texto do botão, mais o que ele faz.
    current_.replaceChildren(el('span', {className: 'sr', textContent: 'Loja atual: '}), text, el('span', {className: 'sr', textContent: ' Trocar de loja'}), icon('chevrons-up-down'));
    current_.hidden = panel.hidden;
    side.classList.toggle('com-seletor', !current_.hidden);
  });

  function choose() {
    if (!data) return;
    set(false, false); // never two layers at once
    const open_ = data.shops.filter(s => s.open);
    const here = window.Contexto.shop;
    const owner = data.shops.some(s => s.role === 'OWNER') || data.companies.some(c => c.role === 'OWNER');
    const manager = owner || data.companies.some(c => c.role === 'MANAGER');
    const dialog = el('dialog', {className: 'mn-shops'});
    dialog.setAttribute('aria-labelledby', 'mn-shops-title');
    const closeButton = el('button', {type: 'button', className: 'mn-close'}, icon('x'));
    closeButton.setAttribute('aria-label', 'Fechar');
    closeButton.onclick = () => dialog.close();
    const head = el('div', {className: 'mn-shops-head'}, el('h2', {id: 'mn-shops-title', textContent: 'Suas lojas'}), closeButton);
    const list = el('div', {className: 'mn-shops-list'});
    const note = el('p', {className: 'mn-shops-note'});
    note.setAttribute('role', 'status');
    const ask = el('div', {className: 'mn-shops-ask', hidden: true});

    const switchTo = async s => {
      if (s.id === here) { dialog.close(); return; }
      if (window.Contexto.dirty && ask.dataset.loja !== s.id) {
        ask.dataset.loja = s.id;
        const keep = el('button', {type: 'button', textContent: 'Continuar editando', onclick: () => dialog.close()});
        const drop = el('button', {type: 'button', className: 'primary', textContent: 'Descartar e trocar', onclick: () => switchTo(s)});
        ask.replaceChildren(el('p', {textContent: `Há alterações não salvas nesta tela. Trocar para ${s.name} descarta o que você digitou.`}), keep, drop);
        ask.hidden = false; list.hidden = true;
        keep.focus();
        return;
      }
      ask.hidden = true; list.hidden = false;
      for (const b of dialog.querySelectorAll('.mn-shop-item')) b.disabled = true;
      dialog.setAttribute('aria-busy', 'true');
      note.textContent = `Abrindo ${[s.name, s.unit].filter(Boolean).join(' · ')}…`;
      note.classList.remove('error');
      try {
        await window.Contexto.go(s.id);
      } catch {
        dialog.removeAttribute('aria-busy');
        for (const b of dialog.querySelectorAll('.mn-shop-item')) b.disabled = false;
        note.textContent = `Não foi possível abrir ${s.name}. Você continua na loja atual; toque para tentar de novo.`;
        note.classList.add('error');
        delete ask.dataset.loja;
      }
    };

    const item = s => {
      const button = el('button', {type: 'button', className: 'mn-shop-item'},
        el('span', {className: 'mn-shop-mark', textContent: initials(s.name)}),
        el('span', {className: 'mn-shop-text'}, el('strong', {textContent: s.name}),
          el('small', {textContent: [place(s), s.network && `Rede ${s.network}`].filter(Boolean).join(' · ')})),
        s.id === here ? icon('check') : null);
      if (s.id === here) button.setAttribute('aria-current', 'true');
      button.onclick = () => switchTo(s);
      button.dataset.busca = normal([s.name, s.unit, s.city, s.company, s.network].filter(Boolean).join(' '));
      return button;
    };
    const groups = new Map();
    for (const s of open_) (groups.get(s.companyId) || groups.set(s.companyId, []).get(s.companyId)).push(s);
    for (const [, shops] of groups) {
      const box = el('div', {className: 'mn-shops-group'});
      box.setAttribute('role', 'group');
      if (groups.size > 1 && shops[0].company) {
        box.append(el('p', {className: 'mn-title', textContent: shops[0].company}));
        box.setAttribute('aria-label', shops[0].company);
      }
      box.append(...shops.map(item));
      list.append(box);
    }

    const body = [head];
    if (open_.length > 6) {
      const search = el('input', {type: 'search', placeholder: 'Buscar por loja, cidade ou empresa', autocomplete: 'off'});
      search.setAttribute('aria-label', 'Buscar loja');
      search.oninput = () => {
        const q = normal(search.value.trim());
        for (const b of list.querySelectorAll('.mn-shop-item')) b.hidden = !!q && !b.dataset.busca.includes(q) && !b.hasAttribute('aria-current');
        for (const g of list.querySelectorAll('.mn-shops-group')) g.hidden = !g.querySelector('.mn-shop-item:not([hidden])');
      };
      body.push(search);
    }
    const foot = el('div', {className: 'mn-shops-foot'},
      owner ? el('a', {className: 'button primary', href: '/painel/empresas/nova-loja'}, icon('plus'), el('span', {textContent: 'Adicionar loja'})) : null,
      manager ? el('a', {className: 'button', href: '/painel/empresas', textContent: 'Minhas empresas'}) : null);
    dialog.append(...body, note, ask, list, foot);
    // Outside the sheet closes it, like the menu.
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => { dialog.remove(); current_.focus(); });
    document.body.append(dialog);
    dialog.showModal();
    (dialog.querySelector('input[type=search]') || dialog.querySelector('.mn-shop-item[aria-current]') || closeButton).focus();
  }
  current_.onclick = choose;
})();
