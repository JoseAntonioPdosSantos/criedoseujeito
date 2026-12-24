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
const FIELDS = {kind: 'kind', cnpj: 'cnpj', shopName: 'shopName', ownerName: 'ownerName', phone: 'phone', email: 'email', password: 'password', acceptTerms: 'terms', captcha: 'captcha'};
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
function page(number, focus) {
  $('step-1').hidden = number !== 1;
  $('step-2').hidden = number !== 2;
  $('mark-1').toggleAttribute('aria-current', number === 1);
  $('mark-2').toggleAttribute('aria-current', number === 2);
  if (number === 2) captcha();
  if (focus) $(focus).focus();
}
function firstStepProblem() {
  if (!kind()) return ['kind', 'Escolha se o negócio é de pessoa física ou jurídica.'];
  if (kind() === 'PJ' && bare($('cnpj').value).length !== 14) return ['cnpj', 'Informe o CNPJ completo.'];
  if (kind() === 'PJ' && ['invalid', 'not_found'].includes(found)) return ['cnpj', 'Confira o CNPJ antes de continuar.'];
  const name = CHECKS.shopName($('shopName').value);
  return name ? ['shopName', name] : null;
}
$('next').onclick = () => {
  const problem = firstStepProblem();
  if (problem) {
    say(problem[1], true, 'message', problem[0]);
    (problem[0] === 'kind' ? $('form').querySelector('input[name=kind]') : $(problem[0])).focus();
    return;
  }
  say('');
  page(2, 'ownerName');
};
$('previous').onclick = () => { say(''); page(1, 'shopName'); };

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
for (const radio of $('form').querySelectorAll('input[name=kind]')) radio.onchange = () => {
  $('company').hidden = kind() !== 'PJ';
  say('');
};

// The address the name would get, asked to the server so it is the same rule.
let waiting;
function preview() {
  clearTimeout(waiting);
  waiting = setTimeout(async () => {
    const name = $('shopName').value.trim(), hint = $('shopName-hint');
    const res = name && await fetch('/api/v1/public/signup/slug?name=' + encodeURIComponent(name)).catch(() => null);
    const {slug = '', wanted = ''} = res?.ok ? await res.json() : {};
    if (name !== $('shopName').value.trim()) return; // an answer about a name that is no longer there
    hint.textContent = !wanted ? 'É o nome que seus clientes veem. O endereço da loja será criado a partir dele.'
      : slug === wanted ? `Endereço previsto: ${location.host}/${slug}`
        : slug ? `O endereço ${location.host}/${wanted} já está em uso. O seu será ${location.host}/${slug}, e você pode mudá-lo antes de publicar.`
          : `O endereço ${location.host}/${wanted} já está em uso. Vamos completá-lo para ficar só seu.`;
  }, 300);
}
$('shopName').addEventListener('input', () => { typedName = $('shopName').value !== ''; preview(); });

// ---- the challenge against robots, when the platform has one ----
let siteKey = '', token = '', widget;
fetch('/api/v1/public/signup/options').then(r => r.json()).then(o => { siteKey = o.turnstileSiteKey || ''; }).catch(() => {});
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
  phone: $('phone').value, email: $('email').value, password: $('password').value, acceptTerms: $('terms').checked, captcha: token});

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
    const e = data.errors?.[0];
    const field = res.status === 409 ? 'email' : e && FIELDS[e.field];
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
