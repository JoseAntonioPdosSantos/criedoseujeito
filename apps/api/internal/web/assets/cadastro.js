'use strict';
const $ = id => document.getElementById(id);
const say = (text, error) => { $('message').textContent = text; $('message').classList.toggle('error', !!error); };

// The field a message is about gets the focus, so a person on a phone sees what to fix.
const FIELDS = {shopName: 'shopName', ownerName: 'ownerName', email: 'email', password: 'password', acceptTerms: 'terms'};

$('form').onsubmit = async event => {
  event.preventDefault();
  const body = {shopName: $('shopName').value, ownerName: $('ownerName').value, email: $('email').value,
    password: $('password').value, acceptTerms: $('terms').checked};
  if (!body.shopName.trim()) { say('Informe o nome da sua loja.', true); $('shopName').focus(); return; }
  if (!body.email.trim()) { say('Informe o seu e-mail.', true); $('email').focus(); return; }
  if (body.password.length < 10) { say('Use uma senha de pelo menos 10 caracteres.', true); $('password').focus(); return; }
  if (!body.acceptTerms) { say('Para criar a loja, aceite os termos de uso.', true); $('terms').focus(); return; }
  $('submit').disabled = true;
  say('Criando a sua loja…');
  try {
    const res = await fetch('/api/v1/public/signup', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
    const data = await res.json().catch(() => ({}));
    if (res.ok) { location.assign(data.next || '/painel/comecar'); return; }
    if (res.status === 409) { say('Este e-mail já tem cadastro. Entre pelo painel.', true); $('email').focus(); }
    else if (res.status === 429) say('Muitos cadastros em pouco tempo. Tente de novo mais tarde.', true);
    else {
      const e = data.errors?.[0];
      say(e?.message || 'Não foi possível criar a loja. Tente de novo.', true);
      if (e && FIELDS[e.field]) $(FIELDS[e.field]).focus();
    }
  } catch {
    say('Sem conexão. Confira a internet e tente de novo.', true);
  }
  $('submit').disabled = false;
};
