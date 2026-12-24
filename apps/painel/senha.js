'use strict';
// Forgot the password: ask for a link, or, coming from the link, choose a new one.
const $ = id => document.getElementById(id);
const reset = location.pathname.endsWith('/redefinir');
// The token comes after the "#", which no server receives. It leaves the address bar and the browser's history at
// once, and stays only with this entry of the tab, so that reloading does not throw away a good link.
let token = reset ? location.hash.slice(1) || history.state?.token || '' : '';
if (location.hash) history.replaceState({token}, '', location.pathname);

// One state on the screen at a time. Changing it takes the reader to its title.
function show(name, focus = true) {
  for (const view of document.querySelectorAll('.view')) view.hidden = view.id !== name;
  $('back').hidden = name === 'sent' || name === 'done'; // these have their own way back
  const title = $(name).querySelector('h1');
  document.title = `${title.textContent} | Crie do Seu Jeito`;
  if (focus) title.focus();
}
const expired = () => { token = ''; history.replaceState(null, '', location.pathname); show('expired'); };

if (!reset) show('recover', false);
else if (!token) show('expired', false);
else {
  show('reset', false);
  // Looks the link up without spending it. If it cannot be asked, saving still tells.
  Acesso.post('/auth/reset/check', {token}).then(answer => {
    if (answer?.data.code === 'INVALID_RESET_LINK' && !$('reset').hidden) expired();
  });
}
// Another link opened in this same tab changes only what follows the "#": read it again.
addEventListener('hashchange', () => location.reload());

$('recover-form').onsubmit = event => {
  event.preventDefault();
  Acesso.say('recover-status', '');
  if (!Acesso.check({'recover-email': Acesso.email})) return;
  Acesso.busy(event.target, 'Enviando…', async () => {
    const answer = await Acesso.post('/auth/recover', {email: $('recover-email').value.trim()});
    if (answer?.status === 202) {
      $('recover-form').reset();
      $('sent').querySelector('.result-copy').textContent = answer.data.message;
      show('sent');
    } else if (answer?.status === 429) Acesso.say('recover-status', 'Muitas tentativas. Aguarde alguns minutos.');
    else if (answer?.status === 400) Acesso.wrong('recover-email', 'Informe um e-mail válido.');
    else Acesso.say('recover-status', answer ? 'Não foi possível enviar o link. Tente novamente mais tarde.' : 'Não foi possível conectar. Tente novamente.');
  });
};
$('other-email').onclick = () => { show('recover', false); $('recover-email').focus(); };

// The complaint about the two being different goes away as soon as either is touched again.
$('new-password').addEventListener('input', () => {
  if ($('confirm-password').getAttribute('aria-invalid') === 'true') Acesso.wrong('confirm-password', '');
});
$('reset-form').onsubmit = event => {
  event.preventDefault();
  Acesso.say('reset-status', '');
  const fine = Acesso.check({
    'new-password': v => v.length < 10 ? 'Use pelo menos 10 caracteres.' : '',
    'confirm-password': v => !v ? 'Confirme a nova senha.' : v !== $('new-password').value ? 'As senhas não coincidem.' : '',
  });
  if (!fine) return;
  Acesso.busy(event.target, 'Salvando…', async () => {
    const answer = await Acesso.post('/auth/reset', {token, password: $('new-password').value});
    if (answer?.status === 204) {
      $('reset-form').reset();
      token = '';
      history.replaceState(null, '', location.pathname);
      show('done');
    } else if (answer?.data.code === 'INVALID_RESET_LINK') expired();
    else if (answer?.data.errors?.[0]?.field === 'password') Acesso.wrong('new-password', answer.data.errors[0].message);
    else if (answer?.status === 429) Acesso.say('reset-status', 'Muitas tentativas. Aguarde alguns minutos.');
    else Acesso.say('reset-status', answer ? 'Não foi possível alterar a senha. Tente novamente.' : 'Não foi possível conectar. Tente novamente.');
  });
};
