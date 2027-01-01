'use strict';
const $ = id => document.getElementById(id);
const ACTIONS = {order_link: 'Enviar o link do pedido', text: 'Responder um texto', submenu: 'Abrir outra tela',
  instagram: 'Enviar o Instagram', human: 'Chamar você (robô pausa)'};
let menu, role, timer;

function say(text, error) {
  $('message').textContent = text;
  $('message').classList.toggle('error', !!error);
}

async function api(method, path, body) {
  const res = await fetch('/api/v1/shop' + path, {method,
    headers: body ? {'Content-Type': 'application/json'} : {}, body: body && JSON.stringify(body)});
  const data = res.status === 204 ? null : await res.json();
  if (!res.ok) {
    if (res.status === 401 && path !== '/auth/login') show(false);
    throw new Error(data.errors?.[0]?.message || data.title);
  }
  return data;
}
const guard = fn => async event => {
  event?.preventDefault();
  try { await fn(event); } catch (e) { say(e.message, true); }
};

// Only that there was a session, to tell its end from a first visit. Nothing of the account is kept.
const SESSION = 'cs.sessao';
const remember = on => { try { on ? sessionStorage.setItem(SESSION, '1') : sessionStorage.removeItem(SESSION); } catch { /* no storage */ } };
function show(logged) {
  if (!logged && $('login').hidden) {
    let ended = false;
    try { ended = !!sessionStorage.getItem(SESSION); } catch { /* no storage */ }
    if (ended) Acesso.say('login-status', 'Entre novamente para continuar.', false); // until signing in again or leaving
  }
  if (logged) remember(true);
  $('login').hidden = logged;
  document.querySelector('.shell').hidden = !logged; // the sign-in takes the whole screen
  $('panel').hidden = !logged;
  $('link-cta').hidden = !logged;
  window.PainelNav?.show(logged); // the other pages need the session
  if (!logged) { document.querySelectorAll('dialog[open]').forEach(d => d.close()); clearInterval(timer); waGen++; waSig = ''; savedSnap = ''; aboutSnap = ''; window.Tema?.institutional(); } // the login never keeps a shop's identity
}

// el builds an element; text from the shop never becomes HTML.
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(c => c !== null && c !== undefined && c !== false)); // a missing child is nothing, never the word "null"
  return node;
}
const field = (label, input) => el('label', {}, label, input);
const bind = (tag, object, key, props = {}) => el(tag, {...props, value: object[key] ?? '',
  oninput: e => { object[key] = e.target.value; preview(); }});

const opened = new Set(); // options left open, kept when the list is redrawn
// A destructive button asks twice: the first touch only arms it.
function confirmable(text, run) {
  const button = el('button', {type: 'button', textContent: text, onclick: () => {
    if (button.dataset.armed) return run();
    button.dataset.armed = '1';
    button.textContent = 'Confirmar: ' + text.toLowerCase();
    setTimeout(() => { if (button.isConnected) { delete button.dataset.armed; button.textContent = text; } }, 4000);
  }});
  return button;
}

function renderNodes() {
  $('nodes').replaceChildren(...menu.nodes.map((node, i) => {
    const set = el('fieldset', {}, el('legend', {}, i === 0 ? 'Tela inicial' : `Tela "${node.id}"`),
      field('Mensagem', bind('textarea', node, 'text', {maxLength: 1000})));
    node.options.forEach((option, j) => {
      const action = el('select', {onchange: e => { option.action = e.target.value; renderNodes(); }},
        ...Object.entries(ACTIONS).map(([value, label]) => el('option', {value, textContent: label})));
      action.value = option.action;
      const key = `${i}.${j}`;
      const head = el('summary', {});
      const title = () => { head.textContent = `${j + 1}. ${option.label || '(sem nome)'} · ${ACTIONS[option.action]}`; };
      title();
      const name = bind('input', option, 'label', {maxLength: 60});
      const typed = name.oninput;
      name.oninput = e => { typed(e); title(); };
      const box = el('details', {className: 'option', open: opened.has(key), ontoggle: () => { box.open ? opened.add(key) : opened.delete(key); }},
        head, field('Texto da opção', name), field('O que faz', action));
      if (option.action === 'submenu') {
        const target = el('select', {onchange: e => { option.target = e.target.value; }},
          ...menu.nodes.map(n => el('option', {value: n.id, textContent: n.id})));
        target.value = option.target || menu.nodes[0].id;
        option.target = target.value;
        box.append(field('Qual tela', target));
      } else {
        box.append(field(option.action === 'text' ? 'Resposta' : 'Texto antes (opcional)', bind('textarea', option, 'text', {maxLength: 1000})));
      }
      box.append(confirmable('Remover opção', () => { node.options.splice(j, 1); opened.clear(); renderNodes(); }));
      set.append(box);
    });
    if (node.options.length < 9) set.append(el('button', {type: 'button', textContent: '+ Opção',
      onclick: () => { node.options.push({label: 'Nova opção', action: 'text', text: ''}); renderNodes(); }}));
    if (i > 0) set.append(confirmable('Remover tela', () => { menu.nodes.splice(i, 1); opened.clear(); renderNodes(); }));
    return set;
  }));
  preview();
}

function preview() {
  const root = menu.nodes[0];
  $('preview').textContent = [root.text, '', 'Digite o número da opção:',
    ...root.options.map((o, i) => `${i + 1} - ${o.label}`), '', menu.footer].join('\n').trim();
  markDirty();
}

// ---- Fluxos de atendimento. "" é o fluxo padrão da empresa (GET/PUT /menu); os outros são fluxos personalizados
// (/flows/{id}). O editor é um só: troca o que ele mostra, sem mudar de lugar.
let editing = {id: '', name: 'Padrão da empresa', connections: []};
let flowsInfo = {default: {enabled: true, connections: 0}, items: [], max: 20, error: ''};
let savedSnap = ''; // o que está salvo, para saber se há alteração

function current() {
  return {enabled: $('enabled').checked, menu: {...menu, pauseHours: Number($('pause').value),
    triggers: $('triggers').value.split(',').map(t => t.trim()).filter(Boolean)}};
}
const dirty = () => savedSnap !== '' && JSON.stringify(current()) !== savedSnap;
function markDirty() { if ($('flow-dirty')) $('flow-dirty').hidden = !dirty(); }
$('flow-fields').addEventListener('input', markDirty);
$('flow-fields').addEventListener('change', markDirty);
window.addEventListener('beforeunload', e => { if (dirty()) e.preventDefault(); });

const count = n => `${n} ${n === 1 ? 'conexão' : 'conexões'}`;
async function loadFlows() {
  try {
    const d = await api('GET', '/flows');
    flowsInfo = {default: d.default, items: d.flows, max: d.max, error: ''};
  } catch (e) { flowsInfo.error = 'Não foi possível carregar os fluxos personalizados.'; }
  renderFlowBar();
}

function renderFlowBar() {
  const owner = role === 'OWNER', custom = editing.id !== '';
  const options = [['', `Padrão da empresa · ${flowsInfo.default.enabled ? 'habilitado' : 'desabilitado'} · ${count(flowsInfo.default.connections)}`],
    ...flowsInfo.items.map(f => [f.id, `${f.name} · ${f.enabled ? 'habilitado' : 'desabilitado'} · ${count(f.connections)}`])];
  $('flow-select').replaceChildren(...options.map(([value, text]) => el('option', {value, textContent: text})));
  $('flow-select').value = editing.id;
  $('flow-tools').hidden = !owner;
  $('flow-ro').hidden = owner;
  $('flow-rename').hidden = $('flow-del').hidden = !custom;
  $('flow-dup').hidden = false;
  const full = flowsInfo.items.length >= flowsInfo.max;
  $('flow-new').disabled = $('flow-dup').disabled = full;
  const used = custom ? editing.connections.map(c => c.label || 'Sem nome') : [];
  $('flow-meta').textContent = flowsInfo.error
    || (full ? `Limite de ${flowsInfo.max} fluxos personalizados atingido. ` : '')
    + (custom
      ? (used.length ? `Usado por: ${used.join(', ')}.` : 'Nenhuma conexão usa este fluxo ainda. Escolha-o na aba WhatsApp.')
      : `O fluxo padrão vale para as conexões sem fluxo próprio (${count(flowsInfo.default.connections)}). Ele não pode ser renomeado nem removido.`);
  markDirty();
}

async function loadEditor(id) {
  const data = id ? await api('GET', `/flows/${id}`) : await api('GET', '/menu');
  menu = data.menu;
  editing = {id, name: id ? data.name : 'Padrão da empresa', connections: id ? data.connections : []};
  $('enabled').checked = data.enabled;
  if (!id) { overview.enabled = data.enabled; renderOverview(); }
  $('triggers').value = menu.triggers.join(', ');
  $('pause').value = menu.pauseHours;
  $('footer').value = menu.footer;
  $('footer').oninput = e => { menu.footer = e.target.value; preview(); };
  opened.clear();
  renderNodes();
  savedSnap = JSON.stringify(current());
  renderFlowBar();
}
async function loadMenu() { await loadFlows(); await loadEditor(''); }

// One dialog for the questions of the editor: name a flow, confirm a removal, discard what is not saved.
let ask = null;
function openAsk(cfg) {
  ask = {...cfg, opener: document.activeElement, done: false};
  $('fa-title').textContent = cfg.title;
  $('fa-text').textContent = cfg.text || '';
  $('fa-namebox').hidden = cfg.name === undefined;
  $('fa-name').value = cfg.name || '';
  $('fa-copybox').hidden = !cfg.copy;
  if (cfg.copy) {
    $('fa-copy').replaceChildren(el('option', {value: 'default', textContent: 'Padrão da empresa'}),
      ...flowsInfo.items.map(f => el('option', {value: f.id, textContent: f.name})));
    $('fa-copy').value = cfg.copy;
  }
  $('fa-error').textContent = '';
  $('fa-ok').textContent = cfg.ok;
  $('fa-ok').disabled = !!cfg.blocked;
  $('fa-cancel').textContent = cfg.cancel || 'Cancelar';
  $('fa-dialog').setAttribute('role', cfg.danger ? 'alertdialog' : 'dialog');
  $('fa-dialog').showModal();
  (cfg.name !== undefined ? $('fa-name') : $('fa-cancel')).focus(); // a risky question starts on the safe button
}
$('fa-cancel').onclick = () => $('fa-dialog').close();
$('fa-dialog').addEventListener('close', () => {
  if ($('fa-dialog').open) return; // the late event of the dialog before the one now asking
  const cfg = ask; ask = null;
  if (!cfg) return;
  if (!cfg.done) cfg.onCancel?.();
  if (cfg.opener?.isConnected) cfg.opener.focus();
  if (cfg.done) cfg.after?.();
});
$('fa-form').onsubmit = async e => {
  e.preventDefault();
  if (!ask || $('fa-ok').disabled) return;
  $('fa-ok').disabled = true;
  $('fa-error').textContent = '';
  try { await ask.run({name: $('fa-name').value, copy: $('fa-copy').value}); }
  catch (err) { $('fa-error').textContent = err.message; $('fa-ok').disabled = false; return; }
  ask.done = true;
  $('fa-dialog').close();
};

// Leaving a flow with unsaved changes asks first; "continue editing" keeps everything as it is.
function leave(next, onCancel) {
  if (!dirty()) return next();
  openAsk({title: 'Descartar alterações?', text: 'Há alterações não salvas neste fluxo. Se continuar, elas serão perdidas.',
    ok: 'Descartar alterações', cancel: 'Continuar editando', danger: true, run: async () => {}, after: next, onCancel});
}
$('flow-select').onchange = guard(async () => {
  const id = $('flow-select').value;
  leave(() => loadEditor(id).catch(err => { say(err.message, true); renderFlowBar(); }), () => { $('flow-select').value = editing.id; });
});

function createFlow(copy, name) {
  openAsk({title: copy === 'default' ? 'Novo fluxo' : 'Duplicar fluxo', name, copy, ok: 'Criar fluxo',
    text: 'O novo fluxo começa como uma cópia do que está salvo e não é usado por nenhuma conexão até você escolhê-lo na aba WhatsApp.',
    run: async v => {
      const flow = await api('POST', '/flows', {name: v.name, copyFrom: v.copy});
      await loadFlows();
      await loadEditor(flow.id);
      say(`Fluxo “${flow.name}” criado. Ele ainda não está em uso por nenhuma conexão.`);
    }});
}
$('flow-new').onclick = () => leave(() => createFlow('default', ''));
$('flow-dup').onclick = () => leave(() => createFlow(editing.id || 'default', `Cópia de ${editing.name}`.slice(0, 60)));
$('flow-rename').onclick = () => openAsk({title: 'Renomear fluxo', name: editing.name, ok: 'Renomear',
  text: 'Só o nome muda. As alterações que você ainda não salvou continuam na tela.',
  run: async v => {
    const saved = JSON.parse(savedSnap); // the saved content, never the unsaved edits
    const f = await api('PUT', `/flows/${editing.id}`, {name: v.name, enabled: saved.enabled, menu: saved.menu});
    editing.name = f.name;
    await loadFlows();
    say(`Fluxo renomeado para “${f.name}”.`);
  }});
$('flow-del').onclick = () => {
  const used = editing.connections.map(c => c.label || 'Sem nome');
  openAsk({title: `Remover o fluxo “${editing.name}”?`, ok: 'Remover fluxo', danger: true, blocked: used.length > 0,
    text: used.length
      ? `Este fluxo está em uso por: ${used.join(', ')}. Escolha outro fluxo para essas conexões, na aba WhatsApp, antes de remover.`
      : 'Esta ação não pode ser desfeita. Nenhuma conexão usa este fluxo.',
    run: async () => {
      const gone = editing.name;
      await api('DELETE', `/flows/${editing.id}`);
      await loadFlows();
      await loadEditor('');
      say(`Fluxo “${gone}” removido.`);
    }});
};

// ---- Abas (Visão geral, Loja virtual, WhatsApp, Atendimento automatizado). Os painéis ficam no DOM, só escondidos:
// o que se digita numa aba sobrevive à troca. A aba vive no hash (#loja), sem rota nova; a gaveta e o menu não mudam.
const TABS = [['visao-geral', false], ['loja', true], ['whatsapp', true], ['atendimento', false]]; // [id, só a dona ou o dono]
const tabIds = () => TABS.filter(([, ownerOnly]) => !ownerOnly || role === 'OWNER').map(([id]) => id);
function selectTab(wanted, how) {
  const allowed = tabIds();
  const known = TABS.some(([id]) => id === wanted);
  const id = allowed.includes(wanted) ? wanted : allowed[0];
  for (const [t] of TABS) {
    const on = t === id, tab = $('tab-' + t);
    tab.hidden = !allowed.includes(t);
    tab.setAttribute('aria-selected', String(on));
    tab.tabIndex = on ? 0 : -1;
    $('p-' + t).hidden = !on;
  }
  if (how) history[how + 'State'](null, '', '#' + id);
  if (known && id !== wanted) say('Você não tem acesso a esta área.', true);
  return id;
}
for (const [id] of TABS) {
  $('tab-' + id).onclick = () => { say(''); selectTab(id, 'push'); };
}
$('tabs').onkeydown = e => {
  const ids = tabIds();
  const at = ids.indexOf(e.target.id.replace('tab-', ''));
  if (at < 0 || e.altKey || e.ctrlKey || e.metaKey) return;
  const to = {ArrowRight: (at + 1) % ids.length, ArrowLeft: (at + ids.length - 1) % ids.length, Home: 0, End: ids.length - 1}[e.key];
  if (to === undefined) return;
  e.preventDefault();
  selectTab(ids[to], 'push');
  $('tab-' + ids[to]).focus();
};
// A card of the overview or the back button changes the hash: follow it, and keep the keyboard where it makes sense.
window.addEventListener('hashchange', () => {
  if ($('panel').hidden) return;
  say('');
  const id = selectTab(location.hash.slice(1));
  const here = document.activeElement;
  if (!here || here === document.body || !here.offsetParent) $('tab-' + id).focus();
});

// The overview shows only what was loaded for real: never a zero made up for a failure.
const overview = {store: 'loading', wa: 'loading', enabled: null};
function renderOverview() {
  const owner = role === 'OWNER';
  $('rs-loja').hidden = $('rs-wa').hidden = !owner;
  $('rs-loja-v').textContent = overview.store === 'loading' ? 'Carregando…' : overview.store === 'error' ? 'Não foi possível carregar' : overview.store ? 'Link disponível' : 'Indisponível';
  const wa = overview.wa;
  $('rs-wa-v').textContent = wa === 'loading' ? 'Carregando…' : wa === 'error' ? 'Não foi possível carregar'
    : wa.total === 0 ? 'Nenhuma conexão' : `${wa.connected} de ${wa.total} ${wa.total === 1 ? 'conectada' : 'conectadas'}`;
  $('rs-at-v').textContent = overview.enabled === null ? 'Carregando…' : overview.enabled ? 'Habilitado' : 'Desabilitado';
  // "Operacional" needs the connections, which only the owner may read.
  $('rs-at-s').textContent = !owner || !overview.enabled || typeof wa !== 'object' ? ''
    : wa.connected > 0 ? 'Operacional' : 'Sem conexão disponível';
}
// The link is made in a dialog. Closing it forgets the phone and the link: nothing about a customer stays on screen.
function resetLink() {
  $('link-form').reset();
  $('link-form').hidden = false;
  $('link-result').hidden = true;
  $('link-error').textContent = '';
  $('link-note').textContent = '';
  $('link-url').textContent = '';
  $('link-send').removeAttribute('href');
  $('link-submit').disabled = false;
}
$('link-cta').onclick = () => { resetLink(); $('link-dialog').showModal(); $('link-form').phone.focus(); };
$('link-close').onclick = $('link-done').onclick = () => $('link-dialog').close();
$('link-again').onclick = () => { resetLink(); $('link-form').phone.focus(); };
$('link-dialog').addEventListener('close', () => { resetLink(); $('link-cta').focus(); });

// The shop's WhatsApp connections: none, one or several, each with its name, number and state.
const WA_STATE = {disconnected: 'Desconectada', connecting: 'Conectando…', pairing: 'Aguardando leitura do QR Code', connected: 'Conectada'};
let waMax = 10, waArmed = '';
function waRow(c) {
  const state = el('span', {className: 'wa-state', textContent: WA_STATE[c.state] || c.state});
  state.dataset.state = c.state;
  const name = c.label || c.phone || 'Nova conexão';
  const rename = el('button', {type: 'button', textContent: 'Renomear', ariaLabel: `Renomear ${name}`, onclick: () => {
    const input = el('input', {value: c.label, maxLength: 40, ariaLabel: `Novo nome de ${name}`});
    const save = el('button', {type: 'button', className: 'primary', textContent: 'Salvar nome', onclick: guard(async () => {
      await api('PATCH', `/whatsapp/connections/${c.id}`, {label: input.value});
      await refreshWhatsapp(true);
    })});
    input.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); save.click(); } if (e.key === 'Escape') refreshWhatsapp(true); };
    row.querySelector('.wa-name').replaceChildren(input, save);
    input.focus();
  }});
  rename.dataset.wa = `${c.id}:rename`;
  const armed = waArmed === c.id;
  const remove = el('button', {type: 'button', ariaLabel: `${armed ? 'Confirmar: remover' : 'Remover'} ${name}`, textContent: armed ? 'Confirmar: remover' : 'Remover', onclick: guard(async () => {
    if (!armed) { waArmed = c.id; setTimeout(() => { if (waArmed === c.id) { waArmed = ''; refreshWhatsapp(true); } }, 5000); return refreshWhatsapp(true); }
    waArmed = '';
    await api('DELETE', `/whatsapp/connections/${c.id}`);
    await refreshWhatsapp(true);
  })});
  remove.dataset.wa = `${c.id}:remove`;
  const row = el('li', {className: 'wa-item', id: `wa-${c.id}`},
    el('div', {className: 'wa-name'}, el('strong', {textContent: name}), c.label && c.phone ? el('span', {className: 'hint', textContent: ` ${c.phone}`}) : ''),
    state,
    ...(c.state === 'pairing' ? [el('p', {className: 'hint', textContent: 'No celular: WhatsApp → Aparelhos conectados → Conectar um aparelho.'})] : []),
    ...(c.qr ? [el('img', {className: 'qr', src: c.qr, alt: `Código QR para conectar ${name}`})] : []),
    ...(c.error ? [el('p', {className: 'message error', role: 'alert', textContent: c.error})] : []),
    flowLine(c, name),
    el('div', {className: 'wa-actions'}, rename, remove));
  return row;
}
// The flow a connection answers with: none chosen is the company's default flow. Only a paired connection has one to
// choose (its row exists in the database from the pairing on).
function flowLine(c, name) {
  const used = c.flowName || 'Padrão da empresa';
  const line = el('p', {className: 'wa-flow'}, 'Fluxo: ', el('strong', {textContent: used}));
  if (!c.phone) return el('div', {className: 'wa-flowbox'}, line, el('p', {className: 'hint', textContent: 'O fluxo poderá ser escolhido depois do pareamento.'}));
  const change = el('button', {type: 'button', textContent: 'Alterar fluxo', ariaLabel: `Alterar fluxo de ${name}`, onclick: () => openFlowDialog(c, name)});
  change.dataset.wa = `${c.id}:flow`;
  return el('div', {className: 'wa-flowbox'}, line, change);
}

let flowFor = null; // the connection the dialog is about
function flowChoiceText(f) {
  return `${f.enabled ? 'Habilitado' : 'Desabilitado: as conexões deste fluxo não respondem automaticamente'} · ${f.connections} ${f.connections === 1 ? 'conexão' : 'conexões'}`;
}
async function openFlowDialog(c, name) {
  flowFor = {id: c.id, name, current: c.flowId || ''};
  $('flow-conn').textContent = `Conexão: ${name}`;
  $('flow-choices').hidden = true;
  $('flow-loading').hidden = false;
  $('flow-loading').textContent = 'Carregando os fluxos…';
  $('flow-warn').textContent = '';
  $('flow-error').textContent = '';
  $('flow-apply').disabled = true;
  $('flow-dialog').showModal();
  try {
    const data = await api('GET', '/flows');
    const options = [{id: '', name: 'Padrão da empresa', note: `${data.default.enabled ? 'Habilitado' : 'Desabilitado'} · ${data.default.connections} ${data.default.connections === 1 ? 'conexão' : 'conexões'}`},
      ...data.flows.map(f => ({id: f.id, name: f.name, note: flowChoiceText(f)}))];
    const rows = options.map(o => {
      const input = el('input', {type: 'radio', name: 'flow', value: o.id, checked: o.id === flowFor.current});
      input.onchange = flowChanged;
      return el('label', {className: 'check flow-choice'}, input, el('span', {}, el('strong', {textContent: o.name}), el('small', {textContent: o.note})));
    });
    $('flow-choices').replaceChildren($('flow-choices').firstElementChild, ...rows);
    $('flow-loading').hidden = true;
    $('flow-choices').hidden = false;
    $('flow-choices').querySelector('input:checked')?.focus();
    flowFor.names = Object.fromEntries(options.map(o => [o.id, o.name]));
  } catch (e) {
    $('flow-loading').textContent = '';
    $('flow-error').textContent = e.message || 'Não foi possível carregar os fluxos.';
  }
}
function flowChanged() {
  const chosen = $('flow-choices').querySelector('input:checked')?.value ?? flowFor.current;
  const same = chosen === flowFor.current;
  $('flow-apply').disabled = same;
  $('flow-warn').textContent = same ? '' : (chosen === ''
    ? 'Esta conexão voltará a usar o fluxo padrão da empresa.'
    : `Esta conexão passará a usar o fluxo “${flowFor.names[chosen]}”.`)
    + ' A conversa em andamento nesta conexão será reiniciada. As outras conexões não mudam.';
}
$('flow-cancel').onclick = () => $('flow-dialog').close();
$('flow-manage').onclick = () => $('flow-dialog').close();
// Back to the button that opened it, even if the list was redrawn meanwhile.
$('flow-dialog').addEventListener('close', () => {
  if (flowFor) document.querySelector(`[data-wa="${CSS.escape(flowFor.id + ':flow')}"]`)?.focus();
});
$('flow-form').onsubmit = async e => {
  e.preventDefault();
  if ($('flow-apply').disabled) return;
  const chosen = $('flow-choices').querySelector('input:checked').value;
  $('flow-apply').disabled = true;
  $('flow-error').textContent = '';
  try {
    await api('PUT', `/whatsapp/connections/${flowFor.id}/flow`, {flowId: chosen || null});
  } catch (err) { // nothing is shown as changed until the server said so
    $('flow-error').textContent = err.message;
    $('flow-apply').disabled = false;
    return;
  }
  $('flow-dialog').close();
  say('Fluxo da conexão atualizado.');
  await refreshWhatsapp(true);
};

let waSig = '', waBusy = false, waSeq = 0, waGen = 0;
async function refreshWhatsapp(force) {
  // Typing a name must not be wiped by the next refresh, and a hidden tab does not need to poll.
  if (!force && $('wa-list').contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return;
  if (!force && (waBusy || document.hidden)) return; // one request at a time
  const gen = waGen, seq = ++waSeq;
  waBusy = true;
  let r;
  try { r = await api('GET', '/whatsapp'); }
  catch (e) { if (gen === waGen) { overview.wa = 'error'; renderOverview(); } throw e; }
  finally { waBusy = false; }
  if (gen !== waGen || seq !== waSeq) return; // answered after a logout, or by a newer request
  overview.wa = {connected: r.items.filter(c => c.state === 'connected').length, total: r.items.length};
  renderOverview();
  waMax = r.max || waMax;
  $('wa-empty').hidden = r.items.length > 0;
  $('wa-add').disabled = r.items.length >= waMax;
  if (r.items.length >= waMax) $('wa-note').textContent = `Limite de ${waMax} conexões por empresa.`;
  else if ($('wa-note').textContent.startsWith('Limite')) $('wa-note').textContent = '';
  // Redraw only what changed: the same list leaves the focus, the QR code and open states alone.
  const sig = JSON.stringify(r.items);
  if (!force && sig === waSig) return;
  waSig = sig;
  const had = document.activeElement?.dataset?.wa; // keep the keyboard on the same button after a redraw
  $('wa-list').replaceChildren(...r.items.map(waRow));
  if (had) $('wa-list').querySelector(`[data-wa="${CSS.escape(had)}"]`)?.focus();
}

let settings;
const ABOUT = ['city', 'about-text', 'pickup', 'hours', 'payment'];
let aboutSnap = '';
const aboutNow = () => JSON.stringify(ABOUT.map(id => $(id).value));
const aboutDirty = () => aboutSnap !== '' && aboutNow() !== aboutSnap;
// The preview is local: it shows what the fields say now and never touches the public page.
function aboutPreview() {
  const empty = (id, text) => { $(id).textContent = text || 'Não informado'; $(id).classList.toggle('empty', !text); };
  $('sp-name').textContent = settings?.displayName || 'Sua loja';
  $('sp-city').textContent = $('city').value.trim();
  $('sp-city').hidden = !$('city').value.trim();
  $('sp-about').textContent = $('about-text').value.trim() || 'A descrição da sua empresa aparece aqui.';
  $('sp-about').classList.toggle('empty', !$('about-text').value.trim());
  empty('sp-pickup', $('pickup').value.trim());
  empty('sp-hours', $('hours').value.trim());
  empty('sp-payment', $('payment').value.trim());
  const d = aboutDirty();
  $('about-dirty').hidden = !d;
  $('about-discard').hidden = !d;
}
function fillAbout() {
  $('city').value = settings.city;
  $('about-text').value = settings.aboutText;
  $('pickup').value = settings.pickup; $('hours').value = settings.hours; $('payment').value = settings.payment;
  aboutSnap = aboutNow();
  aboutPreview();
}
async function loadAbout() {
  settings = await api('GET', '/settings');
  fillAbout();
  $('about').hidden = false;
}
$('about-form').addEventListener('input', aboutPreview);
$('about-discard').onclick = () => { fillAbout(); $('about-note').textContent = ''; $('city').focus(); };
window.addEventListener('beforeunload', e => { if (aboutDirty()) e.preventDefault(); });
$('about-form').onsubmit = guard(async e => {
  e.preventDefault();
  const current = await api('GET', '/settings'); // the name may have changed in another screen
  settings = await api('PUT', '/settings', {...current, city: $('city').value, aboutText: $('about-text').value, pickup: $('pickup').value, hours: $('hours').value, payment: $('payment').value});
  aboutSnap = aboutNow(); // saved: this is the new "as it is"
  aboutPreview();
  $('about-note').textContent = 'Apresentação salva. Já aparece na sua página.';
});

async function start() {
  const me = await api('GET', '/me');
  // /login is only the way in: with a session, the panel is at its own address.
  if (location.pathname === '/login') return location.replace('/painel');
  role = me.role;
  show(true);
  overview.store = 'loading'; overview.wa = 'loading'; overview.enabled = null;
  selectTab(location.hash.slice(1), 'replace');
  renderOverview();
  await loadMenu();
  const owner = role === 'OWNER';
  $('save').hidden = !owner;
  $('flow-fields').disabled = !owner; // the desk reads the flow, only the owner edits
  renderFlowBar();
  $('whatsapp').hidden = !owner;
  if (owner) {
    let slug = '';
    try { slug = (await api('GET', '/settings')).slug; } catch (e) { overview.store = 'error'; renderOverview(); throw e; }
    overview.store = !!slug; renderOverview();
    const url = `${location.origin}/${slug}`;
    $('storefront-link').href = url;
    $('storefront-open').href = url;
    $('storefront-link').textContent = url;
    $('storefront').hidden = false;
    $('storefront-copy').onclick = async () => {
      try { await navigator.clipboard.writeText(url); $('storefront-note').textContent = 'Endereço copiado.'; }
      catch { $('storefront-note').textContent = 'Não foi possível copiar. Selecione o endereço e copie.'; }
    };
    await loadAbout();
    await refreshWhatsapp();
    clearInterval(timer);
    timer = setInterval(guard(refreshWhatsapp), 3000);
  }
}

// Enter presses the sign-in button itself, without counting on the browser to send the form.
// click() does nothing while the button is disabled, so one sending at a time still holds.
$('login-form').addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.isComposing || e.target.tagName !== 'INPUT') return;
  e.preventDefault();
  if (!e.repeat) e.currentTarget.querySelector('button.wide').click();
});

$('login-form').onsubmit = event => {
  event.preventDefault();
  Acesso.say('login-status', '');
  // No rule for the password here: whatever already works keeps working. It is sent as typed.
  if (!Acesso.check({'login-email': Acesso.email, 'login-password': v => v ? '' : 'Informe sua senha.'})) return;
  const form = event.target;
  Acesso.busy(form, 'Entrando…', async () => {
    const answer = await Acesso.post('/auth/login', {email: form.email.value.trim(), password: form.password.value});
    if (answer?.status === 200) {
      form.reset();
      say('');
      try {
        await start();
        window.Tema?.load();
      } catch (e) { say(e.message, true); }
      return;
    }
    Acesso.say('login-status', !answer ? 'Não foi possível conectar. Tente novamente.'
      : answer.status === 401 ? 'E-mail ou senha incorretos.'
      : answer.status === 429 ? 'Muitas tentativas. Aguarde alguns minutos.'
      : 'Não foi possível entrar. Tente novamente.');
    $('login-password').focus();
  });
};
$('wa-form').onsubmit = guard(async e => {
  e.preventDefault();
  await api('POST', '/whatsapp/connections', {label: $('wa-label').value});
  $('wa-label').value = '';
  $('wa-note').textContent = 'Conexão adicionada: escaneie o QR code com o celular.';
  await refreshWhatsapp(true);
});
$('add-node').onclick = () => {
  let n = menu.nodes.length + 1;
  while (menu.nodes.some(x => x.id === 'tela-' + n)) n++;
  menu.nodes.push({id: 'tela-' + n, text: 'Escolha:', options: [{label: 'Montar meu bolo', action: 'order_link', text: ''}]});
  renderNodes();
};
$('save').onclick = guard(async () => {
  const now = current();
  menu = now.menu;
  if (editing.id) {
    await api('PUT', `/flows/${editing.id}`, {name: editing.name, enabled: now.enabled, menu});
    say(`Fluxo “${editing.name}” salvo.`);
  } else {
    await api('PUT', '/menu', {enabled: now.enabled, menu});
    overview.enabled = now.enabled;
    renderOverview();
    say('Menu salvo.');
  }
  savedSnap = JSON.stringify(current());
  await loadFlows();
});
$('link-form').onsubmit = async e => {
  e.preventDefault();
  if ($('link-submit').disabled) return; // one request at a time
  const form = e.target;
  $('link-submit').disabled = true;
  $('link-error').textContent = '';
  let data;
  try { data = await api('POST', '/links', {phone: form.phone.value, name: form.name.value}); }
  catch (err) { // what was typed stays, and trying again is a click
    $('link-error').textContent = err.message;
    $('link-submit').disabled = false;
    return;
  }
  $('link-url').textContent = data.url;
  $('link-send').href = data.whatsappUrl;
  $('link-note').textContent = '';
  $('link-form').hidden = true;
  $('link-result').hidden = false;
  $('link-copy').onclick = async () => {
    try { await navigator.clipboard.writeText(data.url); $('link-note').textContent = 'Link copiado. É só colar na conversa com o cliente.'; }
    catch { $('link-note').textContent = 'Não foi possível copiar automaticamente. Selecione o link acima e copie.'; }
  };
  $('link-copy').focus();
  say('Link de pedido gerado com sucesso.');
};

start().catch(() => show(false));
