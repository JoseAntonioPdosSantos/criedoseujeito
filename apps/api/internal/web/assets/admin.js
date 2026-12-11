'use strict';
const $ = id => document.getElementById(id);
const SOURCES = {SELF: 'Cadastro pelo link', ADMIN: 'Cadastrada por você', CLI: 'Linha de comando'};
const STATUSES = {ATIVA: 'Ativa', SUSPENSA: 'Suspensa', PENDENTE: 'Pendente', REJEITADA: 'Rejeitada', ENCERRADA: 'Encerrada'};
let offset = 0, timer;

function say(text, error) {
  $('message').textContent = text;
  $('message').classList.toggle('error', !!error);
}
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}
async function api(method, path, body) {
  const res = await fetch('/api/v1/admin' + path, {method,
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
  $('home').hidden = !logged;
}
const day = iso => new Date(iso).toLocaleDateString('pt-BR');

function countsOf(data) {
  const c = data.counts;
  const total = Object.values(c).reduce((a, b) => a + b, 0);
  const cell = (label, value) => el('li', {}, el('small', {textContent: label}), el('strong', {textContent: String(value)}));
  $('counts').replaceChildren(cell('Empresas', total), cell('Ativas', c.ATIVA || 0), cell('Suspensas', c.SUSPENSA || 0),
    cell('Novas em 7 dias', data.createdSince['7d']), cell('Novas em 30 dias', data.createdSince['30d']));
}

function row(shop) {
  const suspended = shop.status === 'SUSPENSA';
  const canToggle = shop.status === 'ATIVA' || suspended;
  const button = el('button', {type: 'button', textContent: suspended ? 'Reativar' : 'Suspender', onclick: guard(async () => {
    if (!suspended && !button.dataset.armed) { // suspending asks twice
      button.dataset.armed = '1';
      button.textContent = 'Confirmar: suspender';
      setTimeout(() => { if (button.isConnected) { delete button.dataset.armed; button.textContent = 'Suspender'; } }, 4000);
      return;
    }
    await api('POST', `/shops/${shop.id}/status`, {status: suspended ? 'ATIVA' : 'SUSPENSA'});
    say(suspended ? `${shop.name} reativada.` : `${shop.name} suspensa: ninguém entra no painel.`);
    await load(true);
  })});
  return el('li', {className: 'shop' + (suspended ? ' off' : '')},
    el('div', {className: 'shop-main'},
      el('strong', {textContent: shop.name}),
      el('small', {textContent: `/${shop.slug} · ${shop.ownerEmail}${shop.ownerName ? ' · ' + shop.ownerName : ''}`}),
      el('small', {textContent: `${SOURCES[shop.source] || shop.source} em ${day(shop.createdAt)}`})),
    el('span', {className: 'badge' + (shop.status === 'ATIVA' ? '' : ' off'), textContent: STATUSES[shop.status] || shop.status}),
    ...(canToggle ? [button] : []));
}

async function load(reset) {
  if (reset) offset = 0;
  const params = new URLSearchParams({q: $('q').value, status: $('status').value, offset: String(offset)});
  const data = await api('GET', '/shops?' + params);
  countsOf(data);
  const rows = data.shops.map(row);
  if (reset) $('shops').replaceChildren(...rows); else $('shops').append(...rows);
  offset += data.shops.length;
  $('more').hidden = !data.more;
  $('empty').hidden = $('shops').children.length > 0;
}

$('login-form').onsubmit = guard(async e => {
  const f = e.target;
  await api('POST', '/auth/login', {email: f.email.value, password: f.password.value});
  f.password.value = '';
  say('');
  show(true);
  await load(true);
});
$('logout').onclick = guard(async () => { await api('POST', '/auth/logout'); show(false); });
$('more').onclick = guard(() => load(false));
$('filter').onsubmit = e => e.preventDefault();
const search = () => { clearTimeout(timer); timer = setTimeout(() => load(true).catch(e => say(e.message, true)), 250); };
$('q').oninput = search;
$('status').onchange = search;

$('create-form').onsubmit = guard(async e => {
  const f = e.target;
  const made = await api('POST', '/shops', {shopName: f.shopName.value, ownerName: f.ownerName.value, email: f.email.value});
  f.reset();
  const box = $('created');
  box.hidden = false;
  box.replaceChildren(
    el('p', {}, el('strong', {textContent: 'Empresa cadastrada.'}), ' Guarde a senha agora: ela não será mostrada de novo.'),
    el('dl', {}, el('dt', {textContent: 'E-mail'}), el('dd', {textContent: made.email}),
      el('dt', {textContent: 'Senha provisória'}), el('dd', {className: 'secret', textContent: made.password}),
      el('dt', {textContent: 'Painel'}), el('dd', {textContent: location.origin + '/painel'})),
    el('button', {type: 'button', textContent: 'Copiar e-mail e senha', onclick: () =>
      navigator.clipboard?.writeText(`${made.email}\n${made.password}`).then(() => say('Copiado.'), () => say('Não foi possível copiar: selecione o texto.', true))}));
  say('');
  await load(true);
});

(async () => {
  try {
    await api('GET', '/me');
    show(true);
    await load(true);
  } catch { show(false); }
})();
