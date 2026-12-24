'use strict';
// Where the shop stands before the public, and what is missing to appear. The server decides; this only draws.
(() => {
  const $ = id => document.getElementById(id);
  const STATES = {
    PUBLISHED: ['Loja publicada', 'Sua loja está no ar e pode ser encontrada pelo endereço dela.'],
    READY: ['Loja privada', 'Requisitos atendidos. Publique quando quiser que os clientes vejam a sua loja.'],
    PENDING: ['Loja privada', 'Sua loja permanecerá privada até que os requisitos de publicação sejam atendidos.'],
    IN_REVIEW: ['Loja em análise', 'Recebemos o seu pedido. Nossa equipe vai conferir; até lá, a loja permanece privada e você pode continuar a configuração.'],
    BLOCKED: ['Loja fora do ar', 'A plataforma tirou a loja do ar.'],
  };
  const say = (text, error) => {
    $('publication-message').textContent = text;
    $('publication-message').classList.toggle('error', !!error);
  };
  async function call(method, path, body) {
    const res = await fetch('/api/v1/shop/publication' + path, {method,
      headers: body ? {'Content-Type': 'application/json'} : {}, body: body && JSON.stringify(body)});
    const data = res.status === 204 ? null : await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.errors?.[0]?.message || data.title || 'Não foi possível salvar. Tente novamente.'),
      {status: res.status, field: data.errors?.[0]?.field});
    return data;
  }
  // The check digits, so a mistyped CPF is said at once; the server checks again.
  const validCPF = v => {
    const d = v.replace(/\D/g, '');
    if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
    return [9, 10].every(n => (([...d.slice(0, n)].reduce((sum, c, i) => sum + c * (n + 1 - i), 0) * 10) % 11) % 10 === Number(d[n]));
  };
  // What each requirement says, from what was really done: nothing is called verified that was not.
  function detail(r, p) {
    if (r.id === 'cpf') return ['Identificação do responsável', r.done ? 'Identificação registrada.' : 'Informe o CPF do responsável pela loja.'];
    if (r.id === 'email') return ['Verificação de e-mail', r.done ? 'E-mail verificado.' : r.required ? 'Confirme o seu e-mail.' : 'Não obrigatória nesta etapa.'];
    if (r.id === 'phone') {
      return ['Verificação de celular', r.done ? 'Celular verificado.' : r.required ? 'Confirme o seu celular com o código.'
        : p.phoneChannel ? 'Não obrigatória nesta etapa.' : 'Verificação ainda indisponível.'];
    }
    if (r.id === 'company') {
      const status = p.company?.status;
      return ['Identificação empresarial', !r.done ? 'Informe o CNPJ da empresa.'
        : !status ? 'CNPJ informado · Situação cadastral ainda não consultada. O pedido de publicação passa por análise.'
          : /^ativa$/i.test(status) ? 'CNPJ informado · Situação cadastral ativa'
            : `CNPJ informado · Situação cadastral: ${status.toLowerCase()}.${r.note ? ' O pedido de publicação passa por análise.' : ''}`];
    }
    return [r.label, r.note || ''];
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
      const [title, text] = detail(r, p);
      const li = document.createElement('li');
      li.className = r.done ? 'done' : r.required ? 'missing' : 'optional';
      const mark = Object.assign(document.createElement('span'), {className: 'req-mark', ariaHidden: 'true', textContent: r.done ? '✓' : r.required ? '○' : '–'});
      const body = document.createElement('span');
      body.append(Object.assign(document.createElement('strong'), {textContent: title}),
        Object.assign(document.createElement('span'), {className: 'sr', textContent: r.done ? ' (concluído)' : r.required ? ' (pendente)' : ' (não obrigatório)'}),
        Object.assign(document.createElement('small'), {textContent: text}));
      li.append(mark, body);
      return li;
    }));
    const need = id => p.requirements.find(r => r.id === id && !r.done);
    $('cpf-form').hidden = !open || !need('cpf');
    $('phone-form').hidden = !open || !need('phone') || !p.phoneChannel;
    if (p.phone && !$('owner-phone').value) $('owner-phone').value = Campos.format('telefone', p.phone);
    // A shop from before the types, or a company without its number, says what it is.
    $('business-form').hidden = p.state === 'BLOCKED' || !(p.kind === '' || (p.kind === 'PJ' && !p.cnpj));
    if (p.kind) $('business-kind').value = p.kind;
    $('business-cnpj-label').hidden = $('business-kind').value !== 'PJ';
    const c = p.company, facts = [];
    if (c) facts.push(`Razão social: ${c.legalName}. Situação: ${c.status}. Fonte: ${c.source}, consultada em ${new Date(c.fetchedAt).toLocaleDateString('pt-BR')}.`);
    if (p.cpfEnding) facts.push(`CPF informado, final ${p.cpfEnding}.`);
    $('company-line').textContent = facts.join(' ');
    $('company-line').hidden = !facts.length;
    $('publish-shop').hidden = !(p.state === 'READY' || p.state === 'PENDING');
    $('publish-shop').disabled = p.state !== 'READY';
    if (p.state === 'PENDING') $('publish-shop').setAttribute('aria-describedby', 'publication-text');
    $('preview-shop').hidden = p.state === 'BLOCKED' || !shop;
  }
  const run = async (fn, done) => {
    say('');
    try {
      const out = await fn();
      if (out) draw(out);
      if (done) say(done);
    } catch (e) { say(e.message, true); }
  };
  $('cpf-form').onsubmit = async e => {
    e.preventDefault();
    const input = $('cpf'), wrong = () => { say('Informe um CPF válido.', true); input.setAttribute('aria-invalid', 'true'); input.focus(); };
    input.removeAttribute('aria-invalid');
    if (!validCPF(input.value)) return wrong();
    say('Salvando…');
    try {
      draw(await call('PUT', '/identity', {cpf: input.value}));
      say('Identificação salva com sucesso.');
    } catch (error) {
      if (error.field === 'cpf') return wrong();
      say(error.status === 429 ? error.message : 'Não foi possível salvar sua identificação. Tente novamente.', true);
    }
  };
  $('cpf').addEventListener('input', () => {
    if ($('cpf').getAttribute('aria-invalid') === 'true' && validCPF($('cpf').value)) { $('cpf').removeAttribute('aria-invalid'); say(''); }
  });
  $('business-kind').onchange = () => { $('business-cnpj-label').hidden = $('business-kind').value !== 'PJ'; };
  $('business-form').onsubmit = e => { e.preventDefault(); run(() => call('PUT', '/business', {kind: $('business-kind').value, cnpj: $('business-cnpj').value}), 'Dados salvos.'); };
  $('send-code').onclick = () => run(async () => { await call('POST', '/phone/code', {phone: $('owner-phone').value}); }, 'Enviamos um código para o seu celular.');
  $('phone-form').onsubmit = e => { e.preventDefault(); run(() => call('POST', '/phone/confirm', {phone: $('owner-phone').value, code: $('phone-code').value}), 'Celular confirmado.'); };
  $('contest-form').onsubmit = e => {
    e.preventDefault();
    run(async () => { await call('POST', '/contest', {message: $('contest-message').value}); $('contest-message').value = ''; }, 'Contestação enviada. Uma pessoa vai analisar.');
  };
  $('publish-shop').onclick = () => run(async () => {
    const out = await call('POST', '/request', {});
    draw(out);
    if (out.state === 'PUBLISHED') say('Sua loja foi publicada e já pode ser acessada pelos clientes.');
    document.dispatchEvent(new Event('publicacao'));
  });

  (async () => {
    try {
      const guide = await fetch('/api/v1/shop/onboarding');
      if (!guide.ok) return; // only the owner publishes
      shop = (await guide.json()).slug;
      $('preview-shop').href = '/' + shop;
      draw(await call('GET', ''));
    } catch {
      $('publication').hidden = false;
      say('Não foi possível carregar a situação da publicação. Recarregue a página.', true);
    }
  })();
})();
