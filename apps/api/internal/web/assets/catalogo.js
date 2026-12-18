'use strict';
const $ = id => document.getElementById(id);
let doc, revision, dirty = false, owner = false, last, saved;

// A message that stays in view wherever the page is scrolled.
let toastTimer;
function notify(text, error) {
  const box = $('toast');
  box.textContent = text;
  box.classList.toggle('error', !!error);
  box.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { box.hidden = true; }, error ? 12000 : 6000);
}

function say(text, error) {
  if (error) notify(text, true); // an error must be seen wherever the page is scrolled
  $('message').textContent = text;
  $('message').classList.toggle('error', !!error);
}
async function api(method, path, body) {
  const res = await fetch('/api/v1/shop' + path, {method,
    headers: body ? {'Content-Type': 'application/json'} : {}, body: body && JSON.stringify(body)});
  const data = await res.json();
  if (res.status === 401) location.href = '/painel';
  if (!res.ok) throw new Error((data.errors || []).map(e => e.message).join(' · ') || data.title);
  return data;
}
const guard = fn => async () => {
  try { await fn(); } catch (e) { say(e.message, true); }
};
// el builds an element; text from the shop never becomes HTML.
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(c => c !== null && c !== undefined && c !== false)); // a missing child is nothing, never the word "null"
  return node;
}
const field = (label, input) => el('label', {}, label, input);
// Compared with what was last saved, so undoing an edit leaves nothing to save.
const changed = () => { dirty = JSON.stringify(doc) !== saved; say(dirty ? 'Há mudanças não salvas.' : ''); paintState(); };

let tab = location.hash.slice(1) || 'produtos';
// What the customers see against what the shop has: said plainly, in the header.
function paintState() {
  if (!last) return;
  const pending = last.changes || [], v = last.publishedVersion;
  let text, warn = true;
  if (dirty) text = 'Mudanças não salvas';
  else if (!v) text = 'Nada publicado: clientes não veem o catálogo';
  else if (pending.length) text = `Há alterações não publicadas · clientes veem a versão ${v}`;
  else { text = `Tudo publicado · versão ${v}`; warn = false; }
  $('state').textContent = text;
  $('state').classList.toggle('warn', warn);
  $('save').disabled = !dirty;
  $('publish').disabled = !dirty && !last.unpublished;
  $('publish').title = $('publish').disabled ? 'Não há alterações para publicar.' : '';
  const box = $('pending');
  box.hidden = !pending.length;
  if (pending.length) {
    $('pending-title').textContent = v
      ? `${pending.length} ${pending.length === 1 ? 'grupo tem' : 'grupos têm'} alterações que os clientes ainda não veem`
      : 'Nada foi publicado ainda: tudo abaixo ainda não aparece para os clientes';
    $('pending-list').replaceChildren(...pending.flatMap(ch => ch.lines.map(line => el('li', {}, el('strong', {textContent: ch.title + ': '}), line))));
  }
}

function text(label, obj, key, max = 60) {
  return field(label, el('input', {value: obj[key] ?? '', maxLength: max, oninput: e => { obj[key] = e.target.value; changed(); }}));
}
function number(label, obj, key, scale = 1) {
  return field(label, el('input', {type: 'number', min: 0, value: (obj[key] ?? 0) / scale,
    oninput: e => { obj[key] = Math.round(Number(e.target.value) * scale); changed(); }}));
}
// Empty means "no value yet"; zero is a value.
const reais = cents => Dinheiro.format(cents);
function money(label, obj, key) {
  return field(label, Dinheiro.input(obj[key], cents => { obj[key] = cents; changed(); }, {placeholder: 'sem valor'}));
}
function check(label, checked, onchange) {
  return el('label', {}, el('input', {type: 'checkbox', checked, onchange: e => { onchange(e.target.checked); changed(); }}), label);
}
const newID = () => 'i-' + crypto.getRandomValues(new Uint32Array(2)).join('-');

function item(title, active, ...fields) {
  return el('details', {className: 'row'}, el('summary', {}, title + (active ? '' : ' (desativado)')), ...fields);
}
function listWithAdd(list, view, label, blank) {
  const box = el('div');
  const draw = () => box.replaceChildren(...list.map(x => view(x, () => {
    list.splice(list.indexOf(x), 1); changed(); draw();
  })), el('button', {type: 'button', textContent: label, onclick: () => {
    list.push(blank()); changed(); draw(); box.querySelector('details:last-of-type').open = true;
  }}));
  draw();
  return box;
}
// Removing asks twice: the first touch only arms the button.
const remover = remove => {
  const button = el('button', {type: 'button', textContent: 'Remover', onclick: () => {
    if (button.dataset.armed) return remove();
    button.dataset.armed = '1';
    button.textContent = 'Confirmar remoção';
    setTimeout(() => { if (button.isConnected) { delete button.dataset.armed; button.textContent = 'Remover'; } }, 4000);
  }});
  return button;
};

const zoneSub = z => z.feeCents == null ? 'taxa a combinar' : 'taxa R$ ' + reais(z.feeCents);
function zoneView(zone, remove) {
  return el('div', {className: 'fields'}, check('Atendida', zone.active, on => { zone.active = on; }),
    text('Nome', zone, 'name'), money('Taxa (vazio = a combinar)', zone, 'feeCents'), remover(remove));
}

// The delivery regions: touching a row opens its fields.
function zonesPane() {
  const list = doc.zones;
  const unpublished = new Set((last?.changes || []).filter(ch => ch.group === 'zones').flatMap(ch => ch.ids));
  let open = null;
  const rows = el('ul', {className: 'rows'});
  const add = el('button', {type: 'button', className: 'primary', textContent: '+ Adicionar região', onclick: () => {
    open = {id: newID(), name: '', active: true, feeCents: null};
    list.push(open); changed(); draw();
    rows.querySelector('.editor input:not([type])')?.focus();
  }});
  function paintRow(o, name, hint, badge) {
    name.textContent = o.name || '(sem nome)';
    hint.textContent = zoneSub(o);
    badge.textContent = (o.active ? 'Oferecido' : 'Desativado') + (o.active && unpublished.has(o.id) ? ' · não publicado' : '');
    badge.classList.toggle('off', !o.active);
    badge.classList.toggle('draft', o.active && unpublished.has(o.id));
  }
  function draw() {
    rows.replaceChildren(...list.map(o => {
      const name = el('strong'), hint = el('small'), badge = el('span', {className: 'badge'});
      const main = el('button', {type: 'button', className: 'row-main', onclick: () => { open = open === o ? null : o; draw(); }},
        el('span', {className: 'row-text'}, name, hint), badge);
      main.setAttribute('aria-expanded', String(o === open));
      paintRow(o, name, hint, badge);
      const li = el('li', {className: 'item' + (o === open ? ' open' : '')}, main);
      if (o === open) {
        const editor = el('div', {className: 'editor'}, zoneView(o, () => { list.splice(list.indexOf(o), 1); open = null; changed(); draw(); }));
        const live = () => paintRow(o, name, hint, badge);
        editor.addEventListener('input', live);
        editor.addEventListener('change', live);
        li.append(editor);
      }
      return li;
    }), ...(list.length ? [] : [el('li', {className: 'none', textContent: 'Nenhuma região ainda.'})]));
  }
  draw();
  return el('div', {className: 'pane-list'},
    el('div', {className: 'group-head'}, el('div', {}, el('h2', {}, 'Entrega por região'), el('p', {className: 'blurb', textContent: 'Onde você entrega e quanto cobra.'})),
      el('div', {className: 'group-actions'}, add)), rows);
}

// What applies to every product. Prices and weighing are set in each product.
function rulesPane() {
  return el('div', {className: 'pane-list'}, el('section', {className: 'card'}, el('h2', {}, 'Regras gerais'), el('div', {className: 'grid'},
    text('Complemento do aviso de alergênicos', doc, 'allergenNote', 500),
    el('p', {className: 'message'}, 'Porção do guia de tamanho (só orienta o cliente, não muda o preço)'),
    number('Gramas de bolo em cada fatia', doc.portion, 'sliceG'),
    number('Gramas por convidado quando o bolo é a única sobremesa', doc.portion, 'onlyG'),
    number('Gramas por convidado com docinhos na mesa', doc.portion, 'sweetsG'),
    number('Gramas por convidado em mesa farta', doc.portion, 'feastG'))));
}

// The catalogue opens on the shop's products; what every product shares has its own sections.
const SECTIONS = [['entrega', 'Entrega'], ['regras', 'Regras gerais']];
let panes = [];
function drawTabs() {
  if (!doc) return;
  if (!panes.some(p => p.id === tab)) tab = 'produtos';
  const hub = tab === 'produtos';
  $('back').hidden = hub;
  $('catnav').hidden = hub;
  $('catalog-layout').classList.toggle('hub', hub);
  const pending = new Set((last?.changes || []).map(ch => ch.group === 'zones' ? 'entrega' : ch.group === 'rules' ? 'regras' : ''));
  $('tabs').replaceChildren(el('div', {className: 'nav-section'}, el('h2', {className: 'nav-title', textContent: 'Para todos os produtos'}),
    ...SECTIONS.map(([id, title]) => {
      const b = el('button', {type: 'button', className: 'nav-item', id: 'tab-' + id, onclick: () => { catnav(false); location.hash = id; }},
        el('span', {className: 'nav-name', textContent: title}),
        ...(pending.has(id) ? [el('span', {className: 'nav-dot', title: 'Há alterações que os clientes ainda não veem', textContent: '●'})] : []));
      if (id === tab) b.setAttribute('aria-current', 'page');
      return b;
    })));
  if (hub) panes.find(p => p.id === 'produtos').node.refresh();
  $('catnav-toggle').replaceChildren(el('span', {className: 'nav-kicker', textContent: 'Seção'}),
    el('span', {className: 'nav-name', textContent: SECTIONS.find(([id]) => id === tab)?.[1] ?? ''}), el('span', {className: 'nav-chevron'}));
  for (const p of panes) $('pane-' + p.id).hidden = tab !== p.id;
}
// On a phone the list of sections folds into one button.
function catnav(open) {
  $('catnav').classList.toggle('open', open);
  $('catnav-toggle').setAttribute('aria-expanded', String(open));
}
$('catnav-toggle').onclick = () => catnav(!$('catnav').classList.contains('open'));
addEventListener('keydown', e => { if (e.key === 'Escape' && $('catnav').classList.contains('open')) { catnav(false); $('catnav-toggle').focus(); } });
addEventListener('hashchange', () => { tab = location.hash.slice(1) || 'produtos'; drawTabs(); });

function render(data) {
  doc = data.draft.document;
  revision = data.draft.revision;
  dirty = false;
  last = data;
  paintState();
  $('pending').open = true; // a fresh look at the page: the list is shown
  $('actions').hidden = false;
  // Old drafts have no portion yet: the guide's usual one is shown and saved.
  doc.portion = Object.assign({sliceG: 100, onlyG: 150, sweetsG: 100, feastG: 60}, doc.portion);
  doc.zones ||= [];
  saved = JSON.stringify(doc);
  panes = [...productPanes(), {id: 'entrega', node: zonesPane()}, {id: 'regras', node: rulesPane()}];
  $('groups').replaceChildren(...panes.map(p => Object.assign(p.node, {id: 'pane-' + p.id, hidden: true})));
  drawTabs();
  paintReadiness(data);
  $('save').hidden = $('publish').hidden = !owner;
  $('editor').hidden = false;
}

// What stands between the shop and publishing, by product: compact, with a way to each product's
// own central. The server decides what blocks; this only shows it.
function paintReadiness(data) {
  const box = $('readiness');
  const reports = (data.readiness || []).filter(r => r.active);
  const shopIssues = (data.issues || []).filter(i => i.category === 'shop');
  const blocked = reports.filter(r => (r.issues || []).some(i => i.severity === 'BLOCKING'));
  const total = reports.reduce((s, r) => s + r.total, 0), passed = reports.reduce((s, r) => s + r.passed, 0);
  box.hidden = !reports.length && !shopIssues.length;
  if (box.hidden) { box.replaceChildren(); return; }
  const n = blocked.length + shopIssues.length;
  const ready = n === 0;
  const rows = [...blocked.map(r => {
    const open = (r.issues || []).filter(i => i.severity === 'BLOCKING').length;
    return el('li', {className: 'rv-row'},
      el('span', {}, el('strong', {textContent: r.name}), ` — ${open === 1 ? '1 configuração precisa ser concluída' : `${open} configurações precisam ser concluídas`}`),
      el('a', {className: 'button', href: `/painel/modelos/editar?id=${encodeURIComponent(r.productId)}&central=1`, textContent: 'Resolver', ariaLabel: `Resolver as pendências de ${r.name}`}));
  }), ...shopIssues.map(i => el('li', {className: 'rv-row'}, el('span', {textContent: i.message})))];
  box.dataset.state = ready ? 'ready' : 'configuring';
  const stateOf = node => { node.dataset.state = ready ? 'ready' : 'configuring'; return node; };
  box.replaceChildren(...[
    stateOf(el('div', {className: 'ri'},
      el('div', {className: 'ri-text'},
        el('p', {className: 'ri-title', id: 'readiness-title', textContent: ready ? 'Tudo pronto para publicar' : 'Preparando para publicar'}),
        el('p', {className: 'ri-sub', role: 'status', textContent: ready ? 'Os produtos que estão à venda não têm pendências.' : `${n === 1 ? '1 item precisa' : `${n} itens precisam`} de ajuste antes de publicar.`})),
      Prontidao.ReadinessProgress(passed, total),
      ready ? null : el('button', {type: 'button', id: 'readiness-toggle', ariaExpanded: 'false', textContent: 'Ver o que falta', onclick: e => {
        const list = $('readiness-list'); list.hidden = !list.hidden;
        e.target.ariaExpanded = String(!list.hidden); e.target.textContent = list.hidden ? 'Ver o que falta' : 'Ocultar';
      }}))),
    ready ? null : el('ul', {className: 'plain', id: 'readiness-list', hidden: true}, ...rows)].filter(Boolean)); // replaceChildren(null) writes "null"
}
function openReadiness() {
  const list = $('readiness-list');
  if (!list) return;
  list.hidden = false;
  const toggle = $('readiness-toggle');
  if (toggle) { toggle.ariaExpanded = 'true'; toggle.textContent = 'Ocultar'; }
  $('readiness').scrollIntoView({block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  list.querySelector('a')?.focus({preventScroll: true});
}

async function save() {
  render(await api('PUT', '/catalog', {revision, document: doc}));
}
$('save').onclick = guard(async () => { await save(); say('Rascunho salvo.'); notify('Rascunho salvo. Os clientes ainda veem a versão publicada: use "Salvar e publicar" para liberar.'); });
$('publish').onclick = guard(async () => {
  if (dirty || !revision) await save();
  // Blocked: say what, and take the shop to where it is solved. The button is never just dead.
  const blocked = (last.readiness || []).some(r => r.active && (r.issues || []).some(i => i.severity === 'BLOCKING')) || (last.issues || []).some(i => i.category === 'shop');
  if (blocked) {
    openReadiness();
    const text = 'Ainda não dá para publicar. Veja abaixo o que falta em cada produto e toque em Resolver.';
    say(text, true);
    notify(text, true);
    return;
  }
  try {
    const data = await api('POST', '/catalog/publish', {revision});
    render(data);
    say('Publicado.');
    notify(`Publicado. Os clientes já veem a versão ${data.publishedVersion}.`);
  } catch (e) {
    // The server judges again at publishing; what it refuses is shown the same way.
    render(await api('GET', '/catalog'));
    openReadiness();
    const text = `Não foi possível publicar: ${e.message}`;
    say(text, true);
    notify(text, true);
  }
});
addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

guard(async () => {
  owner = (await api('GET', '/me')).role === 'OWNER';
  render(await api('GET', '/catalog'));
})();
