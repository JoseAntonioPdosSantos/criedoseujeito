'use strict';
const $ = id => document.getElementById(id);
// A message about a field sits under it; the others sit above the button.
let said = 0; // counts the messages, so a late one never replaces a newer one
function say(text, error, where = 'message', field) {
  said++;
  const box = $(where);
  box.textContent = text;
  box.classList.toggle('error', !!error);
  if (where !== 'message') return;
  for (const input of $('form').querySelectorAll('input, fieldset')) input.removeAttribute('aria-invalid');
  if (field && field !== 'terms' && field !== 'captcha') {
    $(field).setAttribute('aria-invalid', 'true');
    ($(field).closest('.field') || $(field)).append(box);
  } else if ($('step-2').hidden) $('next').before(box);
  else $('submit').before(box);
}

// The field a message is about gets the focus, so a person on a phone sees what to fix.
const FIELDS = {kind: 'kind', cnpj: 'cnpj', shopName: 'shopName', slug: 'shopName', ownerName: 'ownerName', phone: 'phone', email: 'email', password: 'password', acceptTerms: 'terms', captcha: 'captcha'};
const FIRST = ['kind', 'cnpj', 'shopName']; // the fields of the first step
const kind = () => $('form').querySelector('input[name=kind]:checked')?.value || '';
const bare = v => v.toUpperCase().replace(/[^0-9A-Z]/g, '');

// The same rules as the server, to say what is wrong before sending. The server checks again.
const realName = v => /^[\p{L}\p{N}]/u.test(v) && /\p{L}/u.test(v) && (v.match(/[\p{L}\p{N}]/gu) || []).length >= 2;
const EMAIL = /^[a-z0-9!#$%&'*+/=?^_{|}~-]+(\.[a-z0-9!#$%&'*+/=?^_{|}~-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i;
const CHECKS = {
  shopName: v => !v.trim() ? 'Informe o nome da sua loja.' : !realName(v.trim()) ? 'O nome da loja precisa começar por letra ou número e ter pelo menos duas.' : '',
  ownerName: v => !v.trim() ? 'Informe seu nome completo.' : !realName(v.trim()) || v.trim().split(/\s+/).length < 2 ? 'Informe seu nome completo.' : '',
  phone: v => ![10, 11, 12, 13].includes(v.replace(/\D/g, '').length) ? 'Informe o celular com DDD, ex.: (99) 9 9999-9999.' : '',
  email: v => !v.trim() ? 'Informe o seu e-mail.' : !EMAIL.test(v.trim()) ? 'Informe um e-mail válido, como nome@provedor.com.' : '',
  password: v => Campos.password.problem(v),
};
// Leaving a field already says what is wrong with it. While something is being pressed the page stays still,
// otherwise the message would push the button away from under the finger.
let pressing = false;
addEventListener('pointerdown', () => { pressing = true; }, true);
for (const end of ['pointerup', 'pointercancel']) addEventListener(end, () => setTimeout(() => { pressing = false; }), true);
addEventListener('click', () => { pressing = false; }, true); // whatever was pressed has been
// A message about a field leaves as soon as the field is right.
$('form').addEventListener('input', e => {
  const id = e.target.id;
  if (e.target.getAttribute('aria-invalid') !== 'true') return;
  const fixed = id === 'cnpj' ? bare(e.target.value).length === 14 : CHECKS[id] && !CHECKS[id](e.target.value);
  if (fixed) say('');
});
for (const [id, check] of Object.entries(CHECKS)) {
  $(id).onblur = () => {
    const before = said;
    const show = () => { if (said !== before) return; const text = $(id).value && check($(id).value); if (text) say(text, true, 'message', id); else if ($(id).closest('.field').contains($('message'))) say(''); };
    if (pressing) addEventListener('pointerup', () => setTimeout(show), {once: true});
    else show();
  };
}

$('reveal').onclick = () => {
  const show = $('password').type === 'password';
  $('password').type = show ? 'text' : 'password';
  $('reveal').setAttribute('aria-pressed', show);
  $('reveal').setAttribute('aria-label', show ? 'Ocultar senha' : 'Mostrar senha');
};

// ---- the two steps ----
// The one way of changing step, for the button, the back button and the finished step of the marker.
function page(number, focus) {
  const changed = $('step-' + number).hidden;
  $('step-1').hidden = number !== 1;
  $('step-2').hidden = number !== 2;
  for (const n of [1, 2]) {
    if (n === number) $('mark-' + n).setAttribute('aria-current', 'step');
    else $('mark-' + n).removeAttribute('aria-current');
  }
  $('mark-1').classList.toggle('done', number === 2);
  $('goto-1').disabled = number !== 2;
  if (number === 2) $('goto-1').setAttribute('aria-label', 'Seu negócio, etapa concluída: voltar');
  else $('goto-1').removeAttribute('aria-label');
  if (number === 2) captcha();
  if (changed) {
    $('step-' + number).classList.add('enter');
    if ($('steps').getBoundingClientRect().top < 0) $('steps').scrollIntoView();
  }
  if (focus) $(focus).focus({preventScroll: !changed});
}
function firstStepProblem() {
  if (!kind()) return ['kind', 'Escolha se o negócio é de pessoa física ou jurídica.'];
  if (kind() === 'PJ' && bare($('cnpj').value).length !== 14) return ['cnpj', 'Informe o CNPJ completo.'];
  if (kind() === 'PJ' && ['invalid', 'not_found'].includes(found)) return ['cnpj', 'Confira o CNPJ antes de continuar.'];
  const name = CHECKS.shopName($('shopName').value);
  return name ? ['shopName', name] : null;
}
function show(problem) {
  say(problem[1], true, 'message', problem[0]);
  (problem[0] === 'kind' ? $('form').querySelector('input[name=kind]') : $(problem[0])).focus();
}
let going = false;
$('next').onclick = async () => {
  if (going) return;
  const problem = firstStepProblem();
  if (problem) { show(problem); return; }
  going = true;
  await checkAddress(); // an answer still on its way is waited for
  going = false;
  if (address.state === 'checking') return; // the name changed while waiting: its answer is still to come
  if (address.state === 'taken') {
    say(address.suggestion ? 'Este endereço já está em uso. Use a sugestão ou mude o nome da loja.'
      : 'Este endereço já está em uso. Mude o nome da loja.', true, 'message', 'shopName');
    $(address.suggestion ? 'address-accept' : 'shopName').focus();
    return;
  }
  say('');
  page(2, 'ownerName');
};
function back() { say(''); page(1, 'shopName'); }
$('previous').onclick = back;
$('goto-1').onclick = back;

// ---- the company ----
let found = '', asked = '', typedName = false;
const STATES = {
  loading: 'Consultando o cadastro…',
  found: 'Empresa encontrada.',
  inactive: 'O cadastro não está ativo. Você pode criar a conta, mas a publicação da loja passará por análise.',
  invalid: 'Esse CNPJ não confere. Revise os números.',
  not_found: 'Não encontramos esse CNPJ no cadastro.',
  unavailable: 'A consulta está indisponível agora. Você pode continuar; faremos a consulta depois.',
};
function company(state, data) {
  found = state;
  $('company-state').textContent = STATES[state] || '';
  $('company-state').dataset.state = state;
  $('company-data').hidden = !data;
  $('company-source').textContent = data ? `Estes dados vêm da consulta e não podem ser editados. Fonte: ${data.source}.` : '';
  if (!data) return;
  $('company-legal').textContent = data.legalName;
  $('company-trade').textContent = data.tradeName || 'Não informado';
  $('company-status').textContent = data.status;
  $('company-city').textContent = [data.city, data.state].filter(Boolean).join(' / ') || 'Não informada';
  if (!typedName) { $('shopName').value = (data.tradeName || '').slice(0, 80); preview(); }
}
async function lookUp() {
  const value = bare($('cnpj').value);
  if (value.length !== 14) { asked = ''; company(''); return; }
  if (value === asked) return;
  asked = value;
  company('loading');
  try {
    const {res, data} = await post('/company', {cnpj: value});
    if (asked === value) company(res.ok ? data.state : 'unavailable', res.ok ? data.company : null);
  } catch {
    if (asked === value) company('unavailable');
  }
}
$('cnpj').addEventListener('input', lookUp);
// The company fields slide open and shut, so what comes below glides instead of jumping. Without motion, they just switch.
let folding;
function companyBox(open) {
  const box = $('company');
  const closed = box.hidden;
  if (closed && !open) return;
  // Picked again on the way, it turns around from where it is.
  const at = closed ? null : getComputedStyle(box);
  const now = at && {height: at.height, marginTop: at.marginTop, opacity: at.opacity};
  folding?.cancel();
  folding = null;
  box.inert = !open;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { box.hidden = !open; box.classList.remove('moving'); return; }
  box.hidden = false;
  box.classList.add('moving');
  // The space the grid leaves above the box folds along with it.
  const shut = {height: '0px', marginTop: `-${getComputedStyle(box.parentElement).rowGap}`, opacity: 0};
  const full = {height: `${box.offsetHeight}px`, marginTop: '0px', opacity: 1};
  folding = box.animate([now || shut, open ? full : shut], {duration: 320, easing: 'cubic-bezier(.4,0,.2,1)'});
  folding.onfinish = () => { box.hidden = !open; box.classList.remove('moving'); };
}
for (const radio of $('form').querySelectorAll('input[name=kind]')) radio.onchange = () => {
  say('');
  companyBox(kind() === 'PJ');
};

// ---- the address ----
// The server says which address a name gets, with the rules it will apply again when the shop is made.
const MESSAGES = {
  idle: 'Este será o endereço público da sua loja.',
  checking: 'Verificando disponibilidade...',
  free: 'Endereço disponível',
  taken: 'Este endereço já está em uso.',
  error: 'Não foi possível verificar o endereço. Tente novamente.',
};
let address = {name: '', state: 'idle', slug: '', suggestion: ''};
let waiting, asking;
function drawAddress(next) {
  address = next;
  $('address').dataset.state = next.state;
  $('address-slug').textContent = next.slug || 'nome-da-loja';
  if ($('address-state').textContent !== MESSAGES[next.state]) $('address-state').textContent = MESSAGES[next.state];
  $('address-suggestion').hidden = $('address-accept').hidden = !(next.state === 'taken' && next.suggestion);
  $('address-suggestion').querySelector('strong').textContent = next.suggestion;
  $('address-retry').hidden = next.state !== 'error';
}
const shopName = () => $('shopName').value.trim();
// Settles the address of the name that is there now; an answer about another name is dropped.
function checkAddress() {
  clearTimeout(waiting);
  const name = shopName();
  if (!name || CHECKS.shopName(name)) { asking?.stop.abort(); asking = null; drawAddress({name, state: 'idle', slug: '', suggestion: ''}); return Promise.resolve(); }
  if (address.name === name && ['free', 'taken'].includes(address.state)) return Promise.resolve();
  if (asking?.name === name) return asking.done;
  asking?.stop.abort();
  const stop = new AbortController(), mine = {name, stop};
  asking = mine;
  drawAddress({name, state: 'checking', slug: address.slug, suggestion: ''});
  mine.done = (async () => {
    let answer = null;
    try {
      const res = await fetch('/api/v1/public/signup/slug?name=' + encodeURIComponent(name), {signal: AbortSignal.any([stop.signal, AbortSignal.timeout(8000)])});
      if (res.ok) answer = await res.json();
    } catch { /* told apart from a taken address below */ }
    if (asking !== mine) return;
    asking = null;
    const {slug = '', wanted = ''} = answer || {};
    drawAddress(!answer ? {name, state: 'error', slug: '', suggestion: ''}
      : !wanted ? {name, state: 'idle', slug: '', suggestion: ''}
        : slug === wanted ? {name, state: 'free', slug, suggestion: ''}
          : {name, state: 'taken', slug: wanted, suggestion: slug});
  })();
  return mine.done;
}
function preview() {
  clearTimeout(waiting);
  const name = shopName();
  if (!name || CHECKS.shopName(name)) { checkAddress(); return; }
  if (name === address.name && address.state !== 'error') return;
  asking?.stop.abort();
  asking = null;
  drawAddress({name: '', state: 'checking', slug: address.slug, suggestion: ''});
  waiting = setTimeout(checkAddress, 400);
}
$('address-accept').onclick = () => {
  drawAddress({...address, state: 'free', slug: address.suggestion, suggestion: ''});
  say('');
  $('next').focus();
};
$('address-retry').onclick = () => { address.name = ''; checkAddress(); };
$('shopName').addEventListener('input', () => { typedName = $('shopName').value !== ''; preview(); });
addEventListener('pageshow', () => { if (shopName()) preview(); }); // a name the browser brought back

// ---- the challenge against robots, when the platform has one ----
let siteKey = '', token = '', widget;
fetch('/api/v1/public/signup/options').then(r => r.json()).then(o => {
  siteKey = o.turnstileSiteKey || '';
  $('address-domain').textContent = (o.shopDomain || '') + '/';
}).catch(() => {});
function captcha() {
  if (!siteKey || widget !== undefined) return;
  widget = null;
  const script = document.createElement('script');
  script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  script.onload = () => { widget = turnstile.render($('captcha'), {sitekey: siteKey, action: 'signup', callback: t => { token = t; }, 'expired-callback': () => { token = ''; }}); };
  script.onerror = () => { widget = undefined; say('A verificação de segurança não carregou. Confira a internet e tente de novo.', true); };
  document.head.append(script);
}

const body = () => ({kind: kind(), cnpj: kind() === 'PJ' ? $('cnpj').value : '', shopName: $('shopName').value, ownerName: $('ownerName').value,
  phone: $('phone').value, email: $('email').value, password: $('password').value, acceptTerms: $('terms').checked, captcha: token,
  slug: address.state === 'free' && address.name === shopName() ? address.slug : ''});

async function post(path, value) {
  const res = await fetch('/api/v1/public/signup' + path, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(value)});
  return {res, data: await res.json().catch(() => ({}))};
}

function step(confirming) {
  $('form').hidden = confirming;
  $('confirm').hidden = !confirming;
}

async function request(where) {
  say(where === 'message' ? 'Criando a sua loja…' : 'Enviando o código…', false, where);
  try {
    const {res, data} = await post('', body());
    if (res.status === 201) { location.assign(data.next || '/painel/comecar'); return true; }
    if (res.ok) {
      $('code-email').textContent = data.email;
      step(true);
      say('', false, 'message');
      say(where === 'confirm-message' ? 'Enviamos outro código.' : '', false, 'confirm-message');
      $('code').value = '';
      $('code').focus();
      return;
    }
    // Someone else got the address between the check and now: back to the first step, asking again.
    if (data.code === 'SLUG_TAKEN') {
      if (widget) { turnstile.reset(widget); token = ''; }
      step(false);
      page(1);
      address.name = '';
      checkAddress();
      say(data.title, true, 'message', 'shopName');
      $('shopName').focus();
      return;
    }
    const e = data.errors?.[0];
    const field = data.code === 'EMAIL_TAKEN' ? 'email' : e && FIELDS[e.field];
    // A token of the challenge serves once.
    if (widget) { turnstile.reset(widget); token = ''; }
    if (FIRST.includes(field)) page(1);
    say(e?.message || data.title || 'Não foi possível criar a loja. Tente de novo.', true, where, field);
    if (field && field !== 'captcha' && field !== 'kind') $(field).focus();
  } catch {
    say('Sem conexão. Confira a internet e tente de novo.', true, where);
  }
}

$('form').onsubmit = async event => {
  event.preventDefault();
  if (!$('step-1').hidden) { $('next').click(); return; } // Enter on the first step
  for (const [id, check] of Object.entries(CHECKS)) {
    const text = check($(id).value);
    if (text) {
      if (FIRST.includes(id)) page(1);
      say(text, true, 'message', id); $(id).focus(); return;
    }
  }
  if (!$('terms').checked) { say('Para criar a loja, aceite os termos de uso.', true); $('terms').focus(); return; }
  $('submit').disabled = true;
  // Once the shop is open the button stays off: the page is leaving.
  if (!await request('message')) $('submit').disabled = false;
};

$('confirm').onsubmit = async event => {
  event.preventDefault();
  const code = $('code').value.trim();
  if (!/^\d{6}$/.test(code)) { say('Digite os 6 números do código.', true, 'confirm-message'); $('code').focus(); return; }
  $('confirm-submit').disabled = true;
  say('Criando a sua loja…', false, 'confirm-message');
  try {
    const {res, data} = await post('/confirm', {email: $('email').value, password: $('password').value, code});
    if (res.ok) { location.assign(data.next || '/painel/comecar'); return; }
    if (data.code === 'SLUG_TAKEN') {
      step(false);
      page(1);
      address.name = '';
      checkAddress();
      say(data.title, true, 'message', 'shopName');
      $('shopName').focus();
      $('confirm-submit').disabled = false;
      return;
    }
    say(data.errors?.[0]?.message || data.title || 'Não foi possível criar a loja. Tente de novo.', true, 'confirm-message');
  } catch {
    say('Sem conexão. Confira a internet e tente de novo.', true, 'confirm-message');
  }
  $('confirm-submit').disabled = false;
};

$('resend').onclick = () => request('confirm-message');
$('back').onclick = () => { step(false); page(2, 'email'); };

// The summary of the terms slides open and shut instead of jumping. Without motion, it is left to the browser.
const terms = document.querySelector('details'), heading = terms.querySelector('summary');
let sliding;
heading.addEventListener('click', event => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  event.preventDefault();
  // Pressed again on the way, it turns around from where it is.
  const from = terms.offsetHeight, opening = !terms.open || terms.classList.contains('closing');
  sliding?.cancel();
  terms.open = true;
  terms.classList.toggle('closing', !opening);
  let to = terms.offsetHeight;
  if (!opening) { terms.open = false; to = terms.offsetHeight; terms.open = true; }
  terms.classList.add('moving');
  sliding = terms.animate({height: [`${from}px`, `${to}px`]}, {duration: 380, easing: 'cubic-bezier(.4,0,.2,1)'});
  sliding.onfinish = () => { terms.open = opening; terms.classList.remove('moving', 'closing'); };
});
