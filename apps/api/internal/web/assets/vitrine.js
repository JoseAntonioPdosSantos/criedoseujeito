'use strict';
// The shop's public page (Mosaic 3.0). The address names the shop; the server
// says what the shop published and answers every search, filter, sort and page.
// Nothing is priced or decided here. Ordering needs a phone the person holds: the
// shop's WhatsApp sends a code, and the right code opens the same session the
// link from the bot opens, on the same product the person chose.
const $ = id => document.getElementById(id);
const show = which => { $('loading').hidden = which !== 'loading'; $('missing').hidden = which !== 'missing'; $('shop').hidden = which !== 'shop'; };

const KEYS = new Set(['--brand-primary', '--brand-secondary', '--brand-accent', '--background', '--surface', '--surface-soft', '--surface-selected',
  '--border', '--control-border', '--text-primary', '--text-secondary', '--primary-action', '--on-primary', '--primary-hover',
  '--secondary-action', '--on-secondary', '--accent', '--accent-foreground', '--accent-text', '--focus']);
const HEX = /^#[0-9A-Fa-f]{6}$/;
const slug = location.pathname.split('/').filter(Boolean)[0] || '';
const api = `/api/v1/public/shops/${encodeURIComponent(slug)}`;
const brl = cents => (cents / 100).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});
const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const el = (tag, props = {}, ...kids) => {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) { if (k.includes('-')) node.setAttribute(k, v); else if (k === 'dataset') Object.assign(node.dataset, v); else node[k] = v; }
  node.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false));
  return node;
};
const initialsOf = name => { const w = name.split(/\s+/).filter(Boolean); return ((w[0]?.[0] ?? '?') + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase(); };
const letterOf = name => (name.trim()[0] || '?').toUpperCase();

// ---- colour: the text on a surface must be readable, whatever the shop chose ----
const lum = hex => {
  const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

let shop, entered = false, chosen = '';
const state = {q: '', cat: '', sort: '', min: 0, max: 0};
let items = [], total = 0, page = 1, hasMore = false, ticket = 0, aborter = null;

// ---- the address carries what is being looked at ----
const fromUrl = () => {
  const p = new URLSearchParams(location.search);
  state.q = (p.get('q') || '').slice(0, 80);
  state.cat = p.get('categoria') || '';
  state.sort = ['nome', 'menor-preco', 'maior-preco'].includes(p.get('ordem')) ? p.get('ordem') : '';
  state.min = Math.max(0, parseInt(p.get('min'), 10) || 0);
  state.max = Math.max(0, parseInt(p.get('max'), 10) || 0);
  if (state.cat && !(shop.categories || []).some(c => c.name === state.cat)) state.cat = ''; // a heading that is not on offer
};
const query = () => {
  const p = new URLSearchParams();
  if (state.q) p.set('q', state.q);
  if (state.cat) p.set('categoria', state.cat);
  if (state.sort) p.set('ordem', state.sort);
  if (state.min) p.set('min', String(state.min));
  if (state.max) p.set('max', String(state.max));
  return p;
};
const commit = (replace = false) => {
  const qs = query().toString();
  history[replace ? 'replaceState' : 'pushState'](null, '', location.pathname + (qs ? `?${qs}` : ''));
};
const isHome = () => !state.q && !state.cat && !state.sort && !state.min && !state.max;

async function start() {
  let res;
  try {
    res = await fetch(api, {headers: {Accept: 'application/json'}});
    if (res.status === 404) { document.title = 'Loja não encontrada · Crie do Seu Jeito'; show('missing'); return; }
    if (!res.ok) throw new Error(String(res.status));
    shop = await res.json();
  } catch {
    $('loading').textContent = res?.status === 429 ? 'Muitas consultas. Tente de novo em alguns minutos.' : 'Não foi possível carregar. Confira a internet e tente de novo.';
    return;
  }
  theme();
  header();
  try {
    const me = await fetch('/api/v1/public/me', {headers: {Accept: 'application/json'}});
    if (me.ok) entered = (await me.json()).shopName === shop.name;
  } catch { /* browsing does not need it */ }
  notice();
  footer();
  shopInfo();
  await ownerMode();
  fromUrl();
  sync();
  show('shop');
  void load(true);
}

function theme() {
  const b = shop.branding || {}, root = document.documentElement;
  if (b.revision > 0 && b.tokens) {
    for (const [key, value] of Object.entries(b.tokens)) if (KEYS.has(key) && HEX.test(value)) root.style.setProperty(key, value);
    if (HEX.test(b.tokens['--background'] || '')) document.querySelector('meta[name=theme-color]').setAttribute('content', b.tokens['--background']);
  }
  // A shop's colours may not read well together: the pairs this page paints are checked.
  const get = name => getComputedStyle(root).getPropertyValue(name).trim();
  for (const [bg, fg] of [['--primary-action', '--on-primary'], ['--accent', '--accent-foreground'], ['--surface', '--text-primary'], ['--background', '--text-primary']]) {
    const [x, y] = [get(bg), get(fg)];
    if (HEX.test(x) && HEX.test(y) && ratio(x, y) < 4.5) root.style.setProperty(fg, ratio(x, '#FFFFFF') >= ratio(x, '#000000') ? '#FFFFFF' : '#000000');
  }
  const name = (b.displayName || shop.name || '').trim() || shop.name;
  document.title = `${name} · Encomendas`;
  $('name').textContent = name;
  $('initials').textContent = initialsOf(name);
  const base = `/api/v1/public/shops/${slug}/branding/assets/`;
  if (typeof b.logoUrl === 'string' && b.logoUrl.startsWith(base) && !/[\s"'<>\\]|\.\./.test(b.logoUrl)) {
    const logo = $('logo');
    logo.onload = () => { logo.hidden = false; $('initials').hidden = true; };
    logo.onerror = () => { logo.hidden = true; $('initials').hidden = false; };
    logo.src = b.logoUrl;
  }
}

const orderable = () => shop.open && (shop.online || !!shop.whatsappUrl);

function header() {
  $('account').href = `/conta?loja=${encodeURIComponent(shop.slug)}`;
  $('bn-account').href = $('account').href;
  $('brand').onclick = e => { e.preventDefault(); state.q = state.cat = state.sort = ''; state.min = state.max = 0; commit(); sync(); void load(true); scrollTo({top: 0}); };
  $('my-orders').hidden = $('bn-orders').hidden = !orderable();
  $('my-orders').onclick = $('bn-orders').onclick = () => order('');
  $('bn-search').onclick = () => { scrollTo({top: 0}); $('search').focus(); };
  $('search-form').onsubmit = e => { e.preventDefault(); applySearch(false); };
  let timer;
  $('search').oninput = () => { clearTimeout(timer); timer = setTimeout(() => applySearch(true), 350); };

  const cats = $('cat-list');
  const all = [['', 'Todos', shop.productCount], ...(shop.categories || []).map(c => [c.name, c.name, c.count])];
  $('cats-row').hidden = !(shop.categories || []).length;
  cats.replaceChildren(...all.map(([value, label, count]) => el('li', {}, el('button', {type: 'button', className: 'sf-cat', textContent: label, dataset: {cat: value}, onclick: () => pickCategory(value)}, el('small', {textContent: String(count)})))));
  const row = $('cats');
  const arrows = () => {
    const more = row.scrollWidth > row.clientWidth + 2;
    $('cats-left').hidden = !more || row.scrollLeft < 4;
    $('cats-right').hidden = !more || row.scrollLeft + row.clientWidth >= row.scrollWidth - 4;
  };
  row.onscroll = arrows;
  addEventListener('resize', arrows);
  $('cats-left').onclick = () => row.scrollBy({left: -row.clientWidth * 0.7, behavior: 'smooth'});
  $('cats-right').onclick = () => row.scrollBy({left: row.clientWidth * 0.7, behavior: 'smooth'});
  setTimeout(arrows, 50);
}

function applySearch(typing) {
  const q = $('search').value.trim();
  if (q === state.q) return;
  // The first letters open a history entry; the next ones only refine it.
  const refine = typing && state.q !== '' && q !== '';
  state.q = q;
  commit(refine);
  sync();
  void load(true);
}

function pickCategory(value) {
  if (value === state.cat) return;
  state.cat = value;
  commit();
  sync();
  void load(true);
  $('catalogo').scrollIntoView({block: 'start'});
}

function notice() {
  const n = $('notice');
  if (!shop.open || shop.productCount === 0) { n.textContent = 'A loja está preparando o cardápio. Volte em breve.'; n.hidden = false; }
  else if (!orderable()) { n.textContent = 'Esta loja ainda não divulgou um WhatsApp para pedidos. Você pode ver os produtos, mas ainda não dá para pedir por aqui.'; n.hidden = false; }
}

function footer() {
  if (shop.instagramUrl?.startsWith('https://www.instagram.com/')) { $('instagram').href = shop.instagramUrl; $('instagram').textContent = shop.instagramLabel || 'Instagram'; $('instagram').hidden = false; }
  if (shop.whatsappUrl) { $('whatsapp').href = shop.whatsappUrl; $('whatsapp').hidden = false; }
}

// ---- what the page shows for the state: title, nav, highlights, tools ----
function sync() {
  $('search').value = state.q;
  for (const b of document.querySelectorAll('.sf-cat')) {
    const on = b.dataset.cat === state.cat;
    if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    if (on && !$('cats-row').hidden) b.scrollIntoView({inline: 'center', block: 'nearest'});
  }
  $('cat-title').textContent = state.q ? `Resultados para “${state.q}”` : state.cat || 'Todos os produtos';
  $('crumbs').hidden = !state.cat;
  $('crumb-here').textContent = state.cat;
  $('crumb-all').onclick = $('back').onclick = e => { e?.preventDefault?.(); pickCategory(''); };
  $('crumb-all').href = location.pathname;
  featured();
  tools();
}

function featured() {
  const list = isHome() ? (shop.featured || []) : [];
  $('featured').hidden = list.length === 0;
  const m = $('mosaic');
  m.dataset.n = String(list.length);
  m.replaceChildren(...list.map(featuredTile));
  $('pager').hidden = list.length < 2;
  let index = 0;
  function select(next) {
    index = (next + list.length) % list.length;
    Array.from(m.children).forEach((card, i) => { card.hidden = i !== index; });
    $('position').textContent = (index + 1) + ' / ' + list.length;
  }
  if (list.length) select(0);
  $('prev-slide').onclick = () => select(index - 1);
  $('next-slide').onclick = () => select(index + 1);
  let start;
  m.ontouchstart = e => { start = e.touches.length === 1 ? e.touches[0] : null; };
  m.ontouchend = e => {
    if (!start || list.length < 2) return;
    const end = e.changedTouches[0], dx = end.clientX - start.clientX;
    if (Math.abs(dx) > Math.max(48, Math.abs(end.clientY - start.clientY))) select(index + (dx < 0 ? 1 : -1));
  };
}

function featuredTile(p, i) {
  const main = i === 0;
  const body = el('div', {className: 'body'},
    el('span', {className: 'eyebrow', textContent: p.category || 'Em destaque'}),
    el('h3', {textContent: p.name}),
    p.summary ? el('p', {className: 'about', textContent: p.summary}) : null,
    priceLine(p),
    cta(p));
  const hit = detailButton(p, main);
  body.append(...[editButton(p)].filter(Boolean));
  return el('article', {className: `sf-tile-f ${main ? 'main' : 'plain'}`}, hit, body);
}

function tools() {
  const sorts = [['', 'Ordem da loja'], ['nome', 'Nome (A–Z)'], ...(shop.price ? [['menor-preco', 'Menor preço'], ['maior-preco', 'Maior preço']] : [])];
  const select = $('sort');
  select.replaceChildren(...sorts.map(([v, t]) => el('option', {value: v, textContent: t})));
  select.value = state.sort;
  select.onchange = () => { state.sort = select.value; commit(); sync(); void load(true); };
  $('filters-open').hidden = !shop.price;
  $('tools').hidden = shop.productCount < 2;
  chips();
}

function chips() {
  const list = [];
  if (state.q) list.push(['Busca: ' + state.q, () => { state.q = ''; }]);
  if (state.min || state.max) list.push([`Preço ${state.min ? 'de ' + brl(state.min) : ''}${state.min && state.max ? ' ' : ''}${state.max ? 'até ' + brl(state.max) : ''}`, () => { state.min = state.max = 0; }]);
  if (state.sort) list.push(['Ordem: ' + $('sort').selectedOptions[0]?.textContent, () => { state.sort = ''; }]);
  const box = $('chips');
  box.hidden = list.length === 0;
  box.replaceChildren(...list.map(([text, clear]) => el('li', {}, el('button', {type: 'button', className: 'sf-chip', 'aria-label': `Remover: ${text}`, onclick: () => { clear(); commit(); sync(); void load(true); }}, text, ' ✕'))),
    ...(list.length > 1 ? [el('li', {}, el('button', {type: 'button', className: 'sf-chip', textContent: 'Limpar tudo', onclick: clearAll}))] : []));
}

function clearAll() { state.q = state.sort = ''; state.min = state.max = 0; commit(); sync(); void load(true); }

// ---- the catalogue ----
function skeletons(n) {
  return Array.from({length: n}, () => el('li', {className: 'sf-tile', 'aria-hidden': 'true'}, el('div', {className: 'photo sk'}), el('div', {className: 'sk line'}), el('div', {className: 'sk line'})));
}

async function load(reset) {
  if (shop.productCount === 0) { $('grid').replaceChildren(); $('count').textContent = ''; $('more').hidden = true; setState(shop.open ? stateBox('Ainda não há produtos', 'A loja ainda não publicou produtos.') : null); return; }
  aborter?.abort();
  aborter = new AbortController();
  const mine = ++ticket;
  if (reset) { page = 1; items = []; $('grid').replaceChildren(...skeletons(8)); setState(null); $('more').hidden = true; }
  else $('more').disabled = true;
  const p = query();
  p.set('pagina', String(page));
  if (state.cat === '') p.delete('categoria');
  try {
    const res = await fetch(`${api}/products?${p}`, {headers: {Accept: 'application/json'}, signal: aborter.signal});
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.json();
    if (mine !== ticket) return; // a newer request owns the page
    const before = items.length;
    items = reset ? data.items : items.concat(data.items);
    total = data.total; hasMore = data.hasMore;
    paintGrid(before);
  } catch (e) {
    if (e.name === 'AbortError' || mine !== ticket) return;
    $('grid').replaceChildren();
    $('more').hidden = true;
    setState(stateBox('Não foi possível carregar os produtos', 'Confira a internet e tente de novo.', 'Tentar de novo', () => load(reset)));
  } finally { if (mine === ticket) $('more').disabled = false; }
}

// Enrich categories using only images already returned with public products.
const categoryImages = new Map();
function categoryPhotos() {
  for (const p of [...(shop.featured || []), ...items]) {
    if (p.category && p.photoUrl?.startsWith(api + '/products/') && !categoryImages.has(p.category))
      categoryImages.set(p.category, p.photoUrl);
  }
  for (const button of $('cat-list').querySelectorAll('button')) {
    const src = categoryImages.get(button.dataset.cat);
    if (src && !button.querySelector('img')) {
      const img = el('img', {alt: '', width: 32, height: 32, loading: 'lazy'});
      img.onerror = () => img.remove();
      img.src = src;
      button.prepend(img);
    }
  }
}
function paintGrid(before) {
  categoryPhotos();
  $('count').textContent = total ? `${total} ${total === 1 ? 'produto' : 'produtos'}` : '';
  const grid = $('grid');
  if (!items.length) {
    grid.replaceChildren();
    $('more').hidden = true;
    setState(stateBox('Nenhum produto encontrado', 'Tente outra palavra ou tire algum filtro.', 'Limpar busca e filtros', clearAll));
    return;
  }
  setState(null);
  grid.replaceChildren(...items.map(tile));
  $('more').hidden = !hasMore;
  $('more').textContent = `Mostrar mais (${total - items.length} restantes)`;
  if (before > 0) grid.children[before]?.querySelector('button')?.focus({preventScroll: false});
}

const setState = node => $('state').replaceChildren(...(node ? [node] : []));
function stateBox(title, text, action, fn) {
  return el('div', {}, el('h3', {textContent: title}), el('p', {textContent: text}), action ? el('button', {type: 'button', className: 'sf-btn', textContent: action, onclick: fn}) : null);
}
$('more').onclick = () => { page += 1; void load(false); };

function photo(p, eager) {
  const box = document.createElement('div');
  box.style.display = 'contents';
  const fallback = () => box.replaceChildren(el('span', {className: 'ph', 'aria-hidden': 'true', textContent: letterOf(p.name)}));
  const url = photoOf(p);
  if (url.startsWith(`/api/v1/public/shops/${slug}/products/`) || (owner && url.startsWith('/api/v1/shop/products/'))) {
    const img = el('img', {alt: '', width: 400, height: 300, decoding: 'async', onerror: fallback});
    if (eager) img.fetchPriority = 'high'; else img.loading = 'lazy';
    img.src = url;
    box.append(img);
  } else if (/^[a-z0-9-]+$/.test(p.drawing || '')) {
    const img = el('img', {className: 'drawing', alt: '', width: 400, height: 300, loading: 'lazy', decoding: 'async', onerror: fallback});
    img.src = `/assets/desenhos/${p.drawing}.png`;
    box.append(img);
  } else fallback();
  return box;
}

const priceLine = p => p.baseCents > 0
  ? el('p', {className: 'price', textContent: `Preço base ${brl(p.baseCents)}`})
  : el('p', {className: 'price none', textContent: 'Preço conforme suas escolhas'});

// "Personalizar" while ordering by code works; a conversation when the shop's WhatsApp is off.
const label = () => shop.online ? 'Personalizar' : 'Pedir pelo WhatsApp';
function cta(p, primary = true) {
  if (!orderable()) return null;
  return el('button', {type: 'button', className: `sf-btn ${primary ? 'sf-cta' : ''}`, textContent: label(), 'aria-label': `${label()}: ${p.name}`, onclick: () => go(p)});
}

function tile(p) {
  const info = el('div', {className: 'info'}, el('h3', {textContent: p.name, title: p.name}),
    p.summary ? el('p', {className: 'about', textContent: p.summary}) : null, priceLine(p), cta(p), editButton(p));
  const hit = detailButton(p, false);
  info.firstChild.classList.add('sf-hit');
  info.firstChild.onclick = () => go(p);
  return el('li', {className: 'sf-tile'}, hit, info);
}

function detailButton(p, eager) {
  return el('button', {type: 'button', className: 'photo sf-hit', 'aria-label': 'Ver detalhes de ' + p.name,
    'aria-haspopup': 'dialog', onclick: () => showDetails(p)},
    photo(p, eager), draftBadge(p), el('span', {className: 'sf-zoom', textContent: 'Detalhes'}));
}

function openPanel(...nodes) {
  $('detail-body').replaceChildren(...nodes.filter(Boolean));
  $('details').showModal();
  $('details').scrollTop = 0;
}

function showDetails(p) {
  const action = cta(p);
  if (action) action.onclick = () => { $('details').close(); go(p); };
  openPanel(el('div', {className: 'photo'}, photo(p, true), draftBadge(p)),
    p.category && el('small', {textContent: p.category}),
    el('h2', {id: 'detail-title', textContent: p.name}),
    p.summary && el('p', {textContent: p.summary}), priceLine(p), action);
}

function shopInfo() {
  const n = shop.productCount;
  const summary = n === 1 ? '1 produto' : n + ' produtos';
  $('shop-summary').textContent = summary + (orderable() ? (shop.online ? ' · Encomendas online' : ' · Pedidos pelo WhatsApp') : '');
  const links = [$('whatsapp'), $('instagram')].filter(a => !a.hidden);
  if (links.length) $('about-shop').textContent = 'Sobre e contato';
  $('about-shop').onclick = () => {
    const channels = links.map(a => el('a', {className: 'sf-btn', href: a.href,
      textContent: a.textContent, target: '_blank', rel: 'noopener noreferrer'}));
    openPanel(el('h2', {id: 'detail-title', textContent: $('name').textContent}),
      el('p', {textContent: [summary, ...(shop.categories || []).map(c => c.name)].join(' · ')}),
      el('p', {textContent: !$('notice').hidden ? $('notice').textContent : shop.online
        ? 'Escolha um produto e toque em Personalizar. Se solicitado, confirme seu número com o código enviado pelo WhatsApp.'
        : 'Escolha o produto e toque em Pedir pelo WhatsApp para conversar com a loja.'}), ...channels);
  };
}

const go = p => order(p.id);

// ---- filters ----
const dialog = $('filters');
const toCents = text => { const t = text.trim().replace(/\./g, '').replace(',', '.'); if (!t) return 0; const n = Number(t); return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : NaN; };
const toText = cents => cents ? (cents / 100).toFixed(2).replace('.', ',') : '';
$('filters-open').onclick = () => {
  $('price-min').value = toText(state.min); $('price-max').value = toText(state.max);
  $('price-hint').textContent = shop.price ? `Os preços base vão de ${brl(shop.price.minCents)} a ${brl(shop.price.maxCents)}. Produtos sem preço base não entram no filtro.` : '';
  $('filters-message').textContent = '';
  dialog.showModal();
};
$('filters-form').onsubmit = e => {
  e.preventDefault();
  const [min, max] = [toCents($('price-min').value), toCents($('price-max').value)];
  if (Number.isNaN(min) || Number.isNaN(max)) { $('filters-message').textContent = 'Use só números, por exemplo 25,00.'; $('filters-message').className = 'sf-msg error'; return; }
  if (min && max && min > max) { $('filters-message').textContent = 'O valor “De” não pode ser maior que o “Até”.'; $('filters-message').className = 'sf-msg error'; return; }
  state.min = min; state.max = max;
  dialog.close();
  commit(); sync(); void load(true);
};
$('filters-clear').onclick = () => { state.min = state.max = 0; dialog.close(); commit(); sync(); void load(true); };
for (const b of document.querySelectorAll('dialog [data-close]')) b.onclick = () => b.closest('dialog').close();
addEventListener('popstate', () => { if (shop) { fromUrl(); sync(); void load(true); } });

// ---- ordering ----
const verify = $('verify');
const say = (id, text, error = true) => { $(id).textContent = text; $(id).classList.toggle('error', !!text && error); };
let phone = '', cooldown;
const target = () => `/${shop.slug}/a` + (/^[a-z0-9-]{1,40}$/.test(chosen) ? `?produto=${chosen}` : '');

function order(productId) {
  chosen = productId || '';
  if (!shop.online) { if (shop.whatsappUrl) window.open(shop.whatsappUrl, '_blank', 'noopener'); return; }
  if (entered) { location.assign(target()); return; }
  $('phone-form').hidden = false; $('code-form').hidden = true;
  say('phone-message', '');
  $('wa-help').hidden = true;
  verify.showModal();
  $('phone').focus();
}

// (81) 91234-5678 while typing; the server reads the digits.
$('phone').oninput = () => {
  const d = $('phone').value.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '').slice(0, 11);
  $('phone').value = d.length > 6 ? `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
};

async function post(path, body) {
  const res = await fetch(api + path, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw Object.assign(new Error(data?.title || 'Não foi possível concluir. Tente de novo.'), {status: res.status, code: data?.code});
  return data;
}

async function sendCode() {
  const digits = $('phone').value.replace(/\D/g, '');
  if (digits.length < 10) { say('phone-message', 'Informe o seu WhatsApp com DDD, por exemplo (81) 91234-5678.'); $('phone').focus(); return; }
  phone = $('phone').value;
  $('send-code').disabled = true;
  say('phone-message', 'Enviando o código…', false);
  try {
    await post('/code', {phone, name: $('who').value});
    say('phone-message', '');
    $('code-help').textContent = `Enviamos o código para ${phone}, pelo WhatsApp da loja. Ele vale por 10 minutos.`;
    $('phone-form').hidden = true; $('code-form').hidden = false;
    say('code-message', '');
    $('code').value = '';
    $('code').focus();
    lockResend();
  } catch (e) {
    say('phone-message', e.message);
    // The shop cannot send codes now: the way on is the conversation itself.
    if (e.code === 'SHOP_NOT_ONLINE' && shop.whatsappUrl) { $('wa-fallback').href = shop.whatsappUrl; $('wa-help').hidden = false; }
  } finally { $('send-code').disabled = false; }
}

function lockResend() {
  let left = 60;
  $('resend').disabled = true;
  clearInterval(cooldown);
  const tick = () => {
    $('resend').textContent = left > 0 ? `Enviar de novo (${left} s)` : 'Enviar de novo';
    if (left-- <= 0) { clearInterval(cooldown); $('resend').disabled = false; }
  };
  tick();
  cooldown = setInterval(tick, 1000);
}

$('phone-form').onsubmit = e => { e.preventDefault(); void sendCode(); };
$('resend').onclick = async () => {
  try { await post('/code', {phone, name: $('who').value}); say('code-message', 'Enviamos um novo código.', false); $('code').value = ''; $('code').focus(); lockResend(); }
  catch (e) { say('code-message', e.message); }
};
$('change-number').onclick = () => { clearInterval(cooldown); $('code-form').hidden = true; $('phone-form').hidden = false; $('phone').focus(); };
$('code-form').onsubmit = async e => {
  e.preventDefault();
  const code = $('code').value.trim();
  if (!/^\d{6}$/.test(code)) { say('code-message', 'Digite os 6 números do código.'); $('code').focus(); return; }
  $('confirm-code').disabled = true;
  say('code-message', 'Confirmando…', false);
  try {
    await post('/session', {phone, name: $('who').value, code});
    location.assign(target());
  } catch (err) {
    say('code-message', err.message);
    if (err.code === 'CODE_LOCKED') $('code').value = '';
    $('confirm-code').disabled = false;
  }
};

// ---- the shop's own view: photo, category and highlight, in draft until published ----
// The same page, for the owner's session: nothing is trusted from here, the panel's
// routes check who is asking. A visitor never gets past the first request.
let preview = false;
let owner = null; // {photos, types (draft, by id), revision, unpublished, categories}

const photoOf = p => {
  if (!owner || preview) return p.photoUrl || '';
  const st = owner.photos[p.id];
  return st ? st.url || '' : '';
};
const draftOf = p => {
  if (!owner || preview) return false;
  const t = owner.types[p.id], st = owner.photos[p.id];
  if (st?.draft) return true;
  if (!t) return false;
  return (t.category || '') !== (p.category || '') || !!t.featured !== (shop.featured || []).some(f => f.id === p.id);
};
const draftBadge = p => draftOf(p) ? el('span', {className: 'sf-draft', textContent: 'Rascunho'}) : null;
const editButton = p => !preview && owner && owner.types[p.id]
  ? el('button', {type: 'button', className: 'sf-btn sf-edit-btn', textContent: 'Editar', 'aria-label': `Editar ${p.name}: foto, categoria e destaque`, onclick: () => openEdit(p)})
  : null;

async function shopApi(method, path, body, raw) {
  const res = await fetch('/api/v1/shop' + path, {method, headers: body && !raw ? {'Content-Type': 'application/json'} : {}, body: body && !raw ? JSON.stringify(body) : body});
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw Object.assign(new Error(data?.errors?.map(x => x.message).join(' ') || data?.title || 'Não foi possível salvar.'), {status: res.status});
  return data;
}

async function refreshOwner() {
  const [edit, cat] = await Promise.all([shopApi('GET', '/storefront-edit'), shopApi('GET', '/catalog')]);
  const types = Object.fromEntries((cat.draft.document.productTypes || []).map(t => [t.id, t]));
  owner = {photos: edit.photos || {}, types, revision: cat.draft.revision, unpublished: cat.unpublished, doc: cat.draft.document,
    categories: [...new Set(Object.values(types).map(t => t.category).filter(Boolean))]};
  renderOwner();
}

function renderOwner() {
  $('organize').hidden = preview || owner.doc.productTypes.filter(t => t.active && t.featured).length < 2;
  $('preview').textContent = preview ? 'Voltar à edição' : 'Ver como cliente';
  if (preview) {
    $('owner-publish').hidden = true;
    $('owner-text').textContent = 'Versão publicada · Rascunhos ocultos';
    return;
  }
  const pending = owner.unpublished || Object.values(owner.photos).some(s => s.draft);
  $('owner-publish').hidden = !pending;
  $('owner-text').innerHTML = '';
  $('owner-text').append(el('strong', {textContent: 'Você está vendo a loja como dona. '}),
    pending ? 'Há alterações em rascunho que os clientes ainda não veem.' : 'Use “Editar” em cada produto: foto, categoria e destaque ficam em rascunho até você publicar.');
}

// Keep non-featured slots fixed and save against the revision opened by the editor.
function openOrganizer() {
  const {revision} = owner;
  const doc = structuredClone(owner.doc);
  const active = t => t.active && t.featured;
  const rows = doc.productTypes.filter(active);
  const list = $('arrange-list'), save = $('arrange-save'), dialog = $('arrange');
  let drag = null;
  function move(from, to) {
    if (save.disabled || from === null || from === to || to < 0 || to >= rows.length) return;
    rows.splice(to, 0, rows.splice(from, 1)[0]);
    render();
    list.children[to].focus();
  }
  function render() {
    list.replaceChildren(...rows.map((t, i) => {
      const arrow = (delta, text, label) => el('button', {type: 'button', className: 'sf-btn',
        disabled: !rows[i + delta], textContent: text, 'aria-label': label + t.name, onclick: () => move(i, i + delta)});
      return el('li', {draggable: true, tabIndex: -1,
        ondragstart: e => { drag = i; e.dataTransfer.setData('text/plain', String(i)); },
        ondragend: () => { drag = null; },
        ondragover: e => e.preventDefault(),
        ondrop: e => { e.preventDefault(); move(drag, i); drag = null; }},
        el('span', {textContent: (i + 1) + '. ' + t.name}), arrow(-1, '↑', 'Subir '), arrow(1, '↓', 'Descer '));
    }));
  }
  say('arrange-message', '');
  render();
  $('arrange-cancel').onclick = () => dialog.close();
  dialog.oncancel = e => { if (save.disabled) e.preventDefault(); };
  save.onclick = async () => {
    save.disabled = $('arrange-cancel').disabled = true;
    let index = 0;
    doc.productTypes = doc.productTypes.map(t => active(t) ? rows[index++] : t);
    try {
      await shopApi('PUT', '/catalog', {revision, document: doc});
      await refreshOwner();
      dialog.close();
      repaint();
      say('owner-message', 'Ordem salva em rascunho. O banner muda após a publicação.', false);
    } catch (err) { say('arrange-message', err.message); }
    finally { save.disabled = $('arrange-cancel').disabled = false; }
  };
  dialog.showModal();
}

async function ownerMode() {
  try {
    const res = await fetch('/api/v1/shop/storefront-edit', {headers: {Accept: 'application/json'}});
    if (!res.ok || (await res.json()).slug !== shop.slug) return;
    await refreshOwner();
  } catch { owner = null; return; }
  $('owner').hidden = false;
  $('organize').onclick = openOrganizer;
  $('preview').onclick = () => {
    preview = !preview;
    renderOwner();
    repaint();
  };
  $('owner-publish').onclick = async () => {
    $('owner-publish').disabled = true;
    say('owner-message', 'Publicando…', false);
    try {
      await shopApi('POST', '/catalog/publish', {revision: owner.revision});
      location.reload();
    } catch (e) {
      say('owner-message', e.status === 422 ? `${e.message} Ajuste em Catálogo e preços e publique por lá.` : e.message);
      $('owner-publish').disabled = false;
    }
  };
}

const editing = {product: null};
function openEdit(p) {
  editing.product = p;
  const t = owner.types[p.id];
  $('edit-title').textContent = p.name;
  $('edit-category').value = t.category || '';
  $('edit-featured').checked = !!t.featured;
  $('edit-categories').replaceChildren(...owner.categories.map(c => el('option', {value: c})));
  say('edit-message', '');
  editPhoto();
  updateHighlights();
  $('edit').showModal();
}

function updateHighlights() {
  const selected = owner.doc.productTypes.filter(t => t.active &&
    (t.id === editing.product.id ? $('edit-featured').checked : t.featured));
  const names = selected.slice(0, 3).map(t => t.name).join(' · ');
  const extra = selected.length - 3;
  $('edit-hint').textContent = (names ? 'Destaques após publicar: ' + names : 'Nenhum destaque selecionado.') +
    (extra > 0 ? ' Apenas os 3 primeiros aparecem. Fora da vitrine de destaques: ' + extra + '.' : '');
}
$('edit-featured').onchange = updateHighlights;
function editPhoto() {
  const p = editing.product, st = owner.photos[p.id];
  const slot = $('edit-preview-slot');
  slot.replaceChildren();
  slot.style.display = 'contents';
  const box = photo(p, true);
  slot.append(box);
  $('edit-remove').hidden = !st?.url;
}
$('edit-file').onchange = async () => {
  const file = $('edit-file').files[0], p = editing.product;
  if (!file) return;
  say('edit-message', 'Enviando a foto…', false);
  try {
    await shopApi('PUT', `/products/${p.id}/photo`, file, true);
    await refreshOwner();
    say('edit-message', 'Foto salva em rascunho.', false);
    editPhoto();
    repaint();
  } catch (e) { say('edit-message', e.message); }
  $('edit-file').value = '';
};
$('edit-remove').onclick = async () => {
  const p = editing.product;
  try {
    await shopApi('DELETE', `/products/${p.id}/photo`);
    await refreshOwner();
    say('edit-message', 'Foto retirada em rascunho.', false);
    editPhoto();
    repaint();
  } catch (e) { say('edit-message', e.message); }
};
$('edit-form').onsubmit = async e => {
  e.preventDefault();
  const p = editing.product;
  $('edit-save').disabled = true;
  try {
    const doc = structuredClone(owner.doc);
    const t = doc.productTypes.find(x => x.id === p.id);
    t.category = $('edit-category').value.trim();
    t.featured = $('edit-featured').checked;
    await shopApi('PUT', '/catalog', {revision: owner.revision, document: doc});
    await refreshOwner();
    $('edit').close();
    repaint();
  } catch (err) { say('edit-message', err.message); }
  $('edit-save').disabled = false;
};
// What is on the page is what customers see, with "Rascunho" on what differs.
function repaint() {
  featured();
  if (items.length) paintGrid(0);
}

void start();
