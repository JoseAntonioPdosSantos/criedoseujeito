'use strict';
const $ = id => document.getElementById(id);
const say = (text, error, where = 'message') => { $(where).textContent = text; $(where).classList.toggle('error', !!error); };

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
// Leaving a field already says what is wrong with it.
for (const [id, check] of Object.entries(CHECKS)) {
  $(id).onblur = () => { const text = $(id).value && check($(id).value); $(id).setAttribute('aria-invalid', !!text); say(text || '', !!text); };
}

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
  say('Enviando o código…', false, where);
  try {
    const {res, data} = await post('', body());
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
    say(e?.message || data.title || 'Não foi possível criar a loja. Tente de novo.', true, where);
    if (res.status === 409) $('email').focus();
    else if (e && FIELDS[e.field]) $(FIELDS[e.field]).focus();
  } catch {
    say('Sem conexão. Confira a internet e tente de novo.', true, where);
  }
}

$('form').onsubmit = async event => {
  event.preventDefault();
  for (const [id, check] of Object.entries(CHECKS)) {
    const text = check($(id).value);
    if (text) { say(text, true); $(id).focus(); return; }
  }
  if (!$('terms').checked) { say('Para criar a loja, aceite os termos de uso.', true); $('terms').focus(); return; }
  $('submit').disabled = true;
  await request('message');
  $('submit').disabled = false;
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
