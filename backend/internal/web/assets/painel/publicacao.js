'use strict';
// Where the shop stands before the public, and what is missing to appear. The server decides; this only draws.
(() => {
  const $ = id => document.getElementById(id);
  const STATES = {
    PUBLISHED: ['Publicada', 'Sua loja está no ar e pode ser encontrada pelo endereço dela.'],
    READY: ['Pronta para publicar', 'Está tudo certo. Publique quando quiser que os clientes vejam a loja.'],
    PENDING: ['Privada', 'Só você vê a loja. Complete os itens abaixo para publicar.'],
    IN_REVIEW: ['Em análise', 'Recebemos o seu pedido. Uma pessoa da nossa equipe vai conferir; enquanto isso, a loja continua privada e você pode preparar tudo.'],
    BLOCKED: ['Fora do ar', 'A plataforma tirou a loja do ar.'],
  };
  const say = (text, error) => {
    $('publication-message').textContent = text;
    $('publication-message').classList.toggle('error', !!error);
  };
  async function call(method, path, body) {
    const res = await fetch('/api/v1/shop/publication' + path, {method,
      headers: body ? {'Content-Type': 'application/json'} : {}, body: body && JSON.stringify(body)});
    const data = res.status === 204 ? null : await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.errors?.[0]?.message || data.title || 'Não foi possível salvar.');
    return data;
  }
  let shop = '';
  function draw(p) {
    const [label, text] = STATES[p.state];
    $('publication').hidden = false;
    $('publication').dataset.state = p.state;
    $('publication-state').textContent = label;
    $('publication-text').textContent = p.state === 'BLOCKED' && p.blockedReason ? `${text} Motivo: ${p.blockedReason}. Você pode contestar abaixo.` : text;
    $('contest-form').hidden = p.state !== 'BLOCKED';
    if (p.note) $('publication-text').textContent += ` A plataforma pede que você confira: ${p.note}`;
    const open = p.state === 'PENDING' || p.state === 'READY' || p.state === 'IN_REVIEW';
    $('requirements').hidden = !open;
    $('requirements').replaceChildren(...p.requirements.map(r => {
      const li = document.createElement('li');
      li.className = r.done ? 'done' : r.required ? 'missing' : 'optional';
      li.textContent = `${r.done ? '✓' : r.required ? '○' : '–'} ${r.label}${r.done ? '' : r.required ? ' (falta)' : ''}`;
      if (r.note) {
        const small = document.createElement('small');
        small.textContent = r.note;
        li.append(small);
      }
      return li;
    }));
    const need = id => p.requirements.find(r => r.id === id && !r.done);
    $('cpf-form').hidden = !open || !need('cpf');
    $('phone-form').hidden = !open || !need('phone') || !p.phoneChannel;
    if (p.phone && !$('owner-phone').value) $('owner-phone').value = p.phone;
    // A shop from before the types, or a company without its number, says what it is.
    $('business-form').hidden = p.state === 'BLOCKED' || !(p.kind === '' || (p.kind === 'PJ' && !p.cnpj));
    if (p.kind) $('business-kind').value = p.kind;
    $('business-cnpj-label').hidden = $('business-kind').value !== 'PJ';
    const c = p.company, facts = [];
    if (c) facts.push(`CNPJ: ${c.legalName}, situação ${c.status}. Fonte: ${c.source}, consultada em ${new Date(c.fetchedAt).toLocaleDateString('pt-BR')}.`);
    if (p.cpfEnding) facts.push(`CPF informado, final ${p.cpfEnding}.`);
    $('company-line').textContent = facts.join(' ');
    $('company-line').hidden = !facts.length;
    $('publish-shop').hidden = !(p.state === 'READY' || p.state === 'PENDING');
    $('publish-shop').disabled = p.state !== 'READY';
    $('preview-shop').hidden = p.state === 'PUBLISHED' || p.state === 'BLOCKED' || !shop;
  }
  const run = async (fn, done) => {
    say('');
    try {
      const out = await fn();
      if (out) draw(out);
      if (done) say(done);
    } catch (e) { say(e.message, true); }
  };
  $('cpf-form').onsubmit = e => { e.preventDefault(); run(() => call('PUT', '/identity', {cpf: $('cpf').value}), 'CPF salvo.'); };
  $('business-kind').onchange = () => { $('business-cnpj-label').hidden = $('business-kind').value !== 'PJ'; };
  $('business-form').onsubmit = e => { e.preventDefault(); run(() => call('PUT', '/business', {kind: $('business-kind').value, cnpj: $('business-cnpj').value}), 'Dados salvos.'); };
  $('send-code').onclick = () => run(async () => { await call('POST', '/phone/code', {phone: $('owner-phone').value}); }, 'Enviamos um código para o seu celular.');
  $('phone-form').onsubmit = e => { e.preventDefault(); run(() => call('POST', '/phone/confirm', {phone: $('owner-phone').value, code: $('phone-code').value}), 'Celular confirmado.'); };
  $('contest-form').onsubmit = e => {
    e.preventDefault();
    run(async () => { await call('POST', '/contest', {message: $('contest-message').value}); $('contest-message').value = ''; }, 'Contestação enviada. Uma pessoa vai analisar.');
  };
  $('publish-shop').onclick = () => run(() => call('POST', '/request', {}));

  (async () => {
    try {
      const guide = await fetch('/api/v1/shop/onboarding');
      if (!guide.ok) return; // only the owner publishes
      shop = (await guide.json()).slug;
      $('preview-shop').href = '/' + shop;
      $('preview-shop').target = '_blank';
      draw(await call('GET', ''));
    } catch { /* the guide page already says when it cannot load */ }
  })();
})();
