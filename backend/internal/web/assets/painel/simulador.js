'use strict';
// "Ver como cliente": the customer's own page in frames of the size of each
// screen. The page inside answers to the width of its frame; the scale only
// makes the frame fit the room there is.
const $ = id => document.getElementById(id);
function say(text, error) {
  $('message').textContent = text;
  $('message').classList.toggle('error', !!error);
}

const PRESETS = {mobile: [390, 844], tablet: [768, 1024], desktop: [1440, 900]};
const NAMES = {mobile: 'Celular', tablet: 'Tablet', desktop: 'Computador'};
const STEPS = [.25, .33, .5, .67, .75, .9, 1, 1.25, 1.5, 2];
const COMPARE_FROM = 1200; // width of the working area, not of the window
const NARROW = 900;
const ENLARGE = 1.25; // how much a small screen may grow to use the room

const store = {
  get(key) { try { return JSON.parse(localStorage.getItem('estudio.' + key)); } catch { return null; } },
  set(key, value) { try { localStorage.setItem('estudio.' + key, JSON.stringify(value)); } catch { /* private mode */ } },
};
const studio = $('studio'), main = $('screen'), side = $('screen-side');
const panes = {main: $('pane-main'), side: $('pane-side')};

let wanted = store.get('mode'); // what the shop chose; the room may not allow it now
let split = Number(store.get('split')) || 0; // share of the phone beside the computer; 0 is automatic
let custom = {}, turned = {}, zoom = 0; // zoom 0 fits the room
let address = '', shown = 1, sideAsked = 0;

const canCompare = () => studio.clientWidth >= COMPARE_FROM;
function mode() {
  if (!wanted) return canCompare() ? 'compare' : 'mobile';
  return wanted === 'compare' && !canCompare() ? 'mobile' : wanted;
}
// The screen whose size and orientation the tools change.
const adjusted = () => (mode() === 'compare' ? 'mobile' : mode());

function size(kind) {
  const [w, h] = custom[kind] || PRESETS[kind];
  return turned[kind] ? [h, w] : [w, h];
}

// Lays one device in its pane and says what is being shown.
function place(pane, frame, kind, caption) {
  const stage = pane.querySelector('.stage'), device = pane.querySelector('.device');
  const edge = kind === 'mobile' ? 12 : 2; // both sides of the frame drawn around it
  const room = [stage.offsetWidth - edge - 4, stage.offsetHeight - edge - 4];
  if (room[0] < 40 || room[1] < 40) return;
  let [w, h] = size(kind), scale;
  if (kind === 'desktop' && !custom.desktop && !turned.desktop) {
    // A computer's window takes all the room: the screen grows, nothing is stretched.
    scale = Math.min(1, room[0] / w, room[1] / h);
    w = Math.round(room[0] / scale);
    h = Math.round(room[1] / scale);
  } else scale = Math.min(kind === 'desktop' ? 1 : ENLARGE, room[0] / w, room[1] / h);
  if (zoom) scale = zoom;
  frame.style.width = `${w}px`;
  frame.style.height = `${h}px`;
  frame.style.transform = `scale(${scale})`;
  device.style.width = `${Math.floor(w * scale)}px`;
  device.style.height = `${Math.floor(h * scale)}px`;
  device.dataset.kind = kind;
  caption.textContent = `${NAMES[kind]} · ${w} × ${h} · ${Math.round(scale * 100)}%`;
  return {w, h, scale};
}

function layout() {
  if ($('panel').hidden) return;
  const now = mode(), comparing = now === 'compare';
  studio.classList.toggle('narrow', studio.clientWidth < NARROW);
  $('more').hidden = studio.clientWidth >= NARROW;
  for (const radio of document.querySelectorAll('input[name=mode]')) {
    radio.checked = radio.value === now;
    if (radio.value === 'compare') {
      radio.disabled = !canCompare();
      radio.parentElement.title = radio.disabled ? 'Precisa de uma tela mais larga' : '';
    }
  }
  panes.side.hidden = !comparing;
  $('split-field').hidden = !comparing;
  const workspace = $('workspace');
  workspace.classList.toggle('compare', comparing);
  if (comparing) {
    // By default the phone takes what it needs to fill the height, and the computer the rest.
    const height = panes.main.querySelector('.stage').offsetHeight || workspace.clientHeight;
    const [w, h] = size('mobile');
    const automatic = Math.min(workspace.clientWidth * .4, Math.max(260, height * w / h + 32));
    workspace.style.setProperty('--side', split ? `${split}%` : `${Math.round(automatic)}px`);
    if (!split) $('split').value = String(Math.round(automatic / workspace.clientWidth * 100));
    else $('split').value = String(split);
    loadSide();
  } else if (side.dataset.loaded) {
    // Out of sight, out of memory.
    delete side.dataset.loaded;
    sideAsked++;
    side.src = 'about:blank';
  }
  const first = place(panes.main, main, comparing ? 'desktop' : now, $('caption-main'));
  if (comparing) place(panes.side, side, 'mobile', $('caption-side'));
  if (!first) return;
  shown = first.scale;
  $('zoom').textContent = `${Math.round(shown * 100)}%`;
  $('fit').setAttribute('aria-pressed', String(!zoom));
  const kind = adjusted(), [w, h] = size(kind);
  if (document.activeElement !== $('width')) $('width').value = w;
  if (document.activeElement !== $('height')) $('height').value = h;
  $('rotate').setAttribute('aria-pressed', String(!!turned[kind]));
  $('preset').hidden = !custom[kind] && !turned[kind];
}
let queued = 0;
const later = () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; layout(); }); };

// The same page the customer gets, on this address; a blank first makes it start over.
function open(frame, url) {
  frame.src = 'about:blank';
  setTimeout(() => { frame.src = url; }, 50);
}

// The second screen waits for the first to have the visit open, so the link is
// used once, and it starts with what was already chosen there.
function loadSide() {
  if (side.dataset.loaded || !address) return;
  side.dataset.loaded = '1';
  const mine = ++sideAsked, url = new URL(address);
  let tries = 0;
  const wait = () => {
    if (mine !== sideAsked) return;
    const ready = main.contentDocument?.querySelector('#home:not([hidden]),#app:not([hidden])');
    if (ready) return open(side, url.pathname);
    if (++tries > 50) return open(side, url.pathname + url.hash);
    setTimeout(wait, 100);
  };
  setTimeout(wait, 150);
}

async function load() {
  const res = await fetch('/api/v1/shop/preview', {method: 'POST'});
  if (res.status === 401) { location.href = '/painel'; return; }
  const data = await res.json();
  if (!res.ok) throw new Error(res.status === 403 ? 'Só a dona da loja pode abrir a prévia.' : data.title);
  address = data.url;
  const url = new URL(data.url);
  say('');
  delete side.dataset.loaded;
  sideAsked++;
  side.src = 'about:blank';
  open(main, url.pathname + url.hash);
  $('panel').hidden = false;
  layout();
}
const guard = fn => async () => { try { await fn(); } catch (e) { say(e.message, true); } };

$('reload').onclick = guard(load);
$('copy').onclick = guard(async () => {
  try {
    await navigator.clipboard.writeText(address);
    say('Link copiado. Abra no seu celular: é a mesma prévia.');
  } catch {
    say(`Copie o endereço: ${address}`);
  }
});

for (const radio of document.querySelectorAll('input[name=mode]')) {
  radio.onchange = () => { wanted = radio.value; zoom = 0; store.set('mode', wanted); layout(); };
}
$('zoom-in').onclick = () => { zoom = STEPS.find(s => s > shown + .005) || STEPS.at(-1); layout(); };
$('zoom-out').onclick = () => { zoom = [...STEPS].reverse().find(s => s < shown - .005) || STEPS[0]; layout(); };
$('fit').onclick = () => { zoom = 0; layout(); };
$('rotate').onclick = () => { turned[adjusted()] = !turned[adjusted()]; layout(); };
$('preset').onclick = () => { delete custom[adjusted()]; delete turned[adjusted()]; layout(); };
for (const id of ['width', 'height']) {
  $(id).onchange = () => {
    const w = Math.round(Number($('width').value)), h = Math.round(Number($('height').value));
    if (w >= 240 && w <= 3840 && h >= 320 && h <= 2400) {
      custom[adjusted()] = [w, h];
      turned[adjusted()] = false;
    }
    $(id).blur();
    layout();
  };
}
$('split').oninput = () => { split = Number($('split').value); store.set('split', split); layout(); };
$('more').onclick = () => {
  const open_ = $('extra').classList.toggle('open');
  $('more').setAttribute('aria-expanded', String(open_));
  later();
};

function menu(closed) {
  document.body.classList.toggle('nav-closed', closed);
  $('nav-toggle').setAttribute('aria-pressed', String(closed));
  $('nav-toggle').textContent = closed ? 'Mostrar menu' : 'Recolher menu';
}
menu(store.get('nav') === 'closed');
$('nav-toggle').onclick = () => {
  const closed = !document.body.classList.contains('nav-closed');
  store.set('nav', closed ? 'closed' : 'open');
  menu(closed);
  later();
};

$('full').hidden = !document.fullscreenEnabled;
$('full').onclick = guard(() => (document.fullscreenElement ? document.exitFullscreen() : studio.requestFullscreen()));
document.addEventListener('fullscreenchange', () => {
  const on = !!document.fullscreenElement;
  $('full').setAttribute('aria-pressed', String(on));
  const label = on ? 'Sair da tela cheia' : 'Tela cheia';
  $('full').setAttribute('aria-label', label);
  $('full').title = label;
  later();
});

const watcher = new ResizeObserver(later);
for (const node of [studio, $('workspace'), ...document.querySelectorAll('.stage')]) watcher.observe(node);
guard(load)();

// The test link (decision 0055): a temporary address for someone else to look at the private shop.
(() => {
  const el = id => document.getElementById(id);
  const tell = text => { el('test-status').textContent = text; };
  async function call(method, body) {
    const res = await fetch('/api/v1/shop/test-link', {method, headers: body ? {'Content-Type': 'application/json'} : {}, body: body && JSON.stringify(body)});
    const data = res.status === 204 ? null : await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.errors?.[0]?.message || data.title || 'Não foi possível. Tente de novo.');
    return data;
  }
  function draw(link) {
    const on = !!link?.expiresAt;
    el('test-cancel').hidden = !on;
    el('test-create').textContent = on ? 'Criar outro link' : 'Criar link de teste';
    tell(on ? `Há um link válido até ${Fuso.dateTime(link.expiresAt)}. Criar outro cancela o anterior.` : 'Nenhum link de teste ativo.');
    el('test-url-box').hidden = el('test-copy').hidden = !link?.url;
    el('test-url').value = link?.url || '';
  }
  const guarded = fn => async () => { try { await fn(); } catch (e) { tell(e.message); } };
  el('test-open').onclick = () => el('test-link').showModal();
  el('test-close').onclick = () => el('test-link').close();
  el('test-create').onclick = guarded(async () => draw(await call('POST', {days: Number(el('test-days').value)})));
  el('test-cancel').onclick = guarded(async () => { await call('DELETE'); draw(null); tell('Link cancelado: quem o tinha não vê mais a loja.'); });
  el('test-copy').onclick = guarded(async () => {
    try { await navigator.clipboard.writeText(el('test-url').value); tell('Endereço copiado.'); } catch { el('test-url').select(); tell('Selecione e copie o endereço.'); }
  });
  guarded(async () => draw(await call('GET')))();
})();
