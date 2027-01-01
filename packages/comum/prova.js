'use strict';
// The proof of the phone by a message the person sends to the platform (decision 0060): the code, the button that
// opens WhatsApp with the message ready, and the wait for the "SIM". Shared by the shop's page and the account.
// The server decides everything; this only shows the code and asks where the proof stands.
window.Prova = (() => {
  const make = (tag, props = {}, ...kids) => {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) { if (k.includes('-')) node.setAttribute(k, v); else node[k] = v; }
    node.append(...kids.filter(Boolean));
    return node;
  };
  let stop = () => {};

  // box: where to show it. offer: what the server answered. state(): where the proof stands. done(): uses it.
  function show(box, offer, {state, done, buttonClass = 'button', primaryClass = 'primary'}) {
    stop();
    let timer, over = false, busy = false;
    const status = make('p', {className: 'prova-status', role: 'status', textContent: 'Esperando a sua mensagem…'});
    const open = make('a', {className: `${primaryClass} prova-open`, href: offer.url, target: '_blank', rel: 'noopener noreferrer', textContent: 'Abrir o WhatsApp e enviar'});
    const copy = make('button', {type: 'button', className: buttonClass, textContent: 'Copiar mensagem', onclick: async () => {
      try { await navigator.clipboard.writeText(offer.message); copy.textContent = 'Mensagem copiada'; }
      catch { copy.textContent = 'Selecione e copie o texto'; }
    }});
    box.replaceChildren(make('div', {className: 'prova'},
      make('p', {textContent: `Envie este código pelo WhatsApp para ${offer.number}, do número que é seu:`}),
      make('p', {className: 'prova-code', textContent: offer.code}),
      make('p', {className: 'prova-message', textContent: offer.message}),
      make('div', {className: 'prova-actions'}, open, copy),
      make('p', {className: 'prova-note', textContent: `A plataforma responde dizendo o que será liberado: confira e responda SIM. O código vale ${offer.minutes} minutos. Nunca envie um código que outra pessoa mandou para você.`}),
      status));
    const end = () => { over = true; clearTimeout(timer); removeEventListener('visibilitychange', seen); };
    const look = async () => {
      if (over || busy) return;
      clearTimeout(timer);
      if (!box.isConnected) { end(); return; }
      busy = true;
      let now = '';
      try { now = (await state()).state; } catch { /* asked again below */ }
      busy = false;
      if (over) return;
      if (now === 'confirmed') {
        status.textContent = 'Confirmado. Um instante…';
        end();
        try { await done(); } catch (e) { status.textContent = e.message; status.classList.add('error'); }
        return;
      }
      if (now === 'none') { status.textContent = 'O código venceu. Gere outro.'; end(); return; }
      if (now === 'received') status.textContent = 'Mensagem recebida. Agora responda SIM no WhatsApp.';
      timer = setTimeout(look, 2500);
    };
    // Back from WhatsApp: look at once.
    const seen = () => { if (document.visibilityState === 'visible') void look(); };
    addEventListener('visibilitychange', seen);
    stop = () => { end(); box.replaceChildren(); };
    timer = setTimeout(look, 2500);
    open.focus();
  }
  return {show, stop: () => stop()};
})();
