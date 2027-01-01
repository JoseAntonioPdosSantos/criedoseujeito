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
// "Já tenho conta", asked in a shop: the sign-in is shown even to who came by a link, and then the shop again.
const signingIn = new URLSearchParams(location.search).get('entrar') === '1';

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
  if (signingIn && me.via !== 'PASSWORD') {
    show('login');
    $('login-email').focus();
    return;
  }
  if (wanted && await openShop(wanted, true)) return;
  await home();
}

// The sections of the person's space, by the address after "#". A new one (decision 0057) is a link in the
// menu, a section with id view-<name> and a line here.
const VIEWS = {visao: showOverview, pedidos: showOrders, pedido: showOrder, lojas: showShops, perfil: () => {}, seguranca: showSecurity, privacidade: showRights};

const STATUS = {ENVIADO: 'Aguardando a loja', CONFIRMADO: 'Confirmado', RECUSADO: 'Não aceito', EXPIRADO: 'Sem resposta no prazo', CANCELADO: 'Cancelado'};
const brl = cents => (cents / 100).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});
const calendarDay = day => day.split('-').reverse().join('/');
// The pickup as the person reads it, in their own zone.
const when = o => o.startsAt && o.endsAt
  ? `${Fuso.date(o.startsAt)}, ${Fuso.date(o.startsAt, {hour: '2-digit', minute: '2-digit'})} às ${Fuso.date(o.endsAt, {hour: '2-digit', minute: '2-digit'})}`
  : o.endsAt ? `${Fuso.date(o.endsAt)}, até ${Fuso.date(o.endsAt, {hour: '2-digit', minute: '2-digit'})}` : calendarDay(o.day);
// The platform does not receive the payment: a value is what the order is worth, never what was paid.
const worth = v => `${v.kind === 'confirmado' ? 'Valor confirmado' : 'Valor estimado'}: ${brl(v.cents)}${v.partial ? ' + itens a calcular' : ''}`;

const orderLink = o => `#pedido/${encodeURIComponent(o.shop.slug)}/${encodeURIComponent(o.protocol)}`;
const orderRow = o => el('li', {className: 'order-row'},
  el('a', {href: orderLink(o)},
    el('strong', {textContent: o.shop.name}),
    el('span', {textContent: o.titles.join(', ') || 'Pedido'}),
    el('small', {textContent: `${o.protocol} · feito em ${Fuso.date(o.createdAt)} · para ${when(o)}`}),
    el('span', {className: 'order-state'}, el('b', {textContent: STATUS[o.status] || 'Situação não informada'}), el('span', {textContent: worth(o.value)}))));

// How a session by link is confirmed: writing to the platform when its number is connected, else the shop's code.
function waysToConfirm(direct) {
  $('confirm-direct').hidden = !direct;
  $('confirm-shop').hidden = direct;
}
$('confirm-other').onclick = () => { Prova.stop(); waysToConfirm(false); $('confirm-send').focus(); };
$('confirm-write').onclick = async () => {
  $('confirm-write').disabled = true;
  say('confirm-message', '');
  try {
    const offer = await call('POST', '/proof', {purpose: 'confirm'});
    Prova.show($('confirm-proof'), offer, {
      state: () => call('GET', '/proof?purpose=confirm'),
      done: async () => {
        await call('POST', '/proof/confirm', {});
        await refresh();
        await route(false);
      },
    });
  } catch (e) { fail('confirm-message', e); }
  $('confirm-write').disabled = false;
};

async function home() {
  await refresh();
  waysToConfirm(!!me.direct);
  $('fresh-box').hidden = !me.fresh;
  await window.Presentes.setup(me.gifts);
  show('home');
  await route(false);
}

async function refresh() {
  me = await call('GET', '/me');
  $('me-name').textContent = me.name || 'Minha conta';
  $('me-phone').textContent = `${me.handle ? `@${me.handle} · ` : ''}WhatsApp ${me.phone}`;
  $('name').value = me.name;
  $('handle').value = me.handle ? `@${me.handle}` : '';
  // Chosen once: afterwards it is only shown.
  $('handle').readOnly = !!me.handle;
  $('handle-sure-label').hidden = $('handle-save').hidden = !!me.handle || !me.space;
  $('space-off').hidden = me.space;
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
  $('delete-code-box').hidden = viaPassword;
  $('creds-submit').textContent = me.hasPassword ? 'Trocar e-mail e senha' : 'Salvar e-mail e senha';
}

// Shows the section of the address. `moved` takes the focus to it, as a new page would.
async function route(moved = true) {
  if ($('home').hidden) return;
  let [name, ...rest] = location.hash.slice(1).split('/');
  if (!Object.hasOwn(VIEWS, name)) name = 'visao';
  for (const view of document.querySelectorAll('[data-view]')) view.hidden = view.id !== `view-${name}`;
  if (name !== 'seguranca') Numero.stop();
  const current = name === 'pedido' ? 'pedidos' : name;
  for (const link of $('space-nav').querySelectorAll('a')) {
    if (link.getAttribute('href') === `#${current}`) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
  }
  say('space-message', '');
  // A session by link sees one shop until the code: said where that makes a difference, whether or not there is
  // anything elsewhere.
  $('confirm-box').hidden = me.allShops || !me.space || !['visao', 'pedidos', 'pedido', 'lojas', 'perfil'].includes(name);
  if (moved) $(`h-${name}`).focus({preventScroll: true});
  try {
    await VIEWS[name](...rest.map(decodeURIComponent));
  } catch (e) { fail('space-message', e); }
}
addEventListener('hashchange', () => void route());

// A session that ended takes back to the sign-in; anything else is said where it happened.
function fail(id, e) {
  if (e.status !== 401) { say(id, e.status ? e.message : 'Sem conexão. Tente de novo.', true); return; }
  show('login');
  say('login-message', 'A sua sessão terminou. Entre de novo.', true);
  $('login-email').focus();
}

async function showOverview() {
  const {orders} = await call('GET', '/orders');
  $('recent').replaceChildren(...orders.slice(0, 3).map(orderRow));
  $('recent-empty').hidden = orders.length > 0;
  $('recent-all').hidden = orders.length === 0;
}

let next = '', asked = 0;
async function loadOrders(more) {
  const mine = ++asked;
  const params = new URLSearchParams();
  if ($('filter-shop').value) params.set('shop', $('filter-shop').value);
  if ($('filter-status').value) params.set('status', $('filter-status').value);
  if (more) params.set('cursor', next);
  else { $('orders').replaceChildren(); $('orders-more').hidden = true; $('orders-empty').textContent = 'Carregando…'; $('orders-empty').hidden = false; }
  const page = await call('GET', `/orders?${params}`);
  if (mine !== asked) return; // the filters changed meanwhile
  next = page.next;
  $('orders').append(...page.orders.map(orderRow));
  $('orders-more').hidden = !next;
  $('orders-empty').hidden = $('orders').children.length > 0;
  $('orders-empty').textContent = params.size ? 'Nenhum pedido com este filtro.' : 'Você ainda não tem pedidos aqui.';
}
$('filter-status').append(...Object.entries(STATUS).map(([value, textContent]) => el('option', {value, textContent})));

async function showOrders() {
  const {shops} = await call('GET', '/shops');
  const chosen = $('filter-shop').value;
  $('filter-shop').replaceChildren(el('option', {value: '', textContent: 'Todas as lojas'}),
    ...shops.map(s => el('option', {value: s.slug, textContent: s.name})));
  $('filter-shop').value = shops.some(s => s.slug === chosen) ? chosen : '';
  await loadOrders(false);
}
for (const id of ['filter-shop', 'filter-status']) $(id).onchange = () => loadOrders(false).catch(e => fail('space-message', e));
$('orders-more').onclick = async () => {
  $('orders-more').disabled = true;
  try { await loadOrders(true); } catch (e) { fail('space-message', e); }
  $('orders-more').disabled = false;
};

async function showOrder(slug, protocol) {
  $('order').replaceChildren(el('p', {className: 'hint', role: 'status', textContent: 'Carregando…'}));
  $('h-pedido').textContent = 'Pedido';
  let o;
  try {
    o = await call('GET', `/orders/${encodeURIComponent(slug || '')}/${encodeURIComponent(protocol || '')}`);
  } catch (e) {
    if (e.status !== 404) throw e;
    $('order').replaceChildren(el('p', {textContent: 'Pedido não encontrado.'}));
    return;
  }
  $('h-pedido').textContent = `Pedido ${o.protocol}`;
  const fact = (term, text) => text ? [el('dt', {textContent: term}), el('dd', {textContent: text})] : [];
  const estimate = o.value.ceilingCents > o.value.cents
    ? `O valor final segue o que for pesado e fica entre ${brl(o.value.floorCents)} e ${brl(o.value.ceilingCents)}.` : '';
  $('order').replaceChildren(
    el('p', {className: 'order-shop'}, el('strong', {textContent: o.shop.name}),
      o.shop.available ? el('a', {href: `/${o.shop.slug}`, textContent: 'Ver a loja'}) : el('small', {textContent: 'A loja não está recebendo pedidos por aqui.'})),
    el('dl', {className: 'facts-list'},
      ...fact('Situação', STATUS[o.status] || 'Não informada'),
      ...fact('Pedido feito em', Fuso.dateTime(o.createdAt)),
      ...fact('Resposta da loja em', o.decidedAt ? Fuso.dateTime(o.decidedAt) : ''),
      ...fact('Mensagem da loja', o.note),
      ...fact('Data pedida', when(o)),
      ...fact('Como receber', o.delivery ? `Entrega${o.zone ? `: ${o.zone}` : ''}` : 'Retirada'),
      ...fact('Endereço de entrega', o.address),
      ...fact('Frase no produto', o.cakeMessage),
      ...fact('Observações', o.notes)),
    el('ul', {className: 'order-items'},
      ...o.items.map(i => el('li', {}, el('span', {}, el('strong', {textContent: i.title}),
        el('small', {textContent: i.details.map(d => d.value).filter(Boolean).join(' · ')})), el('span', {textContent: brl(i.totalCents)}))),
      ...o.ready.map(i => el('li', {}, el('span', {}, el('strong', {textContent: i.name}), el('small', {textContent: 'Pronta entrega'})),
        el('span', {textContent: `${i.quantity} un.`})))),
    el('p', {className: 'order-value', textContent: worth(o.value)}),
    ...(estimate ? [el('p', {className: 'hint', textContent: estimate})] : []),
    el('p', {className: 'hint', textContent: 'Pagamento não registrado na plataforma: é combinado direto com a loja.'}),
    ...(o.erased ? [el('p', {className: 'hint', textContent: 'Os dados pessoais deste pedido já foram apagados pelo prazo de guarda.'})]
      : o.private ? [el('p', {className: 'hint', textContent: 'Endereço e observações só aparecem para quem entra com e-mail e senha.'})] : []),
    ...(o.repeatable ? [el('button', {type: 'button', className: 'primary', textContent: 'Pedir de novo',
      onclick: () => openShop(o.shop.slug, false, o.protocol)}),
      el('p', {className: 'hint', textContent: 'O pedido abre no montador com os preços e as opções de hoje. Nada é enviado antes de você confirmar.'})] : []),
  );
}

async function showShops() {
  const {shops} = await call('GET', '/shops');
  $('shops-empty').hidden = shops.length > 0;
  $('shops').replaceChildren(...shops.map(s => {
    const last = s.lastOrderAt ? Fuso.date(s.lastOrderAt) : '';
    const info = s.orders ? `${s.orders} ${s.orders === 1 ? 'pedido' : 'pedidos'} · último em ${last}` : 'Ainda sem pedidos';
    return el('li', {className: 'shop'},
      el('div', {className: 'shop-main'}, el('strong', {textContent: s.name}), el('small', {textContent: info}),
        s.available ? null : el('small', {textContent: 'A loja não está recebendo pedidos por aqui.'})),
      s.available ? el('a', {className: 'button', href: `/${s.slug}`, textContent: 'Ver a loja', 'aria-label': `Ver a loja ${s.name}`}) : null,
      s.available ? el('button', {type: 'button', className: 'primary', textContent: 'Abrir loja', 'aria-label': `Abrir loja ${s.name}`,
        onclick: () => openShop(s.slug)}) : null);
  }));
}

async function showSecurity() {
  await Promise.all([showSessions(), Numero.show()]);
}

async function showSessions() {
  const {sessions} = await call('GET', '/sessions');
  say('sessions-message', '');
  $('sessions').replaceChildren(...sessions.map(s => el('li', {},
    el('strong', {textContent: s.current ? 'Este aparelho' : 'Outra sessão'}),
    el('small', {textContent: `Entrou ${s.via === 'PASSWORD' ? 'com e-mail e senha' : 'pelo link do WhatsApp'} em ${Fuso.dateTime(s.createdAt)}`}))));
  $('end-others').hidden = sessions.length < 2;
}
$('end-others').onclick = async () => {
  try {
    await call('DELETE', '/sessions');
    await showSessions();
    // A session of only a link ends only the others opened by a link (decision 0061).
    say('sessions-message', (await call('GET', '/sessions')).sessions.length > 1
      ? 'As sessões abertas pelo link foram encerradas. Para encerrar as outras, entre com e-mail e senha.'
      : 'As outras sessões foram encerradas.');
  } catch (e) { fail('sessions-message', e); }
};

$('handle-form').onsubmit = async event => {
  event.preventDefault();
  if (me.handle) return;
  if (!$('handle').value.trim()) { say('handle-message', 'Escreva o @ que você quer.', true); return; }
  if (!$('handle-sure').checked) { say('handle-message', 'Marque que você entende que o @ é para sempre.', true); return; }
  try {
    await call('PUT', '/handle', {handle: $('handle').value, permanent: true});
    await refresh();
    say('handle-message', '@ criado.');
  } catch (e) { fail('handle-message', e); }
};

$('confirm-send').onclick = async () => {
  $('confirm-send').disabled = true;
  try {
    const sent = await call('POST', '/code');
    say('confirm-message', `Código enviado pelo WhatsApp de ${sent.name}.`);
    $('confirm-code').focus();
  } catch (e) { fail('confirm-message', e); }
  $('confirm-send').disabled = false;
};
$('confirm-form').onsubmit = async event => {
  event.preventDefault();
  if (!$('confirm-code').value.trim()) { say('confirm-message', 'Digite o código recebido.', true); return; }
  try {
    await call('POST', '/confirm', {code: $('confirm-code').value});
    $('confirm-code').value = '';
    say('confirm-message', '');
    await refresh();
    await route(false);
  } catch (e) { fail('confirm-message', e); }
};

// repeat: the order to start again from, once inside the shop.
// The person's rights over what the account keeps. The server asks for the password; this only shows it.
const PURPOSES = {GIFT: 'Receber surpresas', GIFT_TASTES: 'Usar meus gostos nas surpresas', HEALTH_SELF: 'Usar minhas alergias', HEALTH_GIFT: 'Usar minhas alergias em presentes'};
async function showRights() {
  const open = me.via === 'PASSWORD';
  $('rights').hidden = !open;
  $('rights-locked').hidden = open;
  if (!open) return;
  try {
    const {consents} = await call('GET', '/privacy');
    const live = [...new Set(consents.filter(c => !c.revokedAt).map(c => c.purpose))];
    $('rights-consents').replaceChildren(...(live.length ? live.map(purpose => el('li', {},
      el('strong', {textContent: PURPOSES[purpose] || purpose}),
      el('button', {type: 'button', className: 'button', textContent: 'Retirar', 'aria-label': `Retirar autorização: ${PURPOSES[purpose] || purpose}`,
        onclick: async () => {
          try {
            await call('DELETE', `/privacy/consents/${purpose}`);
            await showRights();
            say('rights-message', 'Autorização retirada.');
          } catch (e) { fail('rights-message', e); }
        }}))) : [el('li', {textContent: 'Nenhuma autorização em vigor.'})]));
  } catch (e) { fail('rights-message', e); }
}
$('export-form').onsubmit = async event => {
  event.preventDefault();
  say('rights-message', 'Preparando o arquivo…');
  try {
    const copy = await call('POST', '/privacy/export', {password: $('export-password').value});
    const url = URL.createObjectURL(new Blob([JSON.stringify(copy, null, 2)], {type: 'application/json'}));
    el('a', {href: url, download: 'meus-dados.json'}).click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
    $('export-password').value = '';
    say('rights-message', copy.partial ? 'Arquivo baixado. Parte dos pedidos ficou de fora.' : 'Arquivo baixado.');
  } catch (e) { fail('rights-message', e); }
};

async function openShop(slug, quiet, repeat) {
  try {
    const {url} = await call('POST', `/shops/${encodeURIComponent(slug)}/open`);
    location.assign(repeat ? `${url}?repetir=${encodeURIComponent(repeat)}` : url);
    return true;
  } catch (e) {
    if (!quiet) fail('space-message', e);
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

Numero.setup();

// "Já tenho conta" and the sign-in asked for in Security: after entering, the change of number.
let moving = false;
function signInToMove() {
  moving = true;
  show('login');
  say('login-message', 'Entre na sua conta para trocar o número.');
  $('login-email').focus();
}
$('have-account').onclick = signInToMove;
$('number-login').onclick = signInToMove;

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
    if (moving) { moving = false; history.replaceState(null, '', '#seguranca'); await home(); }
    else if (!wanted || !(await openShop(wanted, true))) await home();
  } catch (e) {
    say('login-message', e.status === 429 ? 'Muitas tentativas. Aguarde alguns minutos.' : e.message, true);
  }
  $('login-submit').disabled = false;
};

$('name-form').onsubmit = async event => {
  event.preventDefault();
  try {
    await call('PUT', '/profile', {name: $('name').value});
    await refresh();
    say('name-message', 'Nome salvo.');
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
    await refresh();
  } catch (e) { say('photo-message', e.message, true); }
};
$('photo-remove').onclick = async () => {
  try { await call('DELETE', '/photo'); say('photo-message', ''); await refresh(); } catch (e) { say('photo-message', e.message, true); }
};

// The code and the shop that sent it, for who entered by a link. A new code replaces the one before.
let codeShop = '';
const proof = input => ({code: $(input).value.trim(), codeShop});
for (const [button, message, input] of [['code-send', 'code-message', 'creds-code'], ['delete-code-send', 'delete-code-message', 'delete-code']]) {
  $(button).onclick = async () => {
    $(button).disabled = true;
    try {
      const sent = await call('POST', '/code');
      codeShop = sent.shop;
      say(message, `Código enviado pelo WhatsApp de ${sent.name}.`);
      $(input).focus();
    } catch (e) { say(message, e.message, true); }
    $(button).disabled = false;
  };
}

$('creds-form').onsubmit = async event => {
  event.preventDefault();
  const email = $('creds-email').value.trim(), password = $('creds-password').value;
  if (!email) { say('creds-message', 'Informe o e-mail.', true); $('creds-email').focus(); return; }
  if (Campos.password.problem(password)) { say('creds-message', Campos.password.problem(password), true); $('creds-password').focus(); return; }
  $('creds-submit').disabled = true;
  try {
    await call('PUT', '/credentials', {email, password, currentPassword: $('creds-current').value, ...proof('creds-code')});
    $('creds-password').value = ''; $('creds-current').value = ''; $('creds-code').value = '';
    await refresh();
    $('confirm-box').hidden = true;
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
    await call('DELETE', '', {currentPassword: $('delete-current').value, ...proof('delete-code')});
    location.assign('/conta');
  } catch (e) {
    delete button.dataset.armed;
    button.textContent = 'Excluir minha conta';
    say('delete-message', e.message, true);
  }
};

void start();
