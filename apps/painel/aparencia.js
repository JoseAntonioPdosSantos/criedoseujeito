'use strict';
// "Aparência e marca": o rascunho da identidade da loja, a prévia, a publicação
// e o histórico. As cores derivadas (texto, foco, bordas) vêm do servidor, a
// mesma conta que vale para os clientes; aqui nada vira CSS que não seja #RRGGBB.
const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false));
  return n;
};
const DEFAULTS = {primary: '#29132F', secondary: '#713453', accent: '#C58B68', background: '#FAF7F5'};
const COLORS = [
  ['primary', 'Cor principal', 'Textos, botões e menu. Precisa contrastar com o fundo.'],
  ['secondary', 'Cor secundária', 'Item ativo do menu e contorno de foco.'],
  ['accent', 'Cor de destaque', 'Detalhes e marcações. Nunca é a única pista de algo.'],
  ['background', 'Cor de fundo', 'Fica atrás de tudo; precisa ser clara.'],
];
const LOGO_PATH = '/assets/brand/logo.svg';
const STAFF_ASSETS = '/api/v1/shop/branding/assets/';

let revision = 0, cfg = null, published = null, current = null, history = [], findings = [], pairs = [], tokens = null;
let slug = '', defaultTemplate = 'classic';
let dirty = false, tab = 'adm', phone = false, timer = 0;

const say = (text, bad) => { const m = $('message'); m.textContent = text; m.className = 'message' + (bad ? ' error' : ''); };

async function api(method, path, body, raw) {
  const init = {method, headers: {}};
  if (raw) { init.headers['Content-Type'] = raw.type || 'application/octet-stream'; init.body = raw; }
  else if (body !== undefined) { init.headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(body); }
  const res = await fetch('/api/v1/shop/branding' + path, init);
  if (res.status === 401) { location.assign('/painel'); throw new Error('Entre novamente.'); }
  const data = res.status === 204 ? null : await res.json();
  if (!res.ok) {
    const err = new Error(data.errors?.[0]?.message || data.title);
    err.code = data.code; err.details = data.errors || [];
    throw err;
  }
  return data;
}
const guard = fn => async (...a) => { try { await fn(...a); } catch (e) { say(e.message, true); if (e.code === 'BRANDING_CHANGED') await load(); } };

function take(view) {
  revision = view.draft.revision;
  cfg = view.draft.config;
  published = view.published;
  current = view.current;
  history = view.history || [];
  findings = view.findings || [];
  slug = view.slug;
  defaultTemplate = view.defaultTemplate;
  dirty = false;
}

async function load() {
  take(await api('GET', ''));
  buildColors();
  fill();
  await check();
  await loadThemes();
}

// ---- temas: pontos de partida. Escolher copia só as quatro cores para o rascunho; nada fica vinculado ao tema.
let themes = [];
async function loadThemes() {
  try {
    const res = await fetch('/api/v1/shop/theme-templates');
    themes = res.ok ? (await res.json()).templates || [] : [];
  } catch { themes = []; }
  renderThemes();
}
const KEYS = ['primary', 'secondary', 'accent', 'background'];
const sameColors = (a, b) => KEYS.every(k => (a[k] || '').toUpperCase() === (b[k] || '').toUpperCase());
function themeCard(name, desc, colors, onPick, current) {
  const sw = el('div', {className: 'swatches', ariaHidden: 'true'}, ...swatch(colors));
  const pick = el('button', {type: 'button', textContent: current ? 'Em uso' : 'Usar este tema', disabled: current, ariaLabel: `${current ? 'Em uso' : 'Usar este tema'}: ${name}`});
  pick.onclick = onPick;
  const card = el('div', {className: 'theme-card'}, sw, el('div', {className: 'theme-meta'}, el('strong', {textContent: name}), desc ? el('small', {textContent: desc}) : null), pick);
  card.dataset.current = String(!!current);
  return card;
}
function renderThemes() {
  const box = $('theme-pick');
  const now = cfg.shared.colors;
  const none = KEYS.every(k => !now[k]);
  const cards = [themeCard('Padrão da plataforma', 'As cores da Crie do Seu Jeito.', DEFAULTS, () => applyColors(Object.fromEntries(KEYS.map(k => [k, '']))), none)];
  for (const t of themes) cards.push(themeCard(t.name, t.description, t.colors, () => applyColors(t.colors, t.name), !none && sameColors(now, t.colors)));
  box.replaceChildren(...cards);
}
function applyColors(colors, name) {
  for (const k of KEYS) cfg.shared.colors[k] = colors[k] || '';
  for (const k of KEYS) { $(`t-${k}`).value = cfg.shared.colors[k]; syncColor(k); }
  touch();
  say(name ? `Cores do tema ${name} aplicadas ao rascunho. Ajuste o que quiser; só vale para os clientes depois de publicar.` : 'Cores da plataforma aplicadas ao rascunho.');
}

// ---- form
function fill() {
  $('name').value = cfg.identity.displayName || '';
  for (const r of document.querySelectorAll('input[name=shape]')) r.checked = r.value === (cfg.identity.logoShape || 'circle');
  $('hide-name').checked = !!cfg.identity.logoHideName;
  for (const r of document.querySelectorAll('input[name=radius]')) r.checked = r.value === cfg.managementAppearance.radiusPreset;
  for (const r of document.querySelectorAll('input[name=density]')) r.checked = r.value === cfg.managementAppearance.density;
  for (const [key] of COLORS) syncColor(key);
  renderAssets();
}

function buildColors() {
  $('colors').replaceChildren(...COLORS.map(([key, label, help]) => {
    const picker = el('input', {type: 'color', id: `c-${key}`, ariaLabel: `${label}: seletor`});
    const text = el('input', {type: 'text', id: `t-${key}`, maxLength: 7, placeholder: DEFAULTS[key], autocomplete: 'off', spellcheck: false, ariaLabel: `${label} em hexadecimal`});
    const reset = el('button', {type: 'button', textContent: 'Usar a da plataforma', id: `r-${key}`});
    const note = el('span', {className: 'field-note', id: `n-${key}`, role: 'status'});
    picker.oninput = () => setColor(key, picker.value.toUpperCase());
    text.oninput = () => setColor(key, text.value.trim().toUpperCase(), true);
    reset.onclick = () => setColor(key, '');
    return el('div', {className: 'color'}, picker,
      el('div', {className: 'cname'}, label, el('small', {textContent: help})),
      el('div', {className: 'row2'}, text, reset, note));
  }));
}

function syncColor(key) {
  const v = cfg.shared.colors[key] || '';
  $(`c-${key}`).value = /^#[0-9A-F]{6}$/.test(v) ? v : DEFAULTS[key];
  if (document.activeElement !== $(`t-${key}`)) $(`t-${key}`).value = v;
  $(`r-${key}`).hidden = !v;
}

function setColor(key, value, typing) {
  cfg.shared.colors[key] = value;
  if (!typing) $(`t-${key}`).value = value;
  syncColor(key);
  touch();
}

$('name').oninput = () => { cfg.identity.displayName = $('name').value; touch(); };
for (const r of document.querySelectorAll('input[name=shape]')) r.onchange = () => { cfg.identity.logoShape = r.value; touch(); };
$('hide-name').onchange = () => { cfg.identity.logoHideName = $('hide-name').checked; touch(); };
for (const r of document.querySelectorAll('input[name=radius]')) r.onchange = () => { cfg.managementAppearance.radiusPreset = r.value; touch(); };
for (const r of document.querySelectorAll('input[name=density]')) r.onchange = () => { cfg.managementAppearance.density = r.value; touch(); };

function touch() {
  dirty = true;
  if (themes) renderThemes();
  renderState();
  renderPreview(); // the corners and the name move at once; the derived colours follow the server's answer
  clearTimeout(timer);
  timer = setTimeout(guard(check), 250);
}

// ---- images
function renderAssets() {
  for (const [kind, id, field] of [['logo', 'logo', 'logoAssetId'], ['icon', 'icon', 'iconAssetId']]) {
    const assetId = cfg.identity[field];
    const img = $(`${id}-img`);
    img.hidden = !assetId;
    if (assetId) img.src = window.Contexto.url(STAFF_ASSETS + assetId);
    $(`${id}-none`).hidden = !!assetId;
    $(`${id}-remove`).hidden = !assetId;
  }
}
for (const [kind, field] of [['logo', 'logoAssetId'], ['icon', 'iconAssetId']]) {
  $(`${kind}-file`).onchange = guard(async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const picture = await Foto.reduzir(file, {transparencia: true});
    if (picture.size > 5 << 20) throw new Error('A imagem é grande demais (máximo 5 MB).');
    const out = await api('POST', `/assets?kind=${kind}`, undefined, picture);
    cfg.identity[field] = out.assetId;
    renderAssets();
    touch();
    say('Imagem enviada. Ela só aparece para os clientes depois de publicar.');
  });
  $(`${kind}-remove`).onclick = () => { cfg.identity[field] = null; renderAssets(); touch(); };
}

// ---- checks and preview
async function check() {
  try {
    const out = await api('POST', '/validate', {config: cfg});
    findings = out.findings || [];
    tokens = out.tokens || null;
    pairs = out.pairs || [];
  } catch (e) {
    say(e.message, true);
  }
  renderState();
  renderFindings();
  renderPairs();
  renderPreview();
  renderCompare();
}

function noteOf(field) {
  const f = findings.filter(x => x.field === field);
  return f.map(x => (x.level === 'error' ? 'Erro: ' : 'Atenção: ') + x.message).join(' ');
}
function putNote(node, field) {
  const f = findings.filter(x => x.field === field);
  node.textContent = noteOf(field);
  node.className = 'field-note' + (f.some(x => x.level === 'error') ? ' err' : f.length ? ' warn' : '');
}
function renderFindings() {
  putNote($('note-name'), 'identity.displayName');
  putNote($('note-logo'), 'identity.logoAssetId');
  for (const [key] of COLORS) putNote($(`n-${key}`), `shared.colors.${key}`);
}
function renderPairs() {
  $('pairs').replaceChildren(...pairs.map(p => el('li', {className: p.ok ? 'ok' : 'low'},
    el('span', {textContent: p.label}), el('span', {textContent: `${String(p.ratio).replace('.', ',')} para 1 (mínimo ${String(p.min).replace('.', ',')})`}))));
}

const blocked = () => findings.some(f => f.level === 'error');
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function renderState() {
  const s = $('state');
  const unpublished = !published || !same(cfg, published.config);
  if (dirty) s.textContent = 'Alterações não salvas';
  else if (unpublished) s.textContent = published ? 'Rascunho salvo, ainda não publicado' : 'Nada publicado: usando as cores da plataforma';
  else s.textContent = `Publicado (versão ${published.version}), sem alterações`;
  s.className = 'badge' + (dirty || unpublished ? ' warn' : '');
  $('discard').hidden = !dirty;
  renderTemplates();
  $('publish').disabled = blocked() || (!dirty && !unpublished);
  $('publish').title = blocked() ? 'Corrija os erros marcados antes de publicar.' : '';
  renderHistory();
}

function renderTemplates() {
  window.ModelosVitrine.render({cfg, published, fallback: defaultTemplate, slug, tokens, dirty,
    pick: id => { cfg.storefrontTemplate = id; touch(); say('Modelo escolhido no rascunho. Veja a prévia; só vale para os clientes depois de publicar.'); }});
}

function effective(c) {
  const k = c.shared.colors;
  return {primary: k.primary || DEFAULTS.primary, secondary: k.secondary || DEFAULTS.secondary, accent: k.accent || DEFAULTS.accent, background: k.background || DEFAULTS.background};
}
function swatch(colors) {
  return ['primary', 'secondary', 'accent', 'background'].map(k => {
    const s = el('span', {title: k});
    s.style.setProperty('background', /^#[0-9A-Fa-f]{6}$/.test(colors[k]) ? colors[k] : DEFAULTS[k]);
    return s;
  });
}
function renderCompare() {
  $('cmp-now').replaceChildren(...swatch(current ? current.colors : DEFAULTS));
  $('cmp-draft').replaceChildren(...swatch(effective(cfg)));
}

function logoNode() {
  const id = cfg.identity.logoAssetId;
  const name = cfg.identity.displayName || 'Sua loja';
  if (id) {
    // The same drawing the real screens use: the logo in its frame, the name beside it.
    const frame = el('span', {className: 'logo-marca'}, el('img', {src: window.Contexto.url(STAFF_ASSETS + id), alt: ''}));
    frame.dataset.forma = cfg.identity.logoShape || 'circle';
    return el('span', {className: 'marca'}, frame, cfg.identity.logoHideName ? '' : el('span', {className: 'nome', textContent: name}));
  }
  const w = name.split(/\s+/).filter(Boolean);
  const ini = ((w[0] || '?')[0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase();
  return el('span', {className: 'marca'}, el('span', {className: 'iniciais', textContent: ini, ariaHidden: 'true'}), name);
}

function renderPreview() {
  const pv = $('pv');
  // Only tokens the server derived, only #RRGGBB: the same filter the real screens use.
  for (const p of [...pv.style]) if (p.startsWith('--')) pv.style.removeProperty(p);
  for (const [k, v] of Object.entries(tokens || {})) if (/^--[a-z-]+$/.test(k) && /^#[0-9A-Fa-f]{6}$/.test(v)) pv.style.setProperty(k, v);
  const r = tab === 'adm' ? {discreet: ['4px', '6px', '8px'], standard: ['8px', '12px', '16px'], soft: ['12px', '18px', '24px']}[cfg.managementAppearance.radiusPreset] : ['8px', '12px', '16px'];
  ['--radius-sm', '--radius-md', '--radius-lg'].forEach((k, i) => pv.style.setProperty(k, r[i]));
  pv.classList.toggle('phone', phone);
  $('affects').textContent = tab === 'adm'
    ? 'Prévia da gestão: usa o nome, o logo, as cores e a aparência da gestão.'
    : 'Prévia do app do cliente: usa o nome, o logo e as cores. Cantos e densidade da gestão não entram aqui.';
  const sign = el('div', {className: 'pv-sign'}, 'Plataforma ', el('img', {src: LOGO_PATH, alt: 'Crie do Seu Jeito'}));
  if (tab === 'adm') {
    pv.replaceChildren(
      el('div', {className: 'pv-bar'}, logoNode()),
      el('div', {className: 'pv-body'},
        el('div', {className: 'pv-nav'}, el('span', {textContent: 'Pedidos'}), el('span', {className: 'on', textContent: 'Aparência e marca'}), el('span', {textContent: 'Agenda'})),
        el('div', {className: 'pv-card'}, el('strong', {textContent: 'Pedido de Maria'}), el('span', {className: 'pv-muted', textContent: 'Bolo de aniversário · entrega sábado'}),
          el('span', {}, el('span', {className: 'pv-tag', textContent: 'Aguardando resposta'}))),
        el('div', {}, el('span', {className: 'pv-btn', textContent: 'Aceitar pedido'}))),
      sign);
  } else {
    pv.replaceChildren(
      el('div', {className: 'pv-bar'}, logoNode()),
      el('div', {className: 'pv-body'},
        el('strong', {textContent: 'Escolha o recheio'}),
        el('div', {className: 'pv-opt sel', textContent: 'Brigadeiro'}),
        el('div', {className: 'pv-opt', textContent: 'Ninho com morango'}),
        el('span', {className: 'pv-muted', textContent: 'Estimativa: R$ 120,00'}),
        el('div', {}, el('span', {className: 'pv-btn', textContent: 'Continuar'}))),
      sign);
  }
}

$('tab-adm').onclick = () => { tab = 'adm'; $('tab-adm').setAttribute('aria-selected', 'true'); $('tab-cli').setAttribute('aria-selected', 'false'); renderPreview(); };
$('tab-cli').onclick = () => { tab = 'cli'; $('tab-cli').setAttribute('aria-selected', 'true'); $('tab-adm').setAttribute('aria-selected', 'false'); renderPreview(); };
$('width').onclick = () => { phone = !phone; $('width').setAttribute('aria-pressed', String(phone)); $('width').textContent = phone ? 'Ver no computador' : 'Ver no celular'; renderPreview(); };

// ---- actions
$('discard').onclick = guard(async () => { await load(); say('Alterações descartadas. A loja publicada não mudou.'); });
const armed = (button, label, run) => {
  const original = button.textContent;
  let timer = 0; // of the confirmation now waiting: an earlier one must not undo it
  button.onclick = guard(async () => {
    if (!button.dataset.armed) {
      button.dataset.armed = '1'; button.textContent = label;
      timer = setTimeout(() => { delete button.dataset.armed; button.textContent = original; }, 4000);
      return;
    }
    clearTimeout(timer);
    delete button.dataset.armed; button.textContent = original;
    await run();
  });
};

async function save() {
  take(await api('PUT', '/draft', {revision, config: cfg}));
  buildColors(); fill(); await check();
}
$('save').onclick = guard(async () => { await save(); say('Rascunho salvo. Seus clientes ainda não veem esta aparência.'); });
armed($('publish'), 'Confirmar: publicar para os clientes', async () => {
  if (dirty || revision === 0) await save();
  take(await api('POST', '/publish', {revision}));
  buildColors(); fill(); await check();
  await window.Tema?.load(); // the panel wears the new identity before it says so
  say('Publicado. Seus clientes veem a nova aparência na próxima vez que abrirem o link.');
});
armed($('reset'), 'Confirmar: voltar ao padrão (rascunho)', async () => {
  take(await api('POST', '/reset', {revision}));
  buildColors(); fill(); await check();
  say('Rascunho com as cores da plataforma e sem logo. Publique para valer para os clientes.');
});

function renderHistory() {
  const when = iso => Fuso.dateTime(iso);
  $('history').replaceChildren(...(history.length ? history : [null]).map((h, i) => {
    if (!h) return el('li', {className: 'hint', textContent: 'Nada publicado ainda.'});
    const restore = el('button', {type: 'button', textContent: 'Restaurar'});
    if (i === 0) { restore.hidden = true; }
    else {
      restore.onclick = guard(async () => {
        if (!restore.dataset.armed) {
          restore.dataset.armed = '1'; restore.textContent = 'Confirmar: restaurar e publicar';
          setTimeout(() => { if (restore.isConnected) { delete restore.dataset.armed; restore.textContent = 'Restaurar'; } }, 4000);
          return;
        }
        take(await api('POST', '/restore', {version: h.version}));
        buildColors(); fill(); await check();
        await window.Tema?.load(); // the panel wears the new identity before it says so
        say(`Versão ${h.version} restaurada e publicada como versão nova.`);
      });
    }
    return el('li', {className: 'model'},
      el('div', {className: 'model-main'},
        el('strong', {textContent: `Versão ${h.version}${i === 0 ? ' (atual)' : ''}${h.config.identity.displayName ? ' · ' + h.config.identity.displayName : ''}`}),
        el('small', {textContent: `${when(h.publishedAt)}${h.publishedBy ? ' · ' + h.publishedBy : ''}${h.sourceVersion ? ` · restaurada da versão ${h.sourceVersion}` : ''}`})),
      restore);
  }));
}

load().catch(e => say(e.message, true));
