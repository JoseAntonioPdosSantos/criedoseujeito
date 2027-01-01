'use strict';
// Meu plano (decisions 0050 and 0051): what was contracted, how much is used and, for who is responsible for the
// shop, what can be changed. Every price and date shown comes from the server.
(() => {
  const $ = id => document.getElementById(id);
  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children.filter(c => c !== null && c !== undefined && c !== false));
    return node;
  };
  const item = (label, value) => el('li', {}, label, el('strong', {textContent: value}));
  const money = cents => (cents / 100).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});
  const date = v => v ? v.split('-').reverse().join('/') : '—';
  const price = (cents, cycle) => cents ? `${money(cents)} por ${cycle === 'ANNUAL' ? 'ano' : 'mês'}` : 'Grátis';
  const STATE = {AWAITING: 'Aguardando o seu aceite', ACTIVE: 'Ativo', SUSPENDED: 'Recursos pagos restritos', ENDED: 'Encerrado'};
  const PAYMENT = {TESTE: 'Em teste', PAGA: 'Em dia', EM_ATRASO: 'Em atraso', CANCELADA: 'Cancelada'};
  const REASON = {CONTRACTED: 'contratação', MIGRATED: 'registro do plano que você já tinha', RENEWED: 'renovação', ADJUSTED: 'reajuste', UPGRADED: 'upgrade',
    PLAN_CHANGED: 'troca de plano', CANCELLED_TO_FREE: 'cancelamento', NOT_RENEWED: 'fim sem renovação', CLOSED_FOR_DEBT: 'encerramento por atraso', CHANGED_BY_PLATFORM: 'alteração pela plataforma'};
  const INVOICE = {OPEN: 'em aberto', PAID: 'paga', VOID: 'anulada'};
  const CHANGE = {SCHEDULED: 'Programado', AWAITING_ACCEPTANCE: 'Proposta esperando o seu aceite', AWAITING_PAYMENT: 'Esperando a confirmação do pagamento'};
  let data, used = {}, current = {};
  // Right after the signup the page is the choice of the plan (decision 0054): the offers and going on.
  const choosing = new URLSearchParams(location.search).has('escolher');
  const AFTER = '/painel/comecar';

  async function api(method, path, body) {
    const res = await fetch('/api/v1/shop' + path, {method, headers: body ? {'Content-Type': 'application/json'} : {}, body: body && JSON.stringify(body)});
    if (res.status === 401) location.href = '/painel';
    const out = res.status === 204 ? null : await res.json();
    if (!res.ok) throw Object.assign(new Error(out.errors?.[0]?.message || out.title), {status: res.status});
    return out;
  }
  const say = (text, error) => { $('message').textContent = text; $('message').classList.toggle('error', !!error); };

  // confirm shows what will happen and only goes on with the box ticked.
  function confirm(title, lines, send, next = AFTER) {
    const dialog = $('confirm'), form = $('confirm-form');
    $('confirm-title').textContent = title;
    $('confirm-summary').replaceChildren(...lines.map(textContent => el('p', {textContent})));
    $('confirm-document').textContent = `${data.document.title} (${data.document.version})\n\n${data.document.body}`;
    $('confirm-error').textContent = '';
    form.reset();
    form.onsubmit = async e => {
      e.preventDefault();
      try {
        const done = await send({document: data.document.version, accept: form.elements.accept.checked});
        dialog.close();
        if (choosing) return void location.assign(next);
        await load();
        say(done);
      } catch (error) { $('confirm-error').textContent = error.message; }
    };
    dialog.showModal();
  }
  $('confirm-cancel').onclick = () => $('confirm').close();

  // The high ceilings that stand for unlimited (decision 0050).
  const UNLIMITED = {maxProducts: 1000, maxCategories: 100, maxMonthlyOrders: 5000};
  const unlimited = (l, key) => l[key] === undefined || (UNLIMITED[key] !== undefined && l[key] >= UNLIMITED[key]);
  const amount = (l, key) => unlimited(l, key) ? 'sem limite' : String(l[key]);
  // What exists and is applied by the server (decision 0065); a feature a version does not say, it does not restrict.
  const FEATURES = [['costControl', 'Custo e margem por produto'], ['sheets', 'Fichas técnicas'], ['supplies', 'Insumos'], ['simulation', 'Simulação de preço e metas']];
  const includes = (l, key) => l.features?.[key] !== false && (key !== 'simulation' || l.features?.costControl !== false);

  // What happens at the ceiling of orders, said the same way everywhere.
  const ceiling = l => unlimited(l, 'maxMonthlyOrders') ? 'Encomendas sem limite.'
    : `Até ${l.maxMonthlyOrders} encomendas por mês. Passou disso, elas continuam entrando e você recebe um aviso.`;
  function highlights(l) {
    return [ceiling(l),
      `${unlimited(l, 'maxProducts') ? 'Produtos sem limite' : `Até ${l.maxProducts} produtos ativos, ${l.maxProductPhotos} com foto`}.`,
      l.maxUsers === undefined ? null : `${l.maxUsers === 1 ? '1 usuário' : `Até ${l.maxUsers} usuários`}.`,
      l.maxWhatsApp === undefined ? null : `${l.maxWhatsApp === 1 ? '1 conexão' : `Até ${l.maxWhatsApp} conexões`} de WhatsApp.`,
      ...FEATURES.filter(([key]) => includes(l, key)).map(([, label]) => `${label}.`),
      includes(l, 'costControl') && l.maxReportDays !== undefined ? `Relatório de custos em períodos de até ${l.maxReportDays} dias por vez; o histórico continua todo guardado.` : null,
    ].filter(Boolean);
  }
  // Today against the new plan, only where it changes.
  function difference(limits) {
    const lines = [['Encomendas por mês', 'maxMonthlyOrders'], ['Produtos ativos', 'maxProducts'], ['Usuários', 'maxUsers'], ['Conexões de WhatsApp', 'maxWhatsApp'], ['Dias por relatório de custos', 'maxReportDays']]
      .filter(([, key]) => amount(current, key) !== amount(limits, key)).map(([label, key]) => `${label}: hoje ${amount(current, key)}, depois ${amount(limits, key)}.`);
    for (const [key, label] of FEATURES) {
      if (includes(current, key) !== includes(limits, key)) lines.push(`${label}: ${includes(limits, key) ? 'passa a incluir' : 'deixa de incluir (o que você cadastrou fica guardado)'}.`);
    }
    return lines;
  }

  // What is in use today and will not fit the new plan.
  function impact(limits) {
    const over = [['produtos ativos', 'maxProducts', 'products'], ['produtos com foto', 'maxProductPhotos', 'productPhotos'],
      ['usuários', 'maxUsers', 'users'], ['conexões de WhatsApp', 'maxWhatsApp', 'whatsApp']]
      .filter(([, max, key]) => limits[max] !== undefined && used[key] > limits[max]).map(([label, max, key]) => `${label}: você usa ${used[key]} e o novo plano permite ${limits[max]}`);
    return [over.length ? `Acima do limite do novo plano: ${over.join('; ')}.` : 'O que você usa hoje cabe no novo plano.'];
  }

  // Keeping the plan the shop started with is accepting its conditions; who already did only goes on.
  function accept(t) {
    if (data.accepted) return void location.assign(AFTER);
    confirm('Aceitar as condições', [`Plano ${t.planName}: ${price(t.priceCents, t.cycle)}.`], async by => {
      await api('POST', '/contract/accept', by);
      return 'Aceite registrado.';
    });
  }
  function choice(t) {
    document.querySelector('h1').textContent = 'Escolha como deseja começar.';
    document.querySelector('.page-head .sub').textContent = 'Encontre o plano adequado ao momento do seu negócio.';
    $('offers-title').textContent = 'Planos disponíveis';
    for (const id of ['plan', 'pending', 'history', 'notices']) $(id).hidden = true;
    // With nothing to show as an offer, the plan the shop already has is what there is to accept.
    if (!data.offers.some(o => o.planCode === t.planCode && o.cycle === t.cycle)) {
      $('offer-list').prepend(el('li', {}, el('h3', {textContent: t.planName}), el('p', {}, el('strong', {textContent: price(t.priceCents, t.cycle)})),
        el('button', {type: 'button', className: 'primary', textContent: `Continuar com ${t.planName}`, onclick: () => accept(t)})));
      $('offers').hidden = false;
    }
  }

  // A smaller plan waits for the shop to fit in it: what to do, each with the way to do it.
  const PLACES = [[/WhatsApp/, '/painel#whatsapp'], [/usuários/, '/painel/empresas'], [/fichas|insumos/, '/painel/custos'], [/produtos|fotos/, '/painel/catalogo']];
  function adjust(q) {
    $('adjust-title').textContent = `Antes de passar para o plano ${q.planName}`;
    $('adjust-list').replaceChildren(...q.todo.map(text => {
      const to = PLACES.find(([re]) => re.test(text))?.[1];
      return el('li', {}, el('span', {textContent: text[0].toUpperCase() + text.slice(1)}), to ? el('a', {className: 'button', href: to, textContent: 'Resolver'}) : null);
    }));
    $('adjust').showModal();
  }
  $('adjust-close').onclick = () => $('adjust').close();

  async function choose(planCode, cycle) {
    try {
      const q = await api('POST', '/contract/quote', {planCode, cycle});
      if (q.todo?.length) return void adjust(q);
      const lines = q.kind === 'UPGRADE'
        ? [`Plano ${q.planName}: ${price(q.priceCents, q.cycle)}.`, `Crédito do que já foi pago e não usado: ${money(q.creditCents)}.`,
          `A pagar agora: ${money(q.dueCents)}.`, data.pixKey ? 'Depois de confirmar, pague por Pix e envie o comprovante: o plano é liberado na hora.' : 'O plano muda quando o pagamento for confirmado. Até lá, vale o atual.', `Próxima renovação: ${date(q.nextOn)}.`, ...difference(q.limits)]
        : [q.kind === 'CANCEL' ? `A assinatura paga termina em ${date(q.effectiveOn)} e a loja continua no plano ${q.planName}.` : `Plano ${q.planName}: ${price(q.priceCents, q.cycle)}, a partir de ${date(q.effectiveOn)}.`,
          'Até essa data você continua com tudo o que tem hoje.', ...difference(q.limits), ...impact(q.limits),
          'Nenhum produto, pedido ou configuração é apagado. O que passar do limite do novo plano não poderá ser ampliado.'];
      if (q.founder) lines.splice(1, 0, `Preço de fundadora: ${price(q.founder.priceCents, q.cycle)} por ${q.founder.months} meses. Depois, ${price(q.founder.listCents, q.cycle)}.`,
        'Se você cancelar ou trocar de plano antes, perde o preço de fundadora.');
      confirm(q.kind === 'CANCEL' ? 'Cancelar a assinatura paga' : 'Mudar de plano', lines, async by => {
        await api('POST', '/contract/request', {planCode: q.kind === 'CANCEL' && !planCode ? '' : planCode, cycle, ...by});
        return 'Pedido registrado.';
        // Something to pay: the Pix and the receipt are on the page of the plan.
      }, q.dueCents > 0 ? '/painel/plano' : AFTER);
    } catch (error) { say(error.message, true); }
  }

  // An open charge: the Pix to make and the receipt, which gives the access at once (decision 0055).
  function charge(i) {
    const li = el('li', {}, el('h3', {textContent: 'Cobrança em aberto'}), el('p', {textContent: `${money(i.amountCents)}, vencimento em ${date(i.dueOn)}.`}));
    const hint = textContent => el('p', {className: 'hint', textContent});
    if (i.receipt === 'PENDING') { li.append(hint('Comprovante enviado e em conferência. O seu acesso já está liberado.')); return li; }
    if (i.receipt === 'BLOCKED') { li.append(el('p', {className: 'message error', textContent: `Recursos pagos bloqueados: ${i.receiptNote} Fale com a plataforma.`})); return li; }
    if (i.receipt === 'REFUSED') li.append(el('p', {className: 'message error', textContent: `Há um problema com o comprovante: ${i.receiptNote}`}));
    if (!data.pixKey) { li.append(hint('O pagamento é combinado com a plataforma; nenhum dado de cartão é pedido aqui.')); return li; }
    const file = el('input', {type: 'file', accept: 'application/pdf,image/jpeg,image/png,image/webp'});
    const send = el('button', {type: 'button', className: 'primary', textContent: 'Enviar comprovante', onclick: async () => {
      if (!file.files[0]) return say('Escolha o arquivo do comprovante.', true);
      send.disabled = true;
      try {
        const res = await fetch(`/api/v1/shop/contract/invoices/${i.id}/receipt`, {method: 'POST', headers: {'Content-Type': file.files[0].type || 'application/octet-stream'}, body: file.files[0]});
        if (!res.ok) throw new Error((await res.json()).title);
        await load();
        say('Comprovante enviado. O seu acesso já está liberado enquanto conferimos o Pix.');
      } catch (error) { say(error.message, true); send.disabled = false; }
    }});
    const copy = el('button', {type: 'button', textContent: 'Copiar chave Pix', onclick: async () => {
      try { await navigator.clipboard.writeText(data.pixKey); say('Chave Pix copiada.'); } catch { say(`Chave Pix: ${data.pixKey}`); }
    }});
    li.append(el('p', {}, 'Chave Pix: ', el('strong', {textContent: data.pixKey})), el('p', {textContent: `Em nome de ${data.pixHolder}.`}), copy,
      el('label', {}, 'Comprovante (PDF ou foto, até 5 MB)', file), send);
    return li;
  }

  // The plans side by side, from the same offers as the cards (decision 0055).
  function compare(term) {
    const plans = [...new Map(data.offers.map(o => [o.planCode, o])).values()];
    $('compare').hidden = plans.length < 2;
    if (plans.length < 2) return;
    const of = (code, cycle) => data.offers.find(o => o.planCode === code && o.cycle === cycle);
    const count = key => p => unlimited(p.limits, key) ? 'Sem limite' : String(p.limits[key]);
    const rows = [
      ['Por mês', p => { const o = of(p.planCode, 'MONTHLY') || of(p.planCode, 'NONE'); return o ? (o.priceCents ? money(o.priceCents) : 'Grátis') : '—'; }],
      ['Por ano', p => { const o = of(p.planCode, 'ANNUAL'); return o ? money(o.priceCents) : '—'; }],
      ['Produtos ativos', count('maxProducts')], ['Produtos com foto', count('maxProductPhotos')], ['Encomendas por mês', count('maxMonthlyOrders')],
      ['Usuários', count('maxUsers')], ['Conexões de WhatsApp', count('maxWhatsApp')],
      ...FEATURES.map(([key, label]) => [label, p => includes(p.limits, key) ? 'Sim' : 'Não']),
    ];
    const cell = (tag, textContent, props) => el(tag, {textContent, ...props});
    $('compare-table').replaceChildren(
      el('thead', {}, el('tr', {}, cell('th', 'O que inclui', {scope: 'col'}), ...plans.map(p => cell('th', p.planCode === term.planCode ? `${p.planName} (seu plano)` : p.planName, {scope: 'col'})))),
      el('tbody', {}, ...rows.map(([label, value]) => el('tr', {}, cell('th', label, {scope: 'row'}), ...plans.map(p => cell('td', value(p)))))));
  }

  function contract() {
    const t = data.contract.term, facts = [['Situação', STATE[data.contract.status]], ['Cobrança', t.cycle === 'ANNUAL' ? 'Anual, à vista' : t.cycle === 'MONTHLY' ? 'Mensal' : 'Sem cobrança']];
    if (t.cycle !== 'NONE') facts.push(['Pagamento', PAYMENT[data.state]], [data.state === 'TESTE' ? 'Teste até' : 'Pago até', date(data.paidUntil)], ['Renovação', date(t.endsOn)]);
    if (t.protectedUntil) facts.push(['Preço protegido até', date(t.protectedUntil)]);
    $('plan-price').textContent = price(t.priceCents, t.cycle);
    if (t.cycle !== 'NONE' && !data.offers.some(o => o.planCode === t.planCode && o.cycle === t.cycle && o.priceCents === t.priceCents)) {
      facts.push(['Condições preservadas', 'As suas continuam, mesmo fora de venda']);
    }
    $('contract-facts').replaceChildren(...facts.map(([k, v]) => el('div', {}, el('dt', {textContent: k}), el('dd', {textContent: v}))));
    $('contract-facts').hidden = false;
    $('owner-only').hidden = true;

    $('notices').replaceChildren(...data.notices.map(textContent => el('p', {textContent})));
    $('notices').hidden = !data.notices.length;

    const pending = [];
    if (!data.accepted) pending.push(el('li', {}, el('h3', {textContent: 'Aceite das condições'}),
      el('p', {textContent: `O plano ${t.planName} está em uso e ainda não tem o seu aceite.`}),
      el('button', {type: 'button', className: 'primary', textContent: 'Ler e aceitar', onclick: () => confirm('Aceitar as condições', [`Plano ${t.planName}: ${price(t.priceCents, t.cycle)}.`], async by => {
        await api('POST', '/contract/accept', by);
        return 'Aceite registrado.';
      })})));
    for (const c of data.changes.filter(c => CHANGE[c.status])) {
      const what = c.kind === 'CANCEL' || c.kind === 'NO_RENEW' ? 'Fim da assinatura paga' : `${c.planName || t.planName}: ${price(c.priceCents, c.cycle)}`;
      const actions = [];
      if (c.status === 'AWAITING_ACCEPTANCE') actions.push(el('button', {type: 'button', className: 'primary', textContent: 'Ler e aceitar', onclick: () =>
        confirm('Aceitar a proposta', [`${what}, a partir de ${date(c.effectiveOn)}.`, 'Sem o seu aceite, nada muda.'], async by => {
          await api('POST', '/contract/accept', {changeId: c.id, ...by});
          return 'Proposta aceita.';
        })}));
      const back = (label, done) => el('button', {type: 'button', textContent: label, onclick: async () => {
        try { await api('DELETE', `/contract/changes/${c.id}`); await load(); say(done); } catch (error) { say(error.message, true); }
      }});
      if (c.origin === 'OWNER') actions.push(back('Desistir', 'Pedido desfeito. Nada mudou.'));
      else if (c.status === 'AWAITING_ACCEPTANCE') actions.push(back('Recusar proposta', 'Proposta recusada. As suas condições continuam as mesmas.'));
      pending.push(el('li', {}, el('h3', {textContent: CHANGE[c.status]}), el('p', {textContent: `${what}, a partir de ${date(c.effectiveOn)}.`}),
        c.note ? el('p', {className: 'hint', textContent: c.note}) : null, ...actions));
    }
    for (const i of data.invoices.filter(i => i.status === 'OPEN')) pending.push(charge(i));
    $('pending-list').replaceChildren(...pending);
    $('pending').hidden = !pending.length;

    const paid = t.cycle !== 'NONE';
    $('offers-note').textContent = data.paidContracting ? 'Subir de plano vale após o pagamento; descer ou cancelar vale no fim do período.'
      : 'A contratação de planos pagos pelo painel ainda não está liberada: fale com a plataforma.';
    $('offer-list').replaceChildren(...data.offers.map(o => {
      const current = o.planCode === t.planCode && o.cycle === t.cycle;
      // The saving of a year against twelve months of the same plan.
      const monthly = o.cycle === 'ANNUAL' && data.offers.find(x => x.planCode === o.planCode && x.cycle === 'MONTHLY');
      const saving = monthly ? Math.round((1 - o.priceCents / (monthly.priceCents * 12)) * 100) : 0;
      const li = el('li', {}, el('h3', {textContent: `${o.planName}${o.cycle === 'ANNUAL' ? ' · anual' : o.cycle === 'MONTHLY' ? ' · mensal' : ''}`}),
        el('p', {}, el('strong', {textContent: price(o.priceCents, o.cycle)})),
        o.description ? el('p', {textContent: o.description}) : null,
        saving > 0 ? el('p', {className: 'hint', textContent: `Economia de ${saving}% em relação a 12 meses (${money(monthly.priceCents * 12)}).`}) : null,
        o.founder ? el('p', {className: 'plan-founder', textContent: `Preço de fundadora: ${price(o.founder.priceCents, o.cycle)} por ${o.founder.months} meses${o.founder.until ? `, para quem contratar até ${date(o.founder.until)}` : ''}.`}) : null,
        el('ul', {className: 'plan-includes'}, ...highlights(o.limits).map(textContent => el('li', {textContent}))));
      if (o.recommended) li.prepend(el('p', {className: 'plan-recommended', textContent: 'Recomendado'}));
      if (current) li.setAttribute('aria-current', 'true');
      const free = o.cycle === 'NONE';
      if (choosing && current) {
        li.append(el('button', {type: 'button', className: 'primary', textContent: `Continuar com ${o.planName}`, onclick: () => accept(t)}));
        return li;
      }
      li.append(current ? el('p', {textContent: 'Seu plano atual'}) : free && !paid ? null : el('button', {type: 'button', disabled: !free && !data.paidContracting,
        className: o.recommended && data.paidContracting ? 'primary' : '',
        textContent: free ? 'Cancelar assinatura paga' : `Escolher ${o.planName} ${o.cycle === 'ANNUAL' ? 'anual' : 'mensal'}`,
        onclick: () => choose(free ? '' : o.planCode, free ? '' : o.cycle)}));
      return li;
    }));
    $('offers').hidden = !data.offers.length;
    compare(t);
    if (choosing) return void choice(t);

    const rows = (id, list, text, empty) => $(id).replaceChildren(...(list.length ? list.map(x => el('li', {textContent: text(x)})) : [el('li', {textContent: empty})]));
    rows('terms', data.terms, x => `${date(x.startsOn)} a ${date(x.closedOn || x.endsOn)}: ${x.planName}, ${price(x.priceCents, x.cycle)} (${REASON[x.reason] || x.reason})`, 'Nenhuma vigência.');
    rows('invoices', data.invoices, i => `${date(i.dueOn)}: ${money(i.amountCents)}, ${INVOICE[i.status]}`, 'Nenhuma cobrança.');
    rows('acceptances', data.acceptances, a => `${Fuso.dateTime(a.at)}: ${a.email}, texto ${a.document}`, 'Nenhum aceite registrado.');
    $('history').hidden = false;
  }

  async function load() {
    const res = await fetch('/api/v1/shop/plan').catch(() => null);
    if (res?.status === 401) return void (location.href = '/painel');
    if (!res?.ok) return void say('Não foi possível carregar o seu plano. Tente de novo.', true);
    const {plan, usage, ordersResetOn} = await res.json(), limits = plan.limits;
    [used, current] = [usage, limits];
    $('plan-name').textContent = plan.name;
    $('plan-price').textContent = plan.priceCents ? `${money(plan.priceCents)} por mês` : 'Grátis';
    $('usage').replaceChildren(...[['Produtos ativos', 'maxProducts', 'products'], ['Produtos com foto', 'maxProductPhotos', 'productPhotos'],
      ['Encomendas neste mês', 'maxMonthlyOrders', 'monthlyOrders'], ['Usuários', 'maxUsers', 'users'], ['Conexões de WhatsApp', 'maxWhatsApp', 'whatsApp']]
      .filter(([, , key]) => usage[key] !== undefined).map(([label, max, key]) =>
        item(label, unlimited(limits, max) ? `${usage[key]}, sem limite` : `${usage[key]} de ${limits[max]}`)));
    const reached = !unlimited(limits, 'maxMonthlyOrders') && usage.monthlyOrders >= limits.maxMonthlyOrders;
    $('ceiling').textContent = unlimited(limits, 'maxMonthlyOrders') ? '' : reached
      ? `Você usou ${usage.monthlyOrders} de ${limits.maxMonthlyOrders} encomendas deste mês. A contagem renova em ${date(ordersResetOn)}. As próximas continuam entrando e nada é escondido; para um plano com mais espaço, compare abaixo.`
      : `${ceiling(limits)} A contagem renova em ${date(ordersResetOn)}.`;
    $('ceiling').classList.toggle('plan-reached', reached);
    $('features').replaceChildren(...FEATURES.map(([key, label]) => item(label, includes(limits, key) ? 'Incluído' : 'Não incluído')));
    $('plan').hidden = choosing;
    say('');
    try {
      data = await api('GET', '/contract');
      contract();
    } catch (error) {
      if (error.status !== 403) say(error.message, true); // staff see the limits only
      if (choosing) {
        $('plan').hidden = false; // the choice could not be loaded: the plan in force stays in sight
        $('plan').append(el('p', {}, el('a', {className: 'button', href: AFTER, textContent: 'Continuar a configuração'})));
      }
    }
  }
  load();
})();
