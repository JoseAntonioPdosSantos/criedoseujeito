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

function show(logged) {
  $('login').hidden = logged;
  $('panel').hidden = !logged;
  window.PainelNav?.show(logged); // the other pages need the session
  if (!logged) { clearInterval(timer); window.Tema?.institutional(); } // the login never keeps a shop's identity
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
}

async function loadMenu() {
  const data = await api('GET', '/menu');
  menu = data.menu;
  $('enabled').checked = data.enabled;
  $('triggers').value = menu.triggers.join(', ');
  $('pause').value = menu.pauseHours;
  $('footer').value = menu.footer;
  $('footer').oninput = e => { menu.footer = e.target.value; preview(); };
  renderNodes();
}

// The shop's WhatsApp connections: none, one or several, each with its name, number and state.
const WA_STATE = {disconnected: 'Desconectada', connecting: 'Conectando…', pairing: 'Aguardando o QR code', connected: 'Conectada'};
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
  const armed = waArmed === c.id;
  const remove = el('button', {type: 'button', ariaLabel: `${armed ? 'Confirmar: remover' : 'Remover'} ${name}`, textContent: armed ? 'Confirmar: remover' : 'Remover', onclick: guard(async () => {
    if (!armed) { waArmed = c.id; setTimeout(() => { if (waArmed === c.id) { waArmed = ''; refreshWhatsapp(true); } }, 5000); return refreshWhatsapp(true); }
    waArmed = '';
    await api('DELETE', `/whatsapp/connections/${c.id}`);
    await refreshWhatsapp(true);
  })});
  const row = el('li', {className: 'wa-item', id: `wa-${c.id}`},
    el('div', {className: 'wa-name'}, el('strong', {textContent: name}), c.label && c.phone ? el('span', {className: 'hint', textContent: ` ${c.phone}`}) : ''),
    state,
    ...(c.state === 'pairing' ? [el('p', {className: 'hint', textContent: 'No celular: WhatsApp → Aparelhos conectados → Conectar um aparelho.'})] : []),
    ...(c.qr ? [el('img', {className: 'qr', src: c.qr, alt: `Código QR para conectar ${name}`})] : []),
    ...(c.error ? [el('p', {className: 'message error', role: 'alert', textContent: c.error})] : []),
    el('div', {className: 'wa-actions'}, rename, remove));
  return row;
}
async function refreshWhatsapp(force) {
  // Typing a name must not be wiped by the next refresh.
  if (!force && $('wa-list').contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return;
  const r = await api('GET', '/whatsapp');
  waMax = r.max || waMax;
  $('wa-empty').hidden = r.items.length > 0;
  $('wa-list').replaceChildren(...r.items.map(waRow));
  $('wa-add').disabled = r.items.length >= waMax;
  if (r.items.length >= waMax) $('wa-note').textContent = `Limite de ${waMax} conexões por empresa.`;
  else if ($('wa-note').textContent.startsWith('Limite')) $('wa-note').textContent = '';
}

let settings;
async function loadAbout() {
  settings = await api('GET', '/settings');
  $('city').value = settings.city;
  $('about-text').value = settings.aboutText;
  $('pickup').value = settings.pickup; $('hours').value = settings.hours; $('payment').value = settings.payment;
  $('about').hidden = false;
}
$('about-form').onsubmit = guard(async e => {
  e.preventDefault();
  settings = await api('PUT', '/settings', {...settings, city: $('city').value, aboutText: $('about-text').value, pickup: $('pickup').value, hours: $('hours').value, payment: $('payment').value});
  $('about-note').textContent = 'Apresentação salva. Já aparece na sua página.';
});

async function start() {
  const me = await api('GET', '/me');
  role = me.role;
  show(true);
  await loadMenu();
  const owner = role === 'OWNER';
  $('save').hidden = !owner;
  $('whatsapp').hidden = !owner;
  if (owner) {
    const url = `${location.origin}/${(await api('GET', '/settings')).slug}`;
    $('storefront-link').href = url;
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

$('login-form').onsubmit = guard(async e => {
  const form = e.target;
  await api('POST', '/auth/login', {email: form.email.value, password: form.password.value});
  form.reset();
  say('');
  await start();
  window.Tema?.load();
});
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
  menu.pauseHours = Number($('pause').value);
  menu.triggers = $('triggers').value.split(',').map(t => t.trim()).filter(Boolean);
  await api('PUT', '/menu', {enabled: $('enabled').checked, menu});
  say('Menu salvo.');
});
$('link-form').onsubmit = guard(async e => {
  const form = e.target;
  const data = await api('POST', '/links', {phone: form.phone.value, name: form.name.value});
  $('link-url').textContent = data.url;
  $('link-send').href = data.whatsappUrl;
  $('link-note').textContent = '';
  $('link-result').hidden = false;
  $('link-copy').onclick = async () => {
    try { await navigator.clipboard.writeText(data.url); $('link-note').textContent = 'Link copiado. É só colar na conversa com o cliente.'; }
    catch { $('link-note').textContent = 'Não foi possível copiar automaticamente. Selecione o link acima e copie.'; }
  };
  $('link-copy').focus();
  say('Link de pedido gerado com sucesso.');
});

start().catch(() => show(false));
