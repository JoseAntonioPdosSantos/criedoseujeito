'use strict';
// "Trocar meu número" (decision 0060), in Security. The server asks for the password session, the password again
// and a proof of the new number, and says what would be joined; this only shows it. It uses the helpers of
// conta.js, which is loaded after it and calls setup.
window.Numero = (() => {
  const note = (text, error) => say('number-message', text, error);
  const hide = () => { for (const id of ['number-login', 'number-whatsapp', 'number-code', 'number-form']) $(id).hidden = true; Prova.stop(); };

  async function show() {
    hide();
    note('');
    $('number-state').textContent = '';
    if (me.via !== 'PASSWORD') {
      $('number-state').textContent = me.hasPassword
        ? 'Para trocar o número, entre com o seu e-mail e a sua senha.'
        : 'Para trocar o número, cadastre acima um e-mail e uma senha e entre com eles.';
      $('number-login').hidden = !me.hasPassword;
      return;
    }
    let now;
    try { now = await call('GET', '/number'); } catch (e) { fail('number-message', e); return; }
    if (now.proven) { proven(now.proven); return; }
    if (now.available === 'whatsapp') $('number-whatsapp').hidden = false;
    else if (now.available === 'code') $('number-code').hidden = false;
    else $('number-state').textContent = 'A troca de número não está disponível agora: não há como confirmar o número novo. Tente mais tarde.';
  }

  function proven({phone, same, join}) {
    hide();
    if (same) {
      $('number-state').textContent = 'Este já é o número da conta.';
      return;
    }
    $('number-form').hidden = false;
    $('number-proven').textContent = `Número novo confirmado: ${phone}`;
    $('number-join').hidden = !join;
    $('number-merge').checked = false;
    if (!join) return;
    const orders = join.orders === 1 ? '1 pedido' : `${join.orders} pedidos`;
    const lines = [];
    if (join.account) lines.push(`Há outra conta neste número${join.handle ? `, @${join.handle}` : ''}. Ela deixa de existir e passa para a sua.`);
    if (join.orders) lines.push(`${orders} em ${join.shops.join(', ')} passam para a sua conta.`);
    if (join.email) lines.push('O e-mail e a senha da outra conta deixam de valer.');
    if (join.account) {
      lines.push('Vale o seu @. Se você ainda não tem um, fica o da outra; se já tem, o da outra não será de mais ninguém.');
      lines.push('Os consentimentos, gostos, alergias e convites da outra conta são apagados.');
    }
    $('number-join-list').replaceChildren(...lines.map(textContent => el('li', {textContent})));
  }

  // The proof arrived: ask the server what it would do.
  const again = async () => { await show(); $('number-password').focus(); };

  // conta.js calls this once its helpers exist.
  function setup() {
    $('number-write').onclick = async () => {
      $('number-write').disabled = true;
      note('');
      try {
        const offer = await call('POST', '/proof', {purpose: 'number'});
        Prova.show($('number-proof'), offer, {state: () => call('GET', '/proof?purpose=number'), done: again});
      } catch (e) { fail('number-message', e); }
      $('number-write').disabled = false;
    };
    $('number-send').onclick = async () => {
      if (!$('number-phone').value.trim()) { note('Informe o número novo, com DDD.', true); $('number-phone').focus(); return; }
      $('number-send').disabled = true;
      try {
        await call('POST', '/number/code', {phone: $('number-phone').value});
        note('Código enviado para o número novo.');
        $('number-typed').focus();
      } catch (e) { fail('number-message', e); }
      $('number-send').disabled = false;
    };
    $('number-code').onsubmit = async event => {
      event.preventDefault();
      if (!$('number-typed').value.trim()) { note('Digite o código recebido.', true); return; }
      try {
        await call('POST', '/number/verify', {phone: $('number-phone').value, code: $('number-typed').value});
        $('number-typed').value = '';
        await again();
      } catch (e) { fail('number-message', e); }
    };
    $('number-form').onsubmit = async event => {
      event.preventDefault();
      const join = !$('number-join').hidden;
      if (join && !$('number-merge').checked) { note('Marque que você quer juntar, ou não troque o número.', true); return; }
      if (!$('number-password').value) { note('Digite a sua senha.', true); $('number-password').focus(); return; }
      $('number-submit').disabled = true;
      try {
        await call('POST', '/number', {currentPassword: $('number-password').value, merge: join});
        $('number-password').value = '';
        await refresh();
        await showSessions();
        await show();
        note('Número trocado. O seu histórico veio junto e as outras sessões foram encerradas.');
      } catch (e) {
        // Something to join appeared since the screen was drawn: it is shown before asking again.
        if (e.code === 'MERGE_CONFIRMATION') await show();
        fail('number-message', e);
      }
      $('number-submit').disabled = false;
    };
  }

  return {setup, show, stop: () => Prova.stop()};
})();
