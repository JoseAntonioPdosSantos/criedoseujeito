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
  $('menu').hidden = !logged; // the other pages need the session
  if (!logged) { clearInterval(timer); window.Tema?.institutional(); } // the login never keeps a shop's identity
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
