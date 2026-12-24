'use strict';
// Forgot the password: ask for a link, or, coming from the link, choose a new one.
const $ = id => document.getElementById(id);
const reset = location.pathname.endsWith('/redefinir');
// The token comes after the "#", which no server receives; it leaves the address bar at once.
const token = reset ? location.hash.slice(1) : '';
if (location.hash) history.replaceState(null, '', location.pathname);
$(reset ? 'reset' : 'recover').hidden = false;
const invalid = () => { $('reset-form').hidden = true; $('reset-invalid').hidden = false; };
if (reset && !token) invalid();
// Another link opened in this same tab changes only what follows the "#": read it again.
addEventListener('hashchange', () => location.reload());

$('recover-form').onsubmit = event => {
  event.preventDefault();
  Acesso.say('recover-status', '');
  if (!Acesso.check({'recover-email': Acesso.email})) return;
  Acesso.busy(event.target, 'Enviando…', async () => {
    const answer = await Acesso.post('/auth/recover', {email: $('recover-email').value.trim()});
    if (answer?.status === 202) {
      $('recover-form').hidden = true;
      $('recover-sent').firstElementChild.textContent = answer.data.message;
      $('recover-sent').hidden = false;
    } else if (answer?.status === 429) Acesso.say('recover-status', 'Muitas tentativas. Aguarde alguns minutos.');
    else if (answer?.status === 400) Acesso.wrong('recover-email', 'Informe um e-mail válido.');
    else Acesso.say('recover-status', answer ? 'Não foi possível enviar o link. Tente novamente mais tarde.' : 'Não foi possível conectar. Tente novamente.');
  });
};

$('reset-form').onsubmit = event => {
  event.preventDefault();
  Acesso.say('reset-status', '');
  const fine = Acesso.check({
    'new-password': v => v.length < 10 ? 'Use uma senha de pelo menos 10 caracteres.' : '',
    'confirm-password': v => v !== $('new-password').value ? 'As senhas não coincidem.' : '',
  });
  if (!fine) return;
  Acesso.busy(event.target, 'Salvando…', async () => {
    const answer = await Acesso.post('/auth/reset', {token, password: $('new-password').value});
    if (answer?.status === 204) {
      $('reset-form').reset();
      $('reset-form').hidden = true;
      $('reset-done').hidden = false;
    } else if (answer?.data.code === 'INVALID_RESET_LINK') invalid();
    else if (answer?.data.errors?.[0]?.field === 'password') Acesso.wrong('new-password', answer.data.errors[0].message);
    else if (answer?.status === 429) Acesso.say('reset-status', 'Muitas tentativas. Aguarde alguns minutos.');
    else Acesso.say('reset-status', answer ? 'Não foi possível salvar a senha. Tente novamente.' : 'Não foi possível conectar. Tente novamente.');
  });
};
