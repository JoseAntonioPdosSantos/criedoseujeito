'use strict';
// The shop's public page (Mosaic 2.0). The address names the shop; the server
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
// The templates arrange this one page (decision 0056); anything else is shown as the classic one.
const TEMPLATES = ['classic', 'atelier', 'gallery', 'essential', 'studio'];
// The shop's staff may ask for the brand draft, in the panel's preview; the server decides who may.
const askedDraft = new URLSearchParams(location.search).get('previa') === 'rascunho';
const askedTemplate = new URLSearchParams(location.search).get('vitrine');
const brl = cents => (cents / 100).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});
const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const el = (tag, props = {}, ...kids) => {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) { if (k.includes('-')) node.setAttribute(k, v); else if (k === 'dataset') Object.assign(node.dataset, v); else node[k] = v; }
  node.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false));
  return node;
};
const initialsOf = name => { const w = name.split(/\s+/).filter(Boolean); return ((w[0]?.[0] ?? '?') + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase(); };
const NS = 'http://www.w3.org/2000/svg';
const ICONS = {
  picture: '<path d="M5 5h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm-1 11 5-5 4 4 3-3 4 4M15 9h.01" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  pencil: '<path d="M4 20h4L19 9l-4-4L4 16v4Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  arrow: '<path d="M5 12h14m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
};
const icon = (name, size = 18) => {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', size); s.setAttribute('height', size);
  s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
  s.innerHTML = ICONS[name];
  return s;
};
const letterOf = name => (name.trim()[0] || '?').toUpperCase();

// ---- colour: the text on a surface must be readable, whatever the shop chose ----
const lum = hex => {
  const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

let shop, entered = false, chosen = '', tpl = 'classic', preview = false;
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
  const p = query();
  if (preview) { p.set('previa', 'rascunho'); if (askedTemplate) p.set('vitrine', askedTemplate); }
  const qs = p.toString();
  history[replace ? 'replaceState' : 'pushState'](null, '', location.pathname + (qs ? `?${qs}` : ''));
};
const isHome = () => !state.q && !state.cat && !state.sort && !state.min && !state.max;

// A test link brings its secret after the #: it is traded for a cookie and leaves the address (decision 0055).
async function testLink() {
  const token = location.hash.startsWith('#teste=') && location.hash.slice(7);
  if (!token) return;
  history.replaceState(null, '', location.pathname + location.search);
  try {
    await fetch(`${api}/test-access`, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({token})});
  } catch { /* without it the shop looks as it does to anyone */ }
}

async function start() {
  await testLink();
  let res;
  try {
    res = await fetch(api + (askedDraft ? '?previa=rascunho' : ''), {headers: {Accept: 'application/json'}});
    if (res.status === 404) { document.title = 'Loja não encontrada · Crie do Seu Jeito'; show('missing'); return; }
    if (!res.ok) throw new Error(String(res.status));
    shop = await res.json();
  } catch {
    $('loading').textContent = res?.status === 429 ? 'Muitas consultas. Tente de novo em alguns minutos.' : 'Não foi possível carregar. Confira a internet e tente de novo.';
    return;
  }
  preview = shop.draftPreview === true;
  template();
  theme();
  header();
  if (!preview) try {
    const me = await fetch('/api/v1/public/me', {headers: {Accept: 'application/json'}});
    if (me.ok) entered = (await me.json()).slug === slug;
  } catch { /* browsing does not need it */ }
  notice();
  footer();
  hero();
  if (preview) previewOnly(); else await ownerMode();
  fromUrl();
  sync();
  show('shop');
  await load(true);
  comeBack();
  handedOver();
}

// A product chosen in the search between shops (/encontre) arrives in the address. It goes the same way as pressing
// it here. Who has not identified themselves yet may do it in another tab, so the choice is also noted for the
// page that the link opens: only the product's id, for half an hour.
function handedOver() {
  const id = new URLSearchParams(location.search).get('produto') || '';
  if (preview || !/^[a-z0-9-]{1,40}$/.test(id)) return;
  commit(true); // out of the address, so that coming back does not ask again
  if (!orderable()) return;
  if (!entered) try { localStorage.setItem(`mc_escolha:${slug}`, JSON.stringify({value: id, at: Date.now()})); } catch { /* private mode */ }
  // Without the shop's WhatsApp connected the way on is a conversation, which only a press may open.
  if (shop.online) order(id);
}

// Which layout: the server's, or in the preview the one being tried.
function template() {
  const wanted = preview && TEMPLATES.includes(askedTemplate) ? askedTemplate : shop.template;
  tpl = TEMPLATES.includes(wanted) ? wanted : 'classic';
  document.body.dataset.tpl = tpl;
  // A dense list shows the products before the highlights.
  if (tpl === 'essential') $('main').insertBefore($('featured'), $('reputacao'));
}

// The preview only looks: nothing is ordered, written or sent, and no link leaves the page.
function previewOnly() {
  const n = $('preview-note');
  n.textContent = 'Prévia do rascunho: nada é publicado, pedido ou enviado.';
  n.hidden = false;
  addEventListener('click', e => {
    const to = e.target.closest?.('a[target=_blank], #account, #bn-account, #rep-write, #complain-open, #follow-open, .sf-review button, .sf-made a, .sf-btn[href="/conta"]');
    if (!to) return;
    e.preventDefault();
    e.stopPropagation();
    previewSaid();
  }, true);
}
function previewSaid() {
  $('preview-note').textContent = 'Na prévia esta ação fica desligada: nada é pedido nem enviado.';
  scrollTo({top: 0});
}

function theme() {
  const b = shop.branding || {}, root = document.documentElement;
  if (b.revision > 0 && b.tokens) {
    for (const [key, value] of Object.entries(b.tokens)) if (KEYS.has(key) && HEX.test(value)) root.style.setProperty(key, value);
    if (HEX.test(b.tokens['--background'] || '')) document.querySelector('meta[name=theme-color]').setAttribute('content', b.tokens['--background']);
  }
  // A shop's colours may not read well together: the pairs this page paints are checked.
  const get = name => getComputedStyle(root).getPropertyValue(name).trim();
  for (const [bg, fg] of [['--primary-action', '--on-primary'], ['--accent', '--accent-foreground'], ['--surface', '--text-primary'], ['--surface-soft', '--text-primary'], ['--background', '--text-primary']]) {
    const [x, y] = [get(bg), get(fg)];
    if (HEX.test(x) && HEX.test(y) && ratio(x, y) < 4.5) root.style.setProperty(fg, ratio(x, '#FFFFFF') >= ratio(x, '#000000') ? '#FFFFFF' : '#000000');
  }
  const name = (b.displayName || shop.name || '').trim() || shop.name;
  document.title = `${name} · Encomendas`;
  $('name').textContent = name;
  $('initials').textContent = initialsOf(name);
  // The frame the shop chose for the logo, and whether its own name stays beside it.
  const shape = ['circle', 'rounded', 'wide', 'free'].includes(b.logoShape) ? b.logoShape : 'circle';
  document.querySelector('.sf-logo').dataset.forma = shape;
  const base = `/api/v1/public/shops/${slug}/branding/assets/`;
  if (typeof b.logoUrl === 'string' && b.logoUrl.startsWith(base) && !/[\s"'<>\\]|\.\./.test(b.logoUrl)) {
    const logo = $('logo');
    logo.onload = () => { logo.hidden = false; $('initials').hidden = true; $('name').classList.toggle('so-leitor', !!b.logoHideName); };
    logo.onerror = () => { logo.hidden = true; $('initials').hidden = false; $('name').classList.remove('so-leitor'); };
    logo.src = b.logoUrl;
  }
}

const orderable = () => !shop.testView && shop.open && (shop.online || !!shop.whatsappUrl);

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
  // The shop froze (decision 0047): said at the top of the page, and nothing new is ordered.
  if (shop.paused && !document.querySelector('.faixa-loja')) {
    const band = el('div', {className: 'faixa-loja', textContent: shop.paused});
    band.setAttribute('role', 'status');
    document.body.prepend(band);
  }
  if (shop.testView) {
    document.body.classList.add('vendo-teste');
    n.textContent = 'Link de teste: esta loja ainda não está publicada. Dá para olhar os produtos, mas não para pedir.';
    n.hidden = false;
    return;
  }
  if (!shop.open || shop.productCount === 0) { n.textContent = 'A loja está preparando o cardápio. Volte em breve.'; n.hidden = false; }
  else if (!orderable()) { n.textContent = 'Esta loja ainda não divulgou um WhatsApp para pedidos. Você pode ver os produtos, mas ainda não dá para pedir por aqui.'; n.hidden = false; }
}

function intro() {
  const about = (shop.about || '').trim();
  // A template always has a title: what the shop says about itself when it fits one, else its name.
  const titled = tpl !== 'classic';
  const lead = titled && (!about || about.length > 90) ? $('name').textContent : about;
  $('lead').textContent = lead;
  $('lead').hidden = !lead;
  $('lead').classList.toggle('long', !titled && about.length > 110);
  $('intro-about').textContent = titled && lead !== about ? about : '';
  $('intro-about').hidden = !titled || lead === about || !about;
  if (shop.city) { $('eyebrow').textContent = shop.city; $('eyebrow').hidden = false; }
  if (shop.whatsappUrl) { $('intro-whatsapp').href = shop.whatsappUrl; $('intro-whatsapp').hidden = false; }
  if (shop.instagramUrl?.startsWith('https://www.instagram.com/')) { $('intro-instagram').href = shop.instagramUrl; $('intro-instagram').textContent = shop.instagramLabel || 'Instagram'; $('intro-instagram').hidden = false; }
  $('intro').hidden = !titled && !about && !shop.city && !shop.whatsappUrl && !shop.instagramUrl;
  for (const [key, text] of [['address', shop.address], ['pickup', shop.pickup], ['hours', shop.hours], ['payment', shop.payment]]) {
    $('info-' + key).hidden = !text;
    $('info-' + key).querySelector('dd').textContent = text || '';
  }
  $('foot-info').hidden = !(shop.address || shop.pickup || shop.hours || shop.payment);
  $('foot-name').textContent = $('name').textContent;
  $('foot-about').textContent = about && about.length <= 160 ? about : '';
}

function footer() {
  intro();
  if (shop.instagramUrl?.startsWith('https://www.instagram.com/')) { $('instagram').href = shop.instagramUrl; $('instagram').textContent = shop.instagramLabel || 'Instagram'; $('instagram').hidden = false; }
  if (shop.whatsappUrl) { $('whatsapp').href = shop.whatsappUrl; $('whatsapp').hidden = false; }
}

// ---- the top of a template: a picture of the shop's own, the builder and the catalogue ----
const ownPhoto = url => typeof url === 'string' && url.startsWith(`/api/v1/public/shops/${slug}/products/`);

function hero() {
  if (tpl === 'classic') return;
  const builders = shop.builders || [];
  const canBuild = builders.length > 0 && orderable() && (!shop.paused || entered);
  const build = $('hero-build'), browse = $('hero-browse');
  $('hero-actions').hidden = !canBuild && !shop.productCount;
  build.hidden = !canBuild;
  // "bolo" is only said of a cake; a shop of anything else is not a bakery.
  build.textContent = !shop.online ? 'Pedir pelo WhatsApp' : builders.every(b => b.cake) ? 'Montar meu bolo' : 'Começar minha criação';
  build.onclick = () => {
    if (builders.length === 1 || !shop.online) { order(builders[0].id); return; }
    $('choose-list').replaceChildren(...builders.map(b => el('li', {}, el('button', {type: 'button', className: 'sf-btn', textContent: b.name, onclick: () => { $('choose').close(); order(b.id); }}))));
    $('choose').showModal();
  };
  browse.hidden = !shop.productCount;
  browse.classList.toggle('sf-primary', !canBuild);
  browse.onclick = () => $('catalogo').scrollIntoView({block: 'start'});
  if (tpl === 'studio' && canBuild && shop.online && $('intro-about').hidden && $('lead').textContent === $('name').textContent) {
    $('intro-about').textContent = 'Escolha cada detalhe, acompanhe a prévia e envie o pedido.';
    $('intro-about').hidden = false;
  }
  heroArt(canBuild ? builders : []);
}

// The essential template has no picture; the others show a photo the shop sent. Only the studio stands a
// drawing in for it, said to be an illustration.
function heroArt(builders) {
  const art = $('hero-art');
  if (tpl === 'essential') return;
  const studio = tpl === 'studio';
  let url = studio ? builders.map(b => b.photoUrl).find(ownPhoto) : '';
  let drawing = '';
  if (!url && studio) drawing = builders.map(b => b.drawing || (b.cake ? 'cake' : '')).find(d => /^[a-z0-9-]+$/.test(d)) || '';
  if (!url && !drawing && ownPhoto(shop.heroPhotoUrl)) url = shop.heroPhotoUrl;
  if (!url && !drawing) return;
  const img = el('img', {alt: '', decoding: 'async', width: 800, height: 600, onerror: () => { art.hidden = true; $('intro').classList.remove('with-art'); }});
  img.fetchPriority = 'high';
  img.src = url || `/assets/desenhos/${drawing}.png`;
  art.classList.toggle('drawing', !url);
  art.replaceChildren(img, ...(url ? [] : [el('figcaption', {textContent: 'Ilustração'})]));
  art.hidden = false;
  $('intro').classList.add('with-art');
}

// ---- back from the builder to where the person was ----
const WHERE = 'mc_vitrine';
function leaveForBuilder() {
  try { sessionStorage.setItem(WHERE, JSON.stringify({url: location.pathname + location.search, y: Math.round(scrollY)})); } catch { /* private mode */ }
}
function comeBack() {
  try {
    const was = JSON.parse(sessionStorage.getItem(WHERE) || 'null');
    if (!was || was.url !== location.pathname + location.search) return;
    sessionStorage.removeItem(WHERE);
    if (Number.isFinite(was.y)) scrollTo({top: was.y});
  } catch { /* nothing to restore */ }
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
  document.body.classList.toggle('sf-searching', !isHome()); // the picture gives way to the results
  featured();
  tools();
}

function featured() {
  const list = isHome() ? (shop.featured || []) : [];
  $('featured').hidden = list.length === 0;
  const m = $('mosaic');
  m.dataset.n = String(list.length);
  m.replaceChildren(...list.map((p, i) => featuredTile(p, i)));
}

function featuredTile(p, i) {
  const main = i === 0;
  const body = el('div', {className: 'body'},
    p.category ? el('span', {className: 'eyebrow', textContent: p.category}) : null,
    el('h3', {textContent: p.name}),
    p.summary ? el('p', {className: 'about', textContent: p.summary}) : null,
    priceLine(p),
    ratingOf(p),
    cta(p));
  const hit = el('div', {className: 'photo sf-hit', onclick: () => go(p)}, photo(p, main), draftBadge(p), editButton(p));
  return el('article', {className: `sf-tile-f ${main ? 'main' : 'plain'}`}, hit, body);
}

function tools() {
  const sorts = [['', 'Ordem da loja'], ['nome', 'Nome (A–Z)'], ...(shop.price ? [['menor-preco', 'Menor preço'], ['maior-preco', 'Maior preço']] : [])];
  const select = $('sort');
  select.replaceChildren(...sorts.map(([v, t]) => el('option', {value: v, textContent: t})));
  select.value = state.sort;
  select.onchange = () => { state.sort = select.value; commit(); sync(); void load(true); };
  $('filters-open').hidden = !shop.price;
  const active = (state.min || state.max) ? 1 : 0;
  $('filters-badge').hidden = !active;
  $('filters-badge').textContent = String(active);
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

function paintGrid(before) {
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
  const fallback = () => box.replaceChildren(el('span', {className: 'ph', 'aria-hidden': 'true'}, icon('picture', 44)));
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
  ? el('p', {className: 'price'}, el('small', {textContent: 'Preço base '}), brl(p.baseCents))
  : el('p', {className: 'price none', textContent: p.onRequest ? 'Valor combinado no pedido' : 'Preço conforme suas escolhas'});

// "Personalizar" while ordering by code works; a conversation when the shop's WhatsApp is off.
const label = () => shop.online ? 'Personalizar' : 'Pedir pelo WhatsApp';
function cta(p, primary = true) {
  if (!orderable()) return null;
  return el('button', {type: 'button', className: `sf-go ${primary ? 'sf-cta' : ''}`, 'aria-label': `${label()}: ${p.name}`, onclick: e => { e.stopPropagation(); go(p); }}, label(), icon('arrow', 16));
}

function tile(p) {
  const hit = el('div', {className: 'photo sf-hit', onclick: () => go(p)}, photo(p, false), draftBadge(p), editButton(p));
  const title = el('h3', {className: 'sf-hit', textContent: p.name, title: p.name, onclick: () => go(p)});
  const info = el('div', {className: 'info'},
    p.category ? el('span', {className: 'sf-cat-tag', textContent: p.category}) : null,
    title,
    p.summary ? el('p', {className: 'about', textContent: p.summary}) : null,
    el('div', {className: 'foot'}, priceLine(p), ratingOf(p), cta(p)));
  return el('li', {className: 'sf-tile'}, hit, info);
}

const go = p => order(p.id);
// The stars of a product, filled in by avaliacoes.js.
let ratingOf = () => null;

// ---- filters ----
const dialog = $('filters');
const toCents = text => { const t = text.trim().replace(/\./g, '').replace(',', '.'); if (!t) return 0; const n = Number(t); return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : NaN; };
const toText = cents => cents ? (cents / 100).toFixed(2).replace('.', ',') : '';
const presets = () => {
  if (!shop.price || shop.price.maxCents <= shop.price.minCents) return [];
  const {minCents: lo, maxCents: hi} = shop.price;
  const step = Math.max(500, Math.round((hi - lo) / 3 / 500) * 500);
  const a = Math.round((lo + step) / 500) * 500, b = Math.round((lo + 2 * step) / 500) * 500;
  const out = [[0, a, `Até ${brl(a)}`]];
  if (b > a && b < hi) out.push([a, b, `${brl(a)} a ${brl(b)}`], [b, 0, `Acima de ${brl(b)}`]);
  else out.push([a, 0, `Acima de ${brl(a)}`]);
  return out;
};
$('filters-open').onclick = () => {
  $('price-presets').replaceChildren(...presets().map(([min, max, text]) => el('button', {type: 'button', className: 'sf-preset', textContent: text,
    'aria-pressed': String(state.min === min && state.max === max),
    onclick: e => { $('price-min').value = toText(min); $('price-max').value = toText(max); for (const b of $('price-presets').children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); }})));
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
  if (preview) { previewSaid(); return; }
  chosen = productId || '';
  // With a session, the page of the link still shows the orders already made; it refuses new ones.
  if (shop.paused && !entered) { document.querySelector('.faixa-loja')?.scrollIntoView({block: 'start'}); return; }
  if (!shop.online) { if (shop.whatsappUrl) window.open(shop.whatsappUrl, '_blank', 'noopener'); return; }
  if (entered) { leaveForBuilder(); location.assign(target()); return; }
  $('wa-help').hidden = true;
  say('phone-message', '');
  // With the platform's number connected the visitor writes to it; without it, the shop sends the code.
  waysIn(!!shop.direct);
  verify.showModal();
  $(shop.direct ? 'direct-code' : 'phone').focus();
}

function waysIn(direct) {
  Prova.stop();
  $('direct').hidden = !direct;
  $('phone-form').hidden = direct; $('code-form').hidden = true;
  $('direct-code').hidden = false; $('direct-code').textContent = 'Mostrar o código';
  say('direct-message', '');
  verify.setAttribute('aria-labelledby', direct ? 'direct-title' : 'verify-title');
}
$('direct-other').onclick = () => { waysIn(false); $('phone').focus(); };
verify.addEventListener('close', () => Prova.stop());
$('direct-code').onclick = async () => {
  $('direct-code').disabled = true;
  say('direct-message', '');
  try {
    const offer = await post('/proof', {});
    $('direct-code').hidden = true;
    Prova.show($('direct-proof'), offer, {
      buttonClass: 'sf-btn', primaryClass: 'sf-btn sf-primary',
      state: async () => (await fetch(`${api}/proof`)).json(),
      done: async () => {
        await post('/proof/session', {name: $('direct-who').value});
        leaveForBuilder();
        location.assign(target());
      },
    });
  } catch (e) { say('direct-message', e.message); }
  $('direct-code').disabled = false;
};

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
    leaveForBuilder();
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
let owner = null; // {photos, types (draft, by id), revision, unpublished, categories}

const photoOf = p => {
  if (!owner) return p.photoUrl || '';
  const st = owner.photos[p.id];
  return st ? st.url || '' : '';
};
const draftOf = p => {
  if (!owner) return false;
  const t = owner.types[p.id], st = owner.photos[p.id];
  if (st?.draft) return true;
  if (!t) return false;
  return (t.category || '') !== (p.category || '') || owner.featuredIds.has(p.id) !== (shop.featured || []).some(f => f.id === p.id);
};
const draftBadge = p => draftOf(p) ? el('span', {className: 'sf-draft', textContent: 'Rascunho'}) : null;
const editButton = p => owner && owner.types[p.id]
  ? el('button', {type: 'button', className: 'sf-edit-btn', 'aria-label': `Editar ${p.name}: foto, categoria e destaque`, title: 'Editar', onclick: e => { e.stopPropagation(); openEdit(p); }}, icon('pencil', 18))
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
  // The page shows at most three highlights, by the shop's order: that is what the draft would show.
  owner.featuredIds = new Set(Object.values(types).filter(t => t.featured && t.active).sort((x, y) => x.position - y.position).slice(0, 3).map(t => t.id));
  const pending = cat.unpublished || Object.values(owner.photos).some(s => s.draft);
  $('owner-publish').hidden = !pending;
  const n = (cat.changes || []).reduce((sum, c) => sum + Math.max(1, (c.ids || []).length), 0) + Object.values(owner.photos).filter(x => x.draft).length;
  $('owner-text').textContent = !pending ? 'Tudo publicado.' : n > 0 ? `${n} ${n === 1 ? 'alteração' : 'alterações'} em rascunho.` : 'Alterações em rascunho.';
}

async function ownerMode() {
  try {
    const res = await fetch('/api/v1/shop/storefront-edit', {headers: {Accept: 'application/json'}});
    if (!res.ok || (await res.json()).slug !== shop.slug) return;
    await refreshOwner();
  } catch { owner = null; return; }
  $('owner').hidden = false;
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
  const count = Object.values(owner.types).filter(x => x.featured && x.active).length;
  $('edit-hint').textContent = `Aparecem até 3 destaques na loja, na ordem dos produtos. Hoje há ${count} marcado${count === 1 ? '' : 's'}.`;
  $('edit').showModal();
}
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
