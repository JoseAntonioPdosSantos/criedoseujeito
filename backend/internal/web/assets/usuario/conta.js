'use strict';
// The customer's account: the shops where they ordered, a photo, and the e-mail
// and password that let them enter without a link. Everything is decided by the
// server; this only shows it.
const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const node = document.createElement(tag);
  // aria-* and data-* are attributes; the rest are properties.
  for (const [key, value] of Object.entries(props)) {
    if (key.includes('-')) node.setAttribute(key, value); else node[key] = value;
  }
  node.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false));
  return node;
};
const say = (id, text, error) => { const n = $(id); n.textContent = text; n.classList.toggle('error', !!error); n.classList.toggle('ok', !error && !!text); };

// The shop the person came from, if any: after entering, they are taken to it.
const wanted = new URLSearchParams(location.search).get('loja') || '';

async function call(method, path, body) {
  const init = {method, headers: {}};
  if (body instanceof Blob) init.body = body;
  else if (body !== undefined) { init.headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(body); }
  const res = await fetch('/api/v1/account' + path, init);
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw Object.assign(new Error(data?.errors?.[0]?.message || data?.title || 'Não foi possível concluir.'), {status: res.status, code: data?.code});
  return data;
}

const show = which => { for (const id of ['loading', 'login', 'home']) $(id).hidden = id !== which; };
let me;

async function start() {
  try {
    me = await call('GET', '/me');
  } catch (e) {
    if (e.status !== 401) { $('loading').textContent = 'Não foi possível carregar. Tente de novo.'; return; }
    show('login');
    $('login-email').focus();
    return;
  }
  if (wanted && await openShop(wanted, true)) return;
  await home();
}

async function home() {
  me = await call('GET', '/me');
  show('home');
  $('me-name').textContent = me.name || 'Minha conta';
  $('me-phone').textContent = `WhatsApp ${me.phone}`;
  $('name').value = me.name;
  const avatar = $('avatar');
  if (me.hasPhoto) avatar.replaceChildren(el('img', {src: `/api/v1/account/photo?t=${Date.now()}`, alt: '', width: 84, height: 84}));
  else avatar.textContent = (me.name || '?').trim().slice(0, 1).toUpperCase();
  $('photo-remove').hidden = !me.hasPhoto;

  // The way in without a link.
  const viaPassword = me.hasPassword && me.via === 'PASSWORD';
  $('creds-intro').textContent = !me.hasPassword
    ? 'Cadastre um e-mail e uma senha para entrar aqui sem precisar do link do WhatsApp. Sem isso, só o link entra na sua conta.'
    : me.via === 'LINK'
      ? `O seu e-mail é ${me.email}. Como você entrou pelo link do WhatsApp, pode definir uma nova senha com um código em vez da antiga.`
      : `O seu e-mail é ${me.email}. Para trocar, digite a senha atual.`;
  $('code-box').hidden = me.via !== 'LINK';
  $('creds-email').value = me.email || '';
  $('current-label').hidden = !viaPassword;
  $('creds-current').required = viaPassword;
  $('delete-label').hidden = !viaPassword;
  $('delete-hint').hidden = viaPassword;
  $('creds-submit').textContent = me.hasPassword ? 'Trocar e-mail e senha' : 'Salvar e-mail e senha';

  const {shops} = await call('GET', '/shops');
  $('shops-empty').hidden = shops.length > 0;
  $('shops').replaceChildren(...shops.map(s => {
    const last = s.lastOrderAt ? Fuso.date(s.lastOrderAt) : '';
    const info = s.orders ? `${s.orders} ${s.orders === 1 ? 'pedido' : 'pedidos'} · último em ${last}` : 'Ainda sem pedidos';
    return el('li', {className: 'shop'},
      el('div', {className: 'shop-main'}, el('strong', {textContent: s.name}), el('small', {textContent: info})),
      el('button', {type: 'button', className: 'primary', textContent: 'Abrir loja', 'aria-label': `Abrir loja ${s.name}`,
        onclick: () => openShop(s.slug)}));
  }));
}

async function openShop(slug, quiet) {
  try {
    const {url} = await call('POST', `/shops/${encodeURIComponent(slug)}/open`);
    location.assign(url);
    return true;
  } catch (e) {
    if (!quiet) say('shops-message', e.message, true);
    return false;
  }
}

// Enter presses the sign-in button itself, without counting on the browser to send the form.
// click() does nothing while the button is disabled, so one sending at a time still holds.
$('login-form').addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.isComposing || e.target.tagName !== 'INPUT') return;
  e.preventDefault();
  if (!e.repeat) e.currentTarget.querySelector('#login-submit').click();
});

$('login-form').onsubmit = async event => {
  event.preventDefault();
  const email = $('login-email').value.trim(), password = $('login-password').value;
  if (!email || !password) { say('login-message', 'Informe o e-mail e a senha.', true); return; }
  $('login-submit').disabled = true;
  say('login-message', 'Entrando…');
  try {
    await call('POST', '/login', {email, password});
    say('login-message', '');
    $('login-password').value = '';
    if (!wanted || !(await openShop(wanted, true))) await home();
  } catch (e) {
    say('login-message', e.status === 429 ? 'Muitas tentativas. Aguarde alguns minutos.' : e.message, true);
  }
  $('login-submit').disabled = false;
};

$('name-form').onsubmit = async event => {
  event.preventDefault();
  try {
    await call('PUT', '/profile', {name: $('name').value});
    say('name-message', 'Nome salvo.');
    await home();
  } catch (e) { say('name-message', e.message, true); }
};

$('photo-input').onchange = async () => {
  const file = $('photo-input').files[0];
  $('photo-input').value = '';
  if (!file) return;
  say('photo-message', 'Enviando a foto…');
  try {
    await call('POST', '/photo', await Foto.reduzir(file));
    say('photo-message', '');
    await home();
  } catch (e) { say('photo-message', e.message, true); }
};
$('photo-remove').onclick = async () => {
  try { await call('DELETE', '/photo'); say('photo-message', ''); await home(); } catch (e) { say('photo-message', e.message, true); }
};

// The code and the shop that sent it, for who entered by a link.
let codeShop = '';
const proof = () => ({code: $('creds-code').value.trim(), codeShop});
$('code-send').onclick = async () => {
  $('code-send').disabled = true;
  try {
    const sent = await call('POST', '/code');
    codeShop = sent.shop;
    say('code-message', `Código enviado pelo WhatsApp de ${sent.name}.`);
    $('creds-code').focus();
  } catch (e) { say('code-message', e.message, true); }
  $('code-send').disabled = false;
};

$('creds-form').onsubmit = async event => {
  event.preventDefault();
  const email = $('creds-email').value.trim(), password = $('creds-password').value;
  if (!email) { say('creds-message', 'Informe o e-mail.', true); $('creds-email').focus(); return; }
  if (Campos.password.problem(password)) { say('creds-message', Campos.password.problem(password), true); $('creds-password').focus(); return; }
  $('creds-submit').disabled = true;
  try {
    await call('PUT', '/credentials', {email, password, currentPassword: $('creds-current').value, ...proof()});
    $('creds-password').value = ''; $('creds-current').value = ''; $('creds-code').value = '';
    await home();
    say('creds-message', 'Pronto: agora você entra com este e-mail e esta senha.');
  } catch (e) { say('creds-message', e.message, true); }
  $('creds-submit').disabled = false;
};

$('logout').onclick = async () => {
  try { await call('POST', '/logout'); } catch { /* leaving anyway */ }
  location.assign('/conta');
};

// Two taps: the first only asks.
$('delete').onclick = async () => {
  const button = $('delete');
  if (!button.dataset.armed) { button.dataset.armed = '1'; button.textContent = 'Tocar de novo para excluir'; return; }
  try {
    await call('DELETE', '', {currentPassword: $('delete-current').value, ...proof()});
    location.assign('/conta');
  } catch (e) {
    delete button.dataset.armed;
    button.textContent = 'Excluir minha conta';
    say('delete-message', e.message, true);
  }
};

void start();
