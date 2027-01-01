'use strict';
// The platform's own WhatsApp (decision 0060), in the settings of the administration. Only the ADMIN profile may read
// it, because the QR code is in the answer: to anyone else the card does not exist.
(() => {
  const box = document.getElementById('wa-box');
  const body = document.getElementById('wa-body');
  const line = document.getElementById('wa-message');
  let timer;
  const call = async method => {
    const res = await fetch('/api/v1/admin/platform-whatsapp', {method});
    const data = res.status === 204 ? null : await res.json().catch(() => null);
    if (!res.ok) throw Object.assign(new Error(data?.title || 'Não foi possível concluir.'), {status: res.status});
    return data;
  };
  const STATES = {connected: 'Conectado', pairing: 'Aguardando a leitura do código', connecting: 'Conectando…', disconnected: 'Desconectado'};
  const button = (text, onclick, className = 'button') => Object.assign(document.createElement('button'), {type: 'button', className, textContent: text, onclick});
  const text = (value, className = '') => Object.assign(document.createElement('p'), {textContent: value, className});
  const act = method => async event => {
    // Two taps to disconnect: without the number, nobody can prove a phone by message.
    const b = event.currentTarget;
    if (method === 'DELETE' && !b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Tocar de novo para desconectar'; return; }
    b.disabled = true;
    line.textContent = '';
    try { await call(method); } catch (e) { line.textContent = e.message; line.classList.add('error'); }
    await load();
  };
  async function load() {
    clearTimeout(timer);
    let c;
    try { ({connection: c} = await call('GET')); } catch (e) {
      if (e.status === 401 || e.status === 403) return;
      box.hidden = false;
      body.replaceChildren(text(e.message), button('Tentar de novo', () => void load()));
      return;
    }
    box.hidden = false;
    if (!c) { body.replaceChildren(text('Nenhum número conectado. A confirmação por mensagem não é oferecida a ninguém.'), button('Parear número', act('POST'), 'primary')); return; }
    const qr = c.qr ? Object.assign(document.createElement('img'), {src: c.qr, alt: 'Código para ler com o WhatsApp do número da plataforma', className: 'wa-qr'}) : null;
    body.replaceChildren(...[text(`Situação: ${STATES[c.state] || c.state}${c.phone ? ` · ${c.phone}` : ''}`), c.error ? text(c.error, 'message error') : null, qr,
      button('Desconectar', act('DELETE'))].filter(Boolean));
    if (c.state !== 'connected' && box.offsetParent) timer = setTimeout(load, 3000);
  }
  addEventListener('hashchange', () => { if (location.hash === '#configuracoes') void load(); else clearTimeout(timer); });
  void load();
})();
