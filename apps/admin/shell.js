'use strict';
// The frame of the administration: the side menu, the top bar and which area is on screen. The address after "#" says
// the area, so each one can be opened, reloaded and gone back to. The two pages (/admin and /admin/confianca) share it.
window.AdminShell = (() => {
  const GROUPS = [
    ['Operação', '/admin', [['visao', 'Visão geral', 'grid'], ['empresas', 'Empresas', 'store'], ['cobranca', 'Cobrança e vendas', 'chart']]],
    ['Confiança e segurança', '/admin/confianca', [['overview', 'Central de confiança', 'shield'], ['cases', 'Casos e análises', 'case'], ['shops', 'Lojas e risco', 'store'],
      ['people', 'Pessoas e empresas', 'people'], ['simulator', 'Simulador de risco', 'sliders'], ['policy', 'Regras', 'rules'], ['audit', 'Auditoria', 'clock']]],
    ['Gestão da plataforma', '/admin', [['planos', 'Planos', 'card'], ['contratos', 'Contratos', 'case'], ['temas', 'Temas de identidade', 'palette'], ['biblioteca', 'Biblioteca de modelos', 'books']]],
    // The curation of the shop's guide (decision 0059): hidden until the server says it is on.
    ['Conteúdo', '/admin/guia', [['guia', 'Curadoria do Guia', 'books']], true],
    ['Configurações', '/admin', [['configuracoes', 'Configurações gerais', 'gear'], ['exclusao', 'Política de exclusão', 'trash']]],
  ];
  const ICONS = {
    alert: '<path d="M12 4l9 16H3zM12 10v4M12 17v.5"/>',
    box: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>',
    check: '<path d="M5 13l4 4L19 7"/>',
    grid: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    store: '<path d="M4 9l1.5-5h13L20 9M4 9h16v2a2.7 2.7 0 0 1-5.3 0 2.7 2.7 0 0 1-5.4 0A2.7 2.7 0 0 1 4 11zM5.5 14v6h13v-6"/>',
    chart: '<path d="M4 4v16h16"/><path d="M7 15l4-5 3 3 5-6"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.4 7.8-8 9-4.6-1.2-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    case: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.5h6V4M9 10h6M9 14h6"/>',
    people: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c.5-4 2.8-6 6-6s5.5 2 6 6M16 5.5a3 3 0 0 1 0 6M18 14c2 .8 3 2.8 3.2 5"/>',
    sliders: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10M4 12h5M13 12h7"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/><circle cx="11" cy="12" r="2"/>',
    rules: '<path d="M12 3l8 3v6c0 4.5-3.4 7.8-8 9-4.6-1.2-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18M7 15h4"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2 0-1.5 1-2 2.5-2H18a3 3 0 0 0 3-3c0-6-4-11-9-11z"/><circle cx="7.5" cy="11" r="1"/><circle cx="11" cy="7.5" r="1"/><circle cx="15.5" cy="8.5" r="1"/>',
    books: '<path d="M4 4h4v16H4zM8 4h4v16H8zM14 5l4-1 3 15-4 1z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
  };
  const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
  const $ = id => document.getElementById(id);

  const path = location.pathname.replace(/\/$/, '');
  const mine = GROUPS.filter(g => g[1] === path).flatMap(([group, , items]) => items.map(([key, label]) => ({key, label, group})));
  let onView = () => {}, current = '';

  const side = $('adm-side');
  side.innerHTML = `<a class="adm-logo" href="/admin#visao"><img src="/assets/brand/logo-reversa.svg" alt="Crie do Seu Jeito"><small>Administração da plataforma</small></a>
<nav aria-label="Menu administrativo">${GROUPS.map(([group, base, items, off]) => `<div class="adm-group" role="group" aria-label="${group}"${off ? ' data-guide hidden' : ''}><p>${group}</p>${
    items.map(([key, label, ic]) => `<a href="${base}#${key}" data-nav="${base}#${key}">${icon(ic)}<span>${label}</span></a>`).join('')}</div>`).join('')}</nav>
<div class="adm-profile"><span class="adm-avatar" aria-hidden="true">AD</span><strong>Administrador</strong><button id="logout" type="button">Sair</button></div>`;

  // The drawer of narrow screens.
  const toggle = $('adm-menu'), overlay = $('adm-overlay');
  function drawer(open, focus) {
    document.body.classList.toggle('adm-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    overlay.hidden = !open;
    if (focus) (open ? side.querySelector('[aria-current=page]') || side.querySelector('a') : toggle).focus();
  }
  toggle.onclick = () => drawer(!document.body.classList.contains('adm-open'), true);
  overlay.onclick = () => drawer(false, true);
  side.addEventListener('click', e => { if (e.target.closest('a')) drawer(false, false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('adm-open')) drawer(false, true); });
  $('logout').onclick = async () => { await fetch('/api/v1/admin/auth/logout', {method: 'POST'}); location.assign('/admin'); };

  // Windows. A form or a detail box lives in a native <dialog> that opens when the box stops being hidden, so the
  // scripts that fill it go on saying only "show" and "hide". The browser traps the focus, closes on Escape and gives
  // the focus back.
  const main = () => document.querySelector('.adm-main');
  // The line of what happened stays where it can be seen: inside the open window, or at the top of the page.
  function place(line = $('message')) {
    const open = [...document.querySelectorAll('dialog.adm-dialog[open]')].pop();
    if (open) open.querySelector('.adm-dialog-body').prepend(line);
    else if (line.closest('dialog')) main().prepend(line);
  }
  function frame(content, title) {
    const d = document.createElement('dialog');
    d.className = 'adm-dialog';
    d.setAttribute('aria-label', title);
    const head = Object.assign(document.createElement('div'), {className: 'adm-dialog-head'});
    const close = Object.assign(document.createElement('button'), {type: 'button', textContent: '×', ariaLabel: 'Fechar janela', className: 'adm-close'});
    close.onclick = () => d.close();
    head.append(Object.assign(document.createElement('strong'), {textContent: title}), close);
    const body = Object.assign(document.createElement('div'), {className: 'adm-dialog-body'});
    body.append(content);
    d.append(head, body);
    d.addEventListener('close', () => { if (!d.open && $('message')?.closest('dialog') === d) main().prepend($('message')); });
    return d;
  }
  function openDialog(d) { if (d.isConnected && !d.open) { d.showModal(); if ($('message').textContent) place(); } }
  function windowFor(box, title) {
    const marker = document.createComment('window');
    box.before(marker);
    const d = frame(box, title);
    marker.replaceWith(d);
    new MutationObserver(() => { if (box.hidden) d.close(); else openDialog(d); }).observe(box, {attributes: true, attributeFilter: ['hidden']});
    d.addEventListener('close', () => { if (!d.open) box.hidden = true; });
    return d;
  }

  // show puts an area on screen; open also lets the page load what it shows.
  function show(key) {
    const view = mine.find(v => v.key === key) || mine[0];
    current = view.key;
    document.body.dataset.area = current;
    for (const d of document.querySelectorAll('dialog.adm-dialog[open]')) if (d.closest(`[data-view]:not([data-view~="${current}"])`)) d.close();
    for (const node of document.querySelectorAll('[data-view]')) node.hidden = !node.dataset.view.split(' ').includes(current);
    for (const a of side.querySelectorAll('[data-nav]')) {
      if (a.dataset.nav === `${path}#${current}`) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
    $('adm-crumb').replaceChildren(...['Administração', view.group, view.label].map((text, i) => Object.assign(document.createElement(i === 2 ? 'b' : 'span'), {textContent: text})));
    if (location.hash.slice(1) !== current) history.replaceState(null, '', `${location.pathname}#${current}`);
  }
  addEventListener('hashchange', () => {
    const next = location.hash.slice(1);
    if (next === current) return;
    show(next);
    scrollTo(0, 0);
    onView(); // no argument: the page's loaders are event handlers too
  });

  async function features() {
    const res = await fetch('/api/v1/admin/me').catch(() => null);
    const me = res?.ok ? await res.json() : null;
    if (me?.guide) side.querySelector('[data-guide]').hidden = false;
  }

  return {show, icon, place, frame, openDialog, windowFor, current: () => current, start(load) { onView = load || onView; show(location.hash.slice(1)); void features(); }};
})();
