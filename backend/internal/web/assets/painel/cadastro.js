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
  for (const input of $('form').querySelectorAll('input')) input.removeAttribute('aria-invalid');
  if (field && field !== 'terms') {
    $(field).setAttribute('aria-invalid', 'true');
    $(field).closest('.field').append(box);
  } else $('submit').before(box);
}

// The field a message is about gets the focus, so a person on a phone sees what to fix.
const FIELDS = {shopName: 'shopName', ownerName: 'ownerName', email: 'email', password: 'password', acceptTerms: 'terms'};

// The same rules as the server, to say what is wrong before sending. The server checks again.
const realName = v => /^[\p{L}\p{N}]/u.test(v) && /\p{L}/u.test(v) && (v.match(/[\p{L}\p{N}]/gu) || []).length >= 2;
const EMAIL = /^[a-z0-9!#$%&'*+/=?^_{|}~-]+(\.[a-z0-9!#$%&'*+/=?^_{|}~-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i;
const CHECKS = {
  shopName: v => !v.trim() ? 'Informe o nome da sua loja.' : !realName(v.trim()) ? 'O nome da loja precisa começar por letra ou número e ter pelo menos duas.' : '',
  ownerName: v => v.trim() && !realName(v.trim()) ? 'Confira o seu nome, ou deixe em branco.' : '',
  email: v => !v.trim() ? 'Informe o seu e-mail.' : !EMAIL.test(v.trim()) ? 'Informe um e-mail válido, como nome@provedor.com.' : '',
  password: v => v.length < 10 ? 'Use uma senha de pelo menos 10 caracteres.' : '',
};
// Leaving a field already says what is wrong with it. While something is being pressed the page stays still,
// otherwise the message would push the button away from under the finger.
let pressing = false;
addEventListener('pointerdown', () => { pressing = true; }, true);
for (const end of ['pointerup', 'pointercancel']) addEventListener(end, () => setTimeout(() => { pressing = false; }), true);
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

const body = () => ({shopName: $('shopName').value, ownerName: $('ownerName').value, email: $('email').value,
  password: $('password').value, acceptTerms: $('terms').checked});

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
    say(e?.message || data.title || 'Não foi possível criar a loja. Tente de novo.', true, where, field);
    if (field) $(field).focus();
  } catch {
    say('Sem conexão. Confira a internet e tente de novo.', true, where);
  }
}

$('form').onsubmit = async event => {
  event.preventDefault();
  for (const [id, check] of Object.entries(CHECKS)) {
    const text = check($(id).value);
    if (text) { say(text, true, 'message', id); $(id).focus(); return; }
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
$('back').onclick = () => { step(false); $('email').focus(); };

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
