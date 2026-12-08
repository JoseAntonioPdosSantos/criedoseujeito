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
  if (!logged) clearInterval(timer);
}

// el builds an element; text from the shop never becomes HTML.
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}
const field = (label, input) => el('label', {}, label, input);
const bind = (tag, object, key, props = {}) => el(tag, {...props, value: object[key] ?? '',
  oninput: e => { object[key] = e.target.value; preview(); }});

function renderNodes() {
  $('nodes').replaceChildren(...menu.nodes.map((node, i) => {
    const set = el('fieldset', {}, el('legend', {}, i === 0 ? 'Tela inicial' : `Tela "${node.id}"`),
      field('Mensagem', bind('textarea', node, 'text', {maxLength: 1000})));
    node.options.forEach((option, j) => {
      const action = el('select', {onchange: e => { option.action = e.target.value; renderNodes(); }},
        ...Object.entries(ACTIONS).map(([value, label]) => el('option', {value, textContent: label})));
      action.value = option.action;
      const box = el('div', {className: 'option'}, field(`Opção ${j + 1}`, bind('input', option, 'label', {maxLength: 60})), field('O que faz', action));
      if (option.action === 'submenu') {
        const target = el('select', {onchange: e => { option.target = e.target.value; }},
          ...menu.nodes.map(n => el('option', {value: n.id, textContent: n.id})));
        target.value = option.target || menu.nodes[0].id;
        option.target = target.value;
        box.append(field('Qual tela', target));
      } else {
        box.append(field(option.action === 'text' ? 'Resposta' : 'Texto antes (opcional)', bind('textarea', option, 'text', {maxLength: 1000})));
      }
      box.append(el('button', {type: 'button', textContent: 'Remover opção', onclick: () => { node.options.splice(j, 1); renderNodes(); }}));
      set.append(box);
    });
    if (node.options.length < 9) set.append(el('button', {type: 'button', textContent: '+ Opção',
      onclick: () => { node.options.push({label: 'Nova opção', action: 'text', text: ''}); renderNodes(); }}));
    if (i > 0) set.append(el('button', {type: 'button', textContent: 'Remover tela', onclick: () => { menu.nodes.splice(i, 1); renderNodes(); }}));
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
  $('any').checked = menu.answerAnyMessage;
  $('triggers').value = menu.triggers.join(', ');
  $('pause').value = menu.pauseHours;
  $('footer').value = menu.footer;
  $('footer').oninput = e => { menu.footer = e.target.value; preview(); };
  renderNodes();
}

async function refreshWhatsapp() {
  const s = await api('GET', '/whatsapp');
  $('wa-status').textContent = {disconnected: 'Desconectado.', connecting: 'Conectando…',
    pairing: 'No celular: WhatsApp → Aparelhos conectados → Conectar um aparelho.',
    connected: `Conectado: ${s.phone}`}[s.state] + (s.error ? ' ' + s.error : '');
  $('wa-qr').hidden = !s.qr;
  if (s.qr) $('wa-qr').src = s.qr;
  $('wa-pair').hidden = s.state !== 'disconnected';
  $('wa-logout').hidden = s.state === 'disconnected';
}

async function start() {
  const me = await api('GET', '/me');
  role = me.role;
  show(true);
  await loadMenu();
  const owner = role === 'OWNER';
  $('save').hidden = !owner;
  $('whatsapp').hidden = !owner;
  if (owner) {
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
});
$('logout').onclick = guard(async () => { await api('POST', '/auth/logout'); show(false); say('Você saiu.'); });
$('wa-pair').onclick = guard(async () => { await api('POST', '/whatsapp/pair'); await refreshWhatsapp(); });
$('wa-logout').onclick = guard(async () => { await api('POST', '/whatsapp/logout'); await refreshWhatsapp(); });
$('add-node').onclick = () => {
  let n = menu.nodes.length + 1;
  while (menu.nodes.some(x => x.id === 'tela-' + n)) n++;
  menu.nodes.push({id: 'tela-' + n, text: 'Escolha:', options: [{label: 'Montar meu bolo', action: 'order_link', text: ''}]});
  renderNodes();
};
$('save').onclick = guard(async () => {
  menu.answerAnyMessage = $('any').checked;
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
  $('link-send').hidden = false;
  say('Link gerado.');
});

start().catch(() => show(false));
