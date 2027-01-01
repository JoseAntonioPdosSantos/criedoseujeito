'use strict';
const $ = id => document.getElementById(id);
const SOURCES = {SELF: 'Cadastro pelo link', ADMIN: 'Cadastrada por você', CLI: 'Linha de comando'};
const STATUSES = {ATIVA: 'Ativa', SUSPENSA: 'Suspensa', PENDENTE: 'Pendente', REJEITADA: 'Rejeitada', ENCERRADA: 'Encerrada'};
const BILLING = {TESTE: 'Em teste', EM_DIA: 'Em dia', EM_ATRASO: 'Em atraso', INADIMPLENTE: 'Inadimplente', CANCELADA: 'Cancelada'};
const money = cents => (cents / 100).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});
const dayOnly = iso => iso.split('-').reverse().join('/');
let offset = 0, timer;
const opened = new Set(); // shops whose billing details stay open when the list reloads

// Each screen has its own line for what happened.
function say(text, error) {
  const line = $($('panel').hidden ? 'login-message' : 'message');
  line.textContent = text;
  line.classList.toggle('error', !!error);
  if (line.id === 'message' && text) AdminShell.place(line);
}
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(c => c !== null && c !== undefined && c !== false)); // a missing child is nothing, never the word "null"
  return node;
}
async function api(method, path, body) {
  const res = await fetch('/api/v1/admin' + path, {method,
    headers: body ? {'Content-Type': 'application/json'} : {}, body: body && JSON.stringify(body)});
  const data = res.status === 204 ? null : await res.json();
  if (!res.ok) {
    if (res.status === 401 && path !== '/auth/login') show(false);
    throw new Error(data.errors?.[0]?.message || data.title);
  }
  return data;
}
const guard = fn => async event => {
  event?.preventDefault();
  try { await fn(event); } catch (e) { say(e.message, true); }
};
function show(logged) {
  $('login').hidden = logged;
  $('panel').hidden = !logged;
  $('home').hidden = !logged;
  if (logged) AdminShell.start();
}
const day = iso => Fuso.date(iso);

// An indicator: what it counts, the number and, under it, what completes the reading.
function metric(label, value, icon, note) {
  const mark = el('span', {className: 'mark', ariaHidden: 'true'});
  mark.innerHTML = AdminShell.icon(icon);
  return el('li', {}, mark, el('small', {textContent: label}), el('strong', {textContent: String(value)}), note ? el('em', {textContent: note}) : null);
}
const stat = (label, value) => el('li', {}, label, el('strong', {}, value instanceof Node ? value : String(value)));
const tag = (text, tone = '') => el('span', {className: `badge ${tone}`.trim(), textContent: text});

let counts = null, sales = null; // of the shops and of the sales; the overview needs both
function overview() {
  if (!counts || !sales) return;
  const c = counts.counts, b = sales.billing, total = Object.values(c).reduce((a, x) => a + x, 0);
  const late = (b.EM_ATRASO || 0) + (b.INADIMPLENTE || 0);
  $('home-metrics').replaceChildren(metric('Empresas cadastradas', total, 'store', `${counts.createdSince['7d']} nos últimos 7 dias`),
    metric('Empresas ativas', c.ATIVA || 0, 'check', `${c.SUSPENSA || 0} suspensas`),
    metric('Em período de teste', b.TESTE || 0, 'clock', `${late} em débito`),
    metric('Vendas confirmadas · 30 dias', money(sales.soldCents30), 'chart', `${sales.orders30} pedidos enviados`));
  $('hero-title').textContent = `${c.ATIVA || 0} ${c.ATIVA === 1 ? 'empresa ativa' : 'empresas ativas'} na plataforma`;
  $('hero-text').textContent = `${late} em débito · ${b.TESTE || 0} em período de teste.`;
}

function countsOf(data) {
  counts = data;
  const c = data.counts;
  const total = Object.values(c).reduce((a, b) => a + b, 0);
  $('counts').replaceChildren(metric('Empresas', total, 'store', `${data.createdSince['30d']} novas em 30 dias`), metric('Ativas', c.ATIVA || 0, 'check', 'Operação habilitada'),
    metric('Suspensas', c.SUSPENSA || 0, 'alert', 'Acesso interrompido'), metric('Novas em 7 dias', data.createdSince['7d'], 'people', 'Cadastros recentes'));
  overview();
}

// The share of the subscriptions in good standing, drawn as a ring; the list beside it says every number.
function ring(box, parts) {
  const total = parts.reduce((a, p) => a + p[0], 0), ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 42 42'); svg.setAttribute('aria-hidden', 'true');
  const circle = (color, share, start) => {
    const node = document.createElementNS(ns, 'circle');
    for (const [k, v] of Object.entries({cx: 21, cy: 21, r: 15.9155, fill: 'none', stroke: color, 'stroke-width': 4.5, 'stroke-dasharray': `${share} ${100 - share}`, 'stroke-dashoffset': 25 - start})) node.setAttribute(k, v);
    svg.append(node);
  };
  circle('#eadfe8', 100, 0);
  let start = 0;
  for (const [n, color] of parts) if (n) { circle(color, n / total * 100, start); start += n / total * 100; }
  box.replaceChildren(svg, el('p', {}, el('strong', {textContent: String(total)}), el('small', {textContent: total === 1 ? 'assinatura' : 'assinaturas'})));
}

async function trustPanel() {
  const res = await fetch('/api/v1/admin/trust/dashboard');
  if (!res.ok) { $('home-mode').textContent = 'A central não respondeu agora.'; return; }
  const d = await res.json();
  $('home-mode').textContent = d.mode === 'shadow' ? 'Modo sombra: a pontuação é registrada, sem bloquear publicação.' : 'Modo análise: pontuação alta pede conferência de uma pessoa.';
  $('home-trust').replaceChildren(stat('Casos em aberto', Object.values(d.openCases).reduce((a, n) => a + n, 0)),
    stat('Lojas publicadas', d.shops.PUBLISHED || 0), stat('Para revisar ou priorizar', (d.bands.REVISAR || 0) + (d.bands.PRIORIDADE || 0)));
}

async function summary() {
  const s = await api('GET', '/summary');
  sales = s;
  const b = s.billing, late = (b.EM_ATRASO || 0) + (b.INADIMPLENTE || 0);
  $('money').replaceChildren(metric('Receita mensal prevista', money(s.monthlyCents), 'card', 'Valor das assinaturas'),
    metric('Pedidos · 30 dias', s.orders30, 'box', 'Enviados às empresas'), metric('Vendas confirmadas · 30 dias', money(s.soldCents30), 'chart', 'Não são receita da plataforma'));
  $('billing-status').replaceChildren(stat(tag('Em dia'), b.EM_DIA || 0), stat(tag('Em teste', 'warn'), b.TESTE || 0),
    stat(tag('Em débito', 'off'), late), stat(tag('Canceladas', 'gray'), b.CANCELADA || 0));
  ring($('billing-ring'), [[b.EM_DIA || 0, '#2f8a66'], [b.TESTE || 0, '#66376a'], [late, '#b4505c'], [b.CANCELADA || 0, '#948a96']]);
  bars($('chart'), s.days);
  const top = Math.max(0, ...s.days.map(d => d.orders));
  $('chart-scale').replaceChildren(...[Math.max(1, top), Math.round(Math.max(1, top) / 2), 0].map(n => el('span', {textContent: String(n)})));
  $('chart-axis').replaceChildren(...(s.days.length ? [0, 7, 14, 21, s.days.length - 1].filter(i => s.days[i]).map(i => el('span', {textContent: dayOnly(s.days[i].day).slice(0, 5)})) : []));
  $('chart-note').textContent = `${s.orders30} pedidos enviados, ${s.confirmed30} confirmados nos últimos 30 dias.`;
  overview();
  await trustPanel();
}

// Orders sent and confirmed per day; the day's numbers are in each pair's title and the totals beside the chart.
function bars(box, days) {
  const top = Math.max(1, ...days.map(d => d.orders));
  const bar = n => el('i', {style: `height:${Math.round(n / top * 100)}%`});
  box.replaceChildren(...days.map(d => el('span', {
    title: `${dayOnly(d.day)}: ${d.orders} pedidos, ${d.confirmed} confirmados, ${money(d.soldCents)}`}, bar(d.orders), bar(d.confirmed))));
}

function field(label, input) { return el('label', {}, label, input); }
function select(name, options, value) {
  const s = el('select', {name}, ...options.map(([v, t]) => el('option', {value: v, textContent: t})));
  s.value = value;
  return s;
}

async function details(shop, box) {
  const d = await api('GET', `/shops/${shop.id}`);
  // A shop may stay on a plan that is closed, so that plan is offered even when it is not open.
  const plan = select('plan', planList.filter(p => p.open || p.code === d.planCode).map(p => [p.code, `${p.latest.name} (${p.code})`]), d.planCode);
  const move = el('input', {type: 'checkbox', name: 'move'});
  const behind = d.planVersion < d.planLatestVersion;
  const price = Dinheiro.input(d.priceCents, undefined, {name: 'price'});
  const state = select('state', [['TESTE', 'Em teste'], ['PAGA', 'Paga'], ['CANCELADA', 'Cancelada']], d.state);
  const end = el('input', {name: 'periodEnd', type: 'date', value: d.periodEnd, required: true});
  const grace = el('input', {name: 'grace', type: 'number', min: '0', max: '90', value: String(d.graceDays)});
  const sub = el('form', {className: 'sub-form', onsubmit: guard(async () => {
    await api('PUT', `/shops/${shop.id}/subscription`, {planCode: plan.value, moveToLatest: move.checked, priceCents: Dinheiro.parse(price.value) ?? 0,
      state: state.value, periodEnd: end.value, graceDays: Number(grace.value)});
    say(`Assinatura de ${shop.name} salva.`);
    await Promise.all([load(true), summary()]);
  })}, field('Plano', plan),
    ...(behind ? [el('label', {}, el('span', {textContent: `Está na versão ${d.planVersion}; a atual é a ${d.planLatestVersion}. Passar para a atual`}), move)] : []),
    el('p', {className: 'hint', textContent: `Limites desta loja: ${d.limits.maxProducts} produtos, ${d.limits.maxProductPhotos} com foto (plano ${d.planCode}, versão ${d.planVersion}).`}),
    field('Valor mensal (R$)', price), field('Situação combinada', state),
    field('Vence em', end), field('Dias de carência', grace), el('button', {textContent: 'Salvar assinatura'}));

  const months = el('input', {name: 'months', type: 'number', min: '1', max: '24', value: '1', required: true});
  const amount = Dinheiro.input(d.priceCents, undefined, {name: 'amount', required: true});
  const note = el('input', {name: 'note', maxLength: 200, placeholder: 'Ex.: Pix de 12/12'});
  const pay = el('form', {className: 'sub-form', onsubmit: guard(async () => {
    const r = await api('POST', `/shops/${shop.id}/payments`, {amountCents: Dinheiro.parse(amount.value), months: Number(months.value), note: note.value});
    say(`Pagamento lançado: ${shop.name} paga até ${dayOnly(r.periodEnd)}.`);
    await Promise.all([load(true), summary()]);
  })}, field('Meses pagos', months), field('Valor recebido (R$)', amount), field('Anotação', note),
    el('button', {className: 'primary', textContent: 'Lançar pagamento'}));

  const history = d.payments.length
    ? el('ul', {className: 'plain'}, ...d.payments.map(p => el('li', {textContent:
        `${day(p.at)} · ${money(p.amountCents)} · ${p.months} ${p.months === 1 ? 'mês' : 'meses'} · pago até ${dayOnly(p.paidUntil)}${p.note ? ' · ' + p.note : ''}`})))
    : el('p', {className: 'hint', textContent: 'Nenhum pagamento lançado ainda.'});
  const chart = el('div', {className: 'chart small', role: 'img', ariaLabel: 'Pedidos por dia nos últimos 30 dias'});
  bars(chart, d.days);
  const total = d.days.reduce((a, x) => ({o: a.o + x.orders, c: a.c + x.confirmed, v: a.v + x.soldCents}), {o: 0, c: 0, v: 0});
  box.replaceChildren(el('h3', {textContent: 'Assinatura'}), sub, el('h3', {textContent: 'Importação por agente'}), await importKeyBox(shop), el('h3', {textContent: 'Lançar pagamento'}), pay,
    el('h3', {textContent: 'Pagamentos'}), history,
    el('h3', {textContent: 'Vendas em 30 dias'}), chart,
    el('p', {className: 'hint', textContent: `${total.o} pedidos, ${total.c} confirmados, ${money(total.v)}.`}));
}

// The import key (decision 0037): made here, shown once, never recoverable. It lets an external agent fill the shop's
// drafts; nothing it does is published.
async function importKeyBox(shop) {
  const path = `/shops/${shop.id}/import-key`;
  const status = el('p', {className: 'hint', role: 'status'});
  const secret = el('div', {className: 'created', hidden: true});
  const hours = el('input', {name: 'hours', type: 'number', min: '1', max: '72', value: '24', required: true});
  const form = el('form', {className: 'sub-form'});
  const box = el('div', {className: 'import-key'}, el('p', {className: 'hint', textContent:
    'Uma chave deixa um agente externo preencher os rascunhos desta loja (perfil, catálogo, fotos e cores). Ele não publica nada nem apaga o que a dona fez. A chave aparece uma única vez; revogue se ela vazar.'}), status, form, secret);
  async function refresh() {
    const k = await api('GET', path);
    const active = k.active;
    status.textContent = !k.key ? 'Nenhuma chave emitida.'
      : active ? `Chave ativa até ${Fuso.dateTime(k.key.expiresAt)}${k.key.lastUsedAt ? `; último uso em ${Fuso.dateTime(k.key.lastUsedAt)}` : '; ainda não usada'}.`
      : 'A última chave expirou.';
    const issue = el('button', {className: 'primary', textContent: active ? 'Emitir outra (revoga a atual)' : 'Emitir chave'});
    const buttons = [field('Validade (horas, de 1 a 72)', hours), issue];
    if (active) buttons.push(el('button', {type: 'button', textContent: 'Revogar', onclick: guard(async () => {
      await api('DELETE', path);
      secret.hidden = true;
      say(`Chave de ${shop.name} revogada.`);
      await refresh();
    })}));
    form.onsubmit = guard(async () => {
      if (active) await api('DELETE', path);
      const made = await api('POST', path, {hours: Number(hours.value)});
      const field_ = el('input', {readOnly: true, value: made.key, ariaLabel: 'Chave de importação', size: 40});
      field_.onfocus = () => field_.select();
      secret.replaceChildren(el('p', {textContent: 'Copie agora: esta chave não será mostrada de novo.'}), field_);
      secret.hidden = false;
      say(`Chave de ${shop.name} emitida.`);
      await refresh();
    });
    form.replaceChildren(...buttons);
  }
  await refresh();
  return box;
}

function row(shop) {
  const suspended = shop.status === 'SUSPENSA';
  const canToggle = shop.status === 'ATIVA' || suspended;
  const button = el('button', {type: 'button', textContent: suspended ? 'Reativar' : 'Suspender', onclick: guard(async () => {
    if (!suspended && !button.dataset.armed) { // suspending asks twice
      button.dataset.armed = '1';
      button.textContent = 'Confirmar: suspender';
      setTimeout(() => { if (button.isConnected) { delete button.dataset.armed; button.textContent = 'Suspender'; } }, 4000);
      return;
    }
    await api('POST', `/shops/${shop.id}/status`, {status: suspended ? 'ATIVA' : 'SUSPENSA'});
    say(suspended ? `${shop.name} reativada.` : `${shop.name} suspensa: ninguém entra no painel.`);
    await load(true);
  })});
  const box = el('div', {className: 'shop-more'});
  const win = AdminShell.frame(box, `${shop.name} · cobrança e vendas`);
  const more = el('button', {type: 'button', textContent: 'Cobrança e vendas', ariaHasPopup: 'dialog', onclick: guard(async () => {
    await details(shop, box);
    opened.add(shop.id);
    AdminShell.openDialog(win);
  })});
  // A window closed by the person stays closed; one open when the list reloads opens again.
  win.addEventListener('close', () => { if (win.isConnected) opened.delete(shop.id); });
  if (opened.has(shop.id)) details(shop, box).then(() => AdminShell.openDialog(win), () => opened.delete(shop.id));
  const late = shop.billing === 'EM_ATRASO' || shop.billing === 'INADIMPLENTE';
  const billing = () => tag(BILLING[shop.billing] || '—', late || shop.billing === 'CANCELADA' ? 'off' : shop.billing === 'TESTE' ? 'warn' : '');
  const cell = (className, ...children) => el('div', {className}, ...children);
  if (shop.status === 'ENCERRADA') { // removed: only the trace of it remains
    return el('li', {className: 'shop off'}, cell('shop-main', el('strong', {textContent: shop.name}), el('small', {textContent: `/${shop.slug}`})),
      cell('only-companies', tag('Removida', 'gray')), cell('', '—'), cell('only-companies', '—'),
      cell('only-billing', '—'), cell('only-billing', '—'), cell('only-billing', '—'), cell('row-actions'));
  }
  const removal = removalControls(shop);
  return el('li', {className: 'shop' + (suspended ? ' off' : '')},
    cell('shop-main', el('strong', {textContent: shop.name}),
      el('small', {textContent: `/${shop.slug} · ${shop.ownerEmail}`}),
      el('small', {textContent: `${shop.ownerName ? shop.ownerName + ' · ' : ''}${SOURCES[shop.source] || shop.source} em ${day(shop.createdAt)}`})),
    cell('only-companies', tag(STATUSES[shop.status] || shop.status, shop.status === 'ATIVA' ? '' : 'off'),
      shop.removalOn ? el('small', {textContent: `${shop.removalByPlatform ? 'Remoção' : 'Exclusão pedida pela dona'} a partir de ${day(shop.removalOn)}`}) : null),
    cell('', billing()),
    cell('only-companies', el('strong', {textContent: shop.plan || '—'}),
      shop.plan ? el('small', {textContent: `vence em ${dayOnly(shop.periodEnd)}`}) : null,
      shop.plan ? el('small', {textContent: `30 dias: ${shop.orders30} pedidos, ${money(shop.soldCents30)}`}) : null),
    cell('only-billing', shop.plan || '—'),
    cell('only-billing', shop.plan ? money(shop.priceCents || 0) : '—'),
    cell('only-billing', shop.plan ? dayOnly(shop.periodEnd) : '—'),
    cell('row-actions', more, canToggle ? button : null, removal), win);
}

// Removing a shop (decision 0049): later, with time to give up, or at once. Both ask for the reason, the name typed
// and the password; at once also asks for the shop to be suspended before and the loss to be accepted.
function removalControls(shop) {
  if (shop.removalByPlatform) {
    return el('button', {type: 'button', textContent: 'Cancelar remoção', onclick: guard(async () => {
      await api('DELETE', `/shops/${shop.id}/removal`);
      say(`Remoção de ${shop.name} cancelada.`);
      await Promise.all([load(true), summary()]);
    })});
  }
  return el('button', {type: 'button', className: 'danger', textContent: 'Remover', ariaHasPopup: 'dialog', onclick: guard(async () => {
    const state = await api('GET', `/shops/${shop.id}/removal`);
    // The window stays out of the list, which may be redrawn while the person is still typing.
    const box = el('div'), win = AdminShell.frame(box, `Remover ${shop.name}`);
    win.addEventListener('close', () => win.remove()); // and the password goes with it
    $('shops').closest('section').append(win);
    const when = value => el('input', {type: 'radio', name: 'when', value, checked: value === 'grace', disabled: value === 'now' && !state.suspended});
    const reason = el('input', {name: 'reason', required: true, minLength: 5, maxLength: 300});
    const name = el('input', {name: 'name', required: true, autocomplete: 'off'});
    const password = el('input', {name: 'password', type: 'password', required: true, autocomplete: 'current-password'});
    const accept = el('input', {type: 'checkbox', name: 'accept'});
    const acceptLine = el('label', {className: 'check', hidden: true}, accept, 'Sei que os dados da loja serão apagados agora e não voltam');
    const problem = el('p', {className: 'hint error', role: 'alert'});
    const submit = el('button', {className: 'danger', textContent: 'Agendar remoção'});
    const now = when('now');
    const form = el('form', {onsubmit: async event => {
      event.preventDefault();
      problem.textContent = '';
      submit.disabled = true;
      try {
        const immediately = now.checked;
        await api('POST', `/shops/${shop.id}/removal`, {when: immediately ? 'now' : 'grace', reason: reason.value, name: name.value, password: password.value, acceptLoss: accept.checked});
        win.close();
        say(immediately ? `${shop.name}: fora do ar. Os dados são apagados em até um minuto.` : `${shop.name}: fora do ar, com a remoção agendada. Você pode cancelar até a data.`);
        await Promise.all([load(true), summary()]);
      } catch (error) {
        problem.textContent = error.message;
        submit.disabled = false;
      }
    }},
      el('p', {textContent: 'Apaga catálogo, fotos, clientes, encomendas, avaliações, agenda, custos, marca, WhatsApp e equipe. Ficam as cobranças, a auditoria, as reclamações e o endereço, que continua reservado. A conta de acesso de quem é dono também continua.'}),
      state.pendingOrders ? el('p', {className: 'notice', textContent: `Atenção: há ${state.pendingOrders === 1 ? '1 encomenda em andamento' : `${state.pendingOrders} encomendas em andamento`}. Quem encomendou perde o pedido.`}) : null,
      state.blocked ? el('p', {className: 'notice', textContent: 'Esta loja foi tirada do ar pela central. Confira os casos antes: o conteúdo dela também é apagado.'}) : null,
      el('fieldset', {className: 'group-box'}, el('legend', {textContent: 'Quando remover'}),
        el('label', {className: 'check'}, when('grace'), `Com prazo: sai do ar agora e é apagada em ${state.policy.graceDays} dias. Dá para cancelar.`),
        el('label', {className: 'check'}, now, 'Imediatamente: sem volta. Para casos extremos.'),
        state.suspended ? null : el('p', {className: 'hint', textContent: 'Para remover de imediato, suspenda a empresa antes.'})),
      el('label', {}, 'Motivo (fica na auditoria)', reason), el('label', {}, `Escreva o nome da loja: ${state.name}`, name),
      el('label', {}, 'Sua senha', password), acceptLine, problem, submit);
    form.onchange = () => {
      acceptLine.hidden = !now.checked;
      submit.textContent = now.checked ? 'Remover agora, sem volta' : 'Agendar remoção';
    };
    box.replaceChildren(form);
    AdminShell.openDialog(win);
  })});
}

// The newest shops, on the overview.
function recent(shops) {
  $('recent').replaceChildren(...shops.slice(0, 4).map(shop => el('li', {className: 'shop'},
    el('div', {className: 'shop-main'}, el('strong', {textContent: shop.name}), el('small', {textContent: `/${shop.slug}`})),
    el('div', {}, tag(STATUSES[shop.status] || shop.status, shop.status === 'ATIVA' ? '' : 'off')),
    el('div', {}, tag(BILLING[shop.billing] || '—', shop.billing === 'TESTE' ? 'warn' : shop.billing === 'EM_DIA' ? '' : 'off')),
    el('div', {textContent: money(shop.soldCents30 || 0)}),
    el('div', {className: 'row-actions'}, el('button', {type: 'button', textContent: 'Detalhes', ariaLabel: `Detalhes de ${shop.name}`, onclick: guard(async () => {
      opened.add(shop.id);
      AdminShell.show('empresas');
      await load(true);
    })})))));
}

async function load(reset) {
  if (reset) offset = 0;
  const params = new URLSearchParams({q: $('q').value, status: $('status').value, billing: $('billing').value, offset: String(offset)});
  const data = await api('GET', '/shops?' + params);
  countsOf(data);
  const rows = data.shops.map(row);
  if (reset && $('message').closest('#shops')) document.querySelector('.adm-main').prepend($('message')); // the row that held it is replaced
  if (reset && !params.get('q') && !params.get('status') && !params.get('billing')) recent(data.shops);
  if (reset) $('shops').replaceChildren(...rows); else $('shops').append(...rows);
  offset += data.shops.length;
  $('more').hidden = !data.more;
  $('empty').hidden = $('shops').children.length > 0;
}

// Plans (decisions 0027 and 0050).
const PLAN_STATE = {PREPARING: 'Em preparação', SCHEDULED: 'Programado', SELLING: 'Em comercialização', OFF_SALE: 'Fora de comercialização', ARCHIVED: 'Arquivado'};
let planList = [], defaultPlan = '', editingPlan = null;
// The high ceiling that stands for "Ilimitados*" (decision 0050).
const CEILING = {maxProducts: 1000, maxCategories: 100, maxMonthlyOrders: 5000};
const COUNTS = ['maxProducts', 'maxProductPhotos'];
// Left empty, these do not restrict.
const OPTIONAL = ['maxMonthlyOrders', 'maxUsers', 'maxWhatsApp', 'maxReportDays'];
// Only what the program applies is chosen here (decision 0065); the rest of a version is kept as it was.
const FLAGS = ['costControl', 'sheets', 'supplies', 'simulation', 'integrations', 'growth'];
// A function the platform did not turn on is not offered, and a version is saved without naming it.
const offered = f => FLAGS.filter(k => !f.elements[k].closest('label').hidden);
let capabilities = [];
const amountOf = (limits, key) => limits[key] === undefined ? 'sem limite' : CEILING[key] && limits[key] >= CEILING[key] ? 'ilimitados*' : String(limits[key]);
const planWindow = v => v.endsOn ? `de ${dayOnly(v.startsOn)} até ${dayOnly(v.endsOn)}` : `desde ${dayOnly(v.startsOn)}, sem data de fim`;
async function plans() {
  ({plans: planList, default: defaultPlan, capabilities} = await api('GET', '/plans'));
  const cell = (...children) => el('div', {}, ...children);
  $('plans').replaceChildren(...planList.map(p => el('li', {className: 'shop' + (p.open ? '' : ' off')},
    el('div', {className: 'shop-main'}, el('strong', {textContent: p.latest.name}), el('small', {textContent: `${p.code} · versão ${p.latest.version}${p.code === defaultPlan ? ' · plano das lojas novas' : ''}${p.recommended ? ' · recomendado' : ''}`})),
    cell(p.latest.priceCents ? money(p.latest.priceCents) : 'Grátis'),
    cell(`Produtos: ${amountOf(p.latest.limits, 'maxProducts')}`, ...[['Com foto', 'maxProductPhotos'], ['Categorias', 'maxCategories'],
      ['Pedidos/mês', 'maxMonthlyOrders'], ['Usuários', 'maxUsers'], ['WhatsApp', 'maxWhatsApp'], ['Dias por relatório', 'maxReportDays']].map(([label, key]) => el('small', {textContent: `${label}: ${amountOf(p.latest.limits, key)}`}))),
    cell(planWindow(p.latest)),
    cell(...p.versions.map(v => el('small', {textContent: `v${v.version}: ${v.customers} ${v.customers === 1 ? 'cliente' : 'clientes'}`}))),
    cell(tag(PLAN_STATE[p.state], p.state === 'SELLING' ? '' : p.state === 'PREPARING' || p.state === 'SCHEDULED' ? 'warn' : 'off'),
      p.substitute ? el('small', {textContent: `substituto: ${p.substitute}`}) : null),
    el('div', {className: 'row-actions'}, el('button', {type: 'button', textContent: 'Editar', onclick: () => openPlan(p)}),
      p.open && !p.latest.endsOn && p.code !== defaultPlan ? el('button', {type: 'button', textContent: 'Usar nas lojas novas', onclick: guard(async () => {
        await api('POST', `/plans/${p.code}/default`);
        say(`Lojas novas passam a entrar no plano ${p.latest.name}.`);
        await plans();
      })}) : null,
      el('button', {type: 'button', textContent: 'Preços', ariaHasPopup: 'dialog', onclick: guard(() => prices(p))}),
      el('button', {type: 'button', textContent: 'Ordem e destaque', ariaHasPopup: 'dialog', onclick: () => showcase(p)}),
      p.draft || p.archived ? el('button', {type: 'button', textContent: p.draft ? 'Publicar' : 'Desarquivar', onclick: guard(async () => {
        await api('POST', `/plans/${p.code}/publish`);
        say(`${p.latest.name}: em comercialização.`);
        await plans();
      })}) : p.state === 'OFF_SALE' && p.code !== defaultPlan ? el('button', {type: 'button', textContent: 'Arquivar', onclick: guard(async () => {
        await api('POST', `/plans/${p.code}/archive`);
        say(`${p.latest.name}: arquivado.`);
        await plans();
      })}) : null,
      // Closing the plan of new shops would leave the signup with none.
      p.draft || p.archived || p.code === defaultPlan && p.active ? null : el('button', {type: 'button', textContent: p.active ? 'Fechar a novos' : 'Reabrir', onclick: guard(async () => {
        await api('POST', `/plans/${p.code}/active`, {active: !p.active});
        say(p.active ? `${p.latest.name}: fechado a novos clientes; quem já está nele continua.` : `${p.latest.name}: reaberto.`);
        await plans();
      })})))));
  await planConfiguration();
}
// The prices of a plan, by cycle: publishing one changes nobody who already contracted.
const priceBox = el('div', {className: 'shop-more'});
let priceWindow;
async function prices(p) {
  priceWindow ??= document.body.appendChild(AdminShell.frame(priceBox, 'Ofertas e preços'));
  const {offers} = await api('GET', `/plans/${p.code}/offers`), today = new Date().toLocaleDateString('en-CA', {timeZone: 'America/Sao_Paulo'});
  const form = el('form', {className: 'fields'});
  form.innerHTML = '<label>Periodicidade<select name="cycle"><option value="MONTHLY">Mensal</option><option value="ANNUAL">Anual, à vista</option></select></label>'
    + '<label>Valor (R$)<input name="price" inputmode="decimal" required></label><label>A partir de<input type="date" name="startsOn" required></label><button class="primary">Publicar preço</button>';
  form.elements.startsOn.value = form.elements.startsOn.min = today;
  // The annual price is only on when published; the suggestion is so many monthly fees, as configured.
  form.elements.cycle.onchange = () => {
    if (form.elements.cycle.value === 'ANNUAL' && !form.elements.price.value && annualMonths && p.latest.priceCents) {
      form.elements.price.value = (p.latest.priceCents * annualMonths / 100).toFixed(2).replace('.', ',');
    }
  };
  form.onsubmit = guard(async () => {
    const cents = Math.round(Number(form.elements.price.value.replace(/\./g, '').replace(',', '.')) * 100);
    await api('POST', `/plans/${p.code}/offers`, {cycle: form.elements.cycle.value, priceCents: cents, startsOn: form.elements.startsOn.value});
    say('Preço publicado. Quem já contratou mantém o que contratou.');
    await prices(p);
  });
  const substitute = el('form', {className: 'fields'}, el('label', {}, 'Plano substituto (não move ninguém)', el('select', {name: 'code'},
    el('option', {value: '', textContent: 'Nenhum'}), ...planList.filter(x => x.code !== p.code && x.open).map(x => el('option', {value: x.code, textContent: x.latest.name, selected: x.code === p.substitute})))),
    el('button', {textContent: 'Salvar substituto'}));
  substitute.onsubmit = guard(async () => {
    await api('PUT', `/plans/${p.code}/substitute`, {code: substitute.elements.code.value});
    say('Substituto salvo.');
    await plans();
  });
  priceBox.replaceChildren(el('p', {}, el('strong', {textContent: p.latest.name})),
    offers.length ? el('ul', {className: 'stat-list'}, ...offers.map(o => el('li', {},
      el('span', {textContent: `${o.cycle === 'ANNUAL' ? 'Anual' : 'Mensal'} · ${money(o.priceCents)} · desde ${dayOnly(o.startsOn)}${o.offSaleAt ? ' · fora de venda' : ''}`}),
      o.offSaleAt ? null : el('button', {type: 'button', textContent: 'Tirar de venda', onclick: guard(async () => { await api('POST', `/offers/${o.id}/off-sale`); await prices(p); })}))))
      : el('p', {className: 'hint', textContent: 'Sem preço publicado.'}),
    form, substitute);
  AdminShell.openDialog(priceWindow);
}
function openPlan(p) {
  const f = $('plan-form');
  editingPlan = p || null;
  f.hidden = false;
  $('plan-title').textContent = p ? `Editar ${p.latest.name}: salvar cria a versão ${p.latest.version + 1}` : 'Novo plano';
  const v = p?.latest;
  f.code.value = p ? p.code : ''; f.code.readOnly = !!p;
  $('plan-preset').replaceChildren(el('option', {value: '', textContent: 'Em branco'}), ...planList.map(x => el('option', {value: x.code, textContent: x.latest.name})));
  $('plan-preset-line').hidden = !!p;
  for (const key of ['integrations', 'growth']) f.elements[key].closest('label').hidden = !capabilities.some(c => c.key === key && c.state === 'VALIDATED');
  fillPlan(f, v || {limits: {maxProducts: 100, maxProductPhotos: 120}});
  kept = v?.limits || {};
  $('plan-planned').textContent = `Ainda não existem, por isso não entram na oferta: ${capabilities.filter(c => c.state === 'PLANNED').map(c => c.label).join('; ')}.`;
  // Vigência é uma data do calendário da plataforma (São Paulo), o mesmo que decide se o plano já abriu.
  f.startsOn.value = v?.startsOn || new Date().toLocaleDateString('en-CA', {timeZone: 'America/Sao_Paulo'}); f.endsOn.value = v?.endsOn || '';
}
// A version that does not say a limit or a feature does not restrict it: the form shows that as empty or ticked.
let kept = {}; // the limits of the version being copied or edited: what the form does not show stays
function fillPlan(f, v) {
  f.elements.name.value = v.name || ''; f.elements.description.value = v.description || '';
  f.price.value = ((v.priceCents || 0) / 100).toFixed(2).replace('.', ',');
  for (const k of [...COUNTS, ...OPTIONAL]) f.elements[k].value = v.limits[k] ?? '';
  for (const k of FLAGS) f.elements[k].checked = v.limits.features?.[k] !== false;
}
$('plan-preset').onchange = e => {
  const chosen = planList.find(x => x.code === e.target.value);
  if (!chosen) return;
  fillPlan($('plan-form'), chosen.latest);
  kept = chosen.latest.limits;
};
$('new-plan').onclick = () => openPlan(null);
$('plan-cancel').onclick = () => { $('plan-form').hidden = true; };
$('plan-form').onsubmit = guard(async e => {
  const f = e.target;
  const cents = Math.round(Number(f.price.value.replace(/\./g, '').replace(',', '.')) * 100);
  if (!Number.isFinite(cents) || cents < 0) throw new Error('Valor inválido.');
  const limits = {...kept, ...Object.fromEntries(COUNTS.map(k => [k, Number(f.elements[k].value)])),
    features: {...kept.features, ...Object.fromEntries(offered(f).map(k => [k, f.elements[k].checked]))}};
  for (const k of OPTIONAL) {
    if (f.elements[k].value === '') delete limits[k];
    else limits[k] = Number(f.elements[k].value);
  }
  const spec = {name: f.elements.name.value, description: f.elements.description.value, priceCents: cents, limits,
    startsOn: f.startsOn.value, endsOn: f.endsOn.value || null};
  const r = editingPlan ? await api('PUT', `/plans/${editingPlan.code}`, spec) : await api('POST', '/plans', {code: f.code.value, ...spec});
  say(`Plano salvo: versão ${r.version}. Quem já estava no plano continua na versão que tinha.`);
  f.hidden = true;
  await plans();
});

// Product model library.
let editing = null; // {key, version} of the model open in the form, null for a new one
async function templates() {
  const [data, {segments}] = await Promise.all([api('GET', '/templates'), api('GET', '/segments')]);
  vocab = data.vocab || {};
  const select = $('template-form').elements.segment, chosen = select.value;
  select.replaceChildren(...segments.map(g => el('option', {value: g.key, textContent: g.name})));
  if (chosen) select.value = chosen;
  const card = t => el('li', {className: 'shop' + (t.active ? '' : ' off')},
    el('div', {className: 'shop-main'}, el('strong', {textContent: t.name}),
      el('small', {textContent: t.key}), el('small', {textContent: t.summary})),
    el('div', {textContent: `versão ${t.version}`}),
    el('div', {textContent: `${t.attributes} ${t.attributes === 1 ? 'etapa' : 'etapas'}`}),
    el('div', {}, tag(t.active ? 'Ativo' : 'Desativado', t.active ? '' : 'off')),
    el('div', {className: 'row-actions'}, el('button', {type: 'button', textContent: 'Editar', ariaLabel: `Editar ${t.name}`, onclick: guard(() => openTemplate(t.key))})));
  $('templates').replaceChildren(...segments.map(g => {
    const models = data.templates.filter(t => t.segment === g.key);
    const node = el('section', {className: 'segment card', ariaLabel: g.name},
      el('div', {className: 'card-head'}, el('div', {}, el('h3', {textContent: g.name}),
        el('p', {className: 'hint', textContent: models.length === 1 ? '1 modelo' : `${models.length} modelos`})),
      el('button', {type: 'button', textContent: 'Renomear segmento', onclick: () => openSegment(g)})),
      el('div', {className: 'grid-table model-table'},
        el('div', {className: 'list-head', ariaHidden: 'true'}, ...['Modelo', 'Versão', 'Etapas', 'Situação', 'Ações'].map(textContent => el('span', {textContent}))),
        el('ul', {className: 'shops'}, ...models.map(card))));
    node.dataset.segment = g.key;
    return node;
  }));
  const filter = $('model-segment'), wanted = filter.value;
  filter.replaceChildren(el('option', {value: '', textContent: 'Todos'}), ...segments.map(g => el('option', {value: g.key, textContent: g.name})));
  filter.value = wanted;
  filterModels();
}
// Narrows the library on screen: nothing is asked of the server again.
const plain = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
function filterModels() {
  const q = plain($('model-q').value.trim()), segment = $('model-segment').value;
  for (const group of $('templates').children) {
    let shown = 0;
    for (const item of group.querySelectorAll('li.shop')) { item.hidden = !plain(item.querySelector('.shop-main').textContent).includes(q); shown += item.hidden ? 0 : 1; }
    group.hidden = (!!segment && group.dataset.segment !== segment) || (!!q && !shown);
  }
}
$('model-q').oninput = filterModels;
$('model-segment').onchange = filterModels;
// The segments that group the models. The code of a new one comes from its name.
let segmentKey = null; // of the one being renamed, null for a new one
function openSegment(g) {
  segmentKey = g?.key ?? null;
  const f = $('segment-form');
  f.hidden = false;
  $('segment-title').textContent = g ? `Segmento ${g.name}` : 'Novo segmento';
  f.elements.name.value = g?.name ?? ''; f.elements.position.value = g?.position ?? 0;
  f.elements.name.focus();
}
const slug = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40).replace(/^-+|-+$/g, '');
$('new-segment').onclick = () => openSegment(null);
$('segment-cancel').onclick = () => { $('segment-form').hidden = true; };
$('segment-form').onsubmit = guard(async e => {
  const f = e.target.elements, body = {key: segmentKey ?? slug(f.name.value), name: f.name.value, position: Number(f.position.value)};
  await (segmentKey ? api('PUT', `/segments/${segmentKey}`, body) : api('POST', '/segments', body));
  e.target.hidden = true;
  say('Segmento salvo.');
  await templates();
});
function fillTemplate(t, title) {
  const f = $('template-form');
  f.hidden = false;
  modelTab('identidade');
  $('template-title').textContent = title;
  f.key.value = t.key; f.key.readOnly = !!editing;
  f.name.value = t.name; f.summary.value = t.summary;
  if (t.segment) f.segment.value = t.segment; // an older version has none: the model stays where it is f.commercial.value = t.commercial;
  f.position.value = t.position; f.active.checked = t.active;
  f.definition.value = JSON.stringify(t.definition, null, 2);
  mountTemplateEditor(t.definition);
  modelSummary(t.definition);
  scrollTo(0, 0);
}
function modelSummary(def) {
  const f = $('template-form').elements;
  $('model-summary').replaceChildren(stat('Segmento', f.segment.selectedOptions[0]?.textContent || '—'), stat('Etapas', def.attributes?.length || 0),
    stat('Grupos', def.groups?.length || 0), stat('Disponibilidade', tag(f.active.checked ? 'Ativo' : 'Desativado', f.active.checked ? '' : 'off')));
}
let vocab = {};
// The editor in parts: everything stays in the form (and is saved together), one part shows at a time.
function modelTab(name) {
  $('template-form').dataset.tab = name;
  for (const b of document.querySelectorAll('.adm-tabs [data-tab]')) b.setAttribute('aria-selected', String(b.dataset.tab === name));
}
for (const b of document.querySelectorAll('.adm-tabs [data-tab]')) b.onclick = () => modelTab(b.dataset.tab);
// A field the browser refuses may be in another part: it is shown, so that the refusal is seen.
$('template-form').addEventListener('invalid', e => { const part = e.target.closest('[data-part]'); if (part) modelTab(part.dataset.part); }, true);
// The visual editor works on the definition; the JSON box follows it, and typing valid JSON there redraws the editor.
function mountTemplateEditor(def) {
  const f = $('template-form');
  ProductEditor.mount($('template-editor'), def, {vocab, notify: say,
    onChange: d => { f.definition.value = JSON.stringify(d, null, 2); modelSummary(d); }});
}
async function openTemplate(key) {
  const d = await api('GET', `/templates/${key}`);
  editing = {key, version: d.template.version};
  fillTemplate(d.template, `${d.template.name} · versão ${d.template.version}`);
  $('template-versions').replaceChildren(...d.versions.map(v => el('li', {},
    `Versão ${v.version} · ${day(v.createdAt)}${v.by ? ' · ' + v.by : ''} `,
    v.version === d.template.version ? el('em', {textContent: '(atual)'}) :
      el('button', {type: 'button', textContent: 'Carregar no formulário', onclick: guard(async () => {
        const old = await api('GET', `/templates/${key}/versions/${v.version}`);
        fillTemplate(old, `Versão ${v.version} carregada: salvar cria a versão ${d.template.version + 1}`);
      })}))));
}
$('new-template').onclick = () => {
  editing = null;
  fillTemplate({segment: $('template-form').elements.segment.options[0]?.value, key: '', name: '', summary: '', commercial: '', position: 0, active: true, definition: {
    id: '', name: '', summary: '', active: true, position: 0, baseCents: null, basePerKgCents: null,
    quantity: {min: 1, max: 20, step: 1}, groups: [], attributes: [], rules: []}}, 'Novo modelo');
  $('template-versions').replaceChildren();
};
$('template-form').definition.oninput = e => {
  try { mountTemplateEditor(JSON.parse(e.target.value)); } catch { /* still being typed */ }
};
$('template-cancel').onclick = () => { $('template-form').hidden = true; };
$('template-form').onsubmit = guard(async e => {
  const f = e.target;
  let definition;
  try { definition = JSON.parse(f.definition.value); } catch { throw new Error('A definição não é um JSON válido.'); }
  const body = {key: f.key.value, segment: f.segment.value, name: f.name.value, summary: f.summary.value, commercial: f.commercial.value,
    position: Number(f.position.value), active: f.active.checked, version: editing ? editing.version : 0, definition};
  const r = editing ? await api('PUT', `/templates/${editing.key}`, body) : await api('POST', '/templates', body);
  say(`Modelo salvo: versão ${r.version}. As empresas que já copiaram não mudam.`);
  await templates();
  await openTemplate(body.key);
});

// Enter presses the sign-in button itself, without counting on the browser to send the form.
// click() does nothing while the button is disabled, so one sending at a time still holds.
$('login-form').addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.isComposing || e.target.tagName !== 'INPUT') return;
  e.preventDefault();
  if (!e.repeat) e.currentTarget.querySelector('.enter').click();
});

$('login-form').onsubmit = guard(async e => {
  const f = e.target, button = f.querySelector('.enter');
  button.disabled = true;
  say('');
  try {
    await api('POST', '/auth/login', {email: f.email.value, password: f.password.value});
  } finally {
    button.disabled = false;
  }
  f.password.value = '';
  show(true);
  await Promise.all([load(true), summary(), plans(), templates(), deletionPolicy(), globalThis.loadThemes?.(), globalThis.loadContracts?.()]);
});
$('logout').onclick = guard(async () => { await api('POST', '/auth/logout'); show(false); });
$('more').onclick = guard(() => load(false));
$('filter').onsubmit = e => e.preventDefault();
const search = () => { clearTimeout(timer); timer = setTimeout(() => load(true).catch(e => say(e.message, true)), 250); };
$('q').oninput = search;
$('status').onchange = search;
$('billing').onchange = search;

// The windows of this page: the forms keep saying only "show" and "hide".
AdminShell.windowFor($('create-box'), 'Cadastrar uma empresa').addEventListener('close', () => {
  $('created').replaceChildren(); $('created').hidden = true; // the password is shown once
});
AdminShell.windowFor($('plan-form'), 'Plano');
AdminShell.windowFor($('theme-form'), 'Tema de identidade');
AdminShell.windowFor($('segment-form'), 'Segmento de modelos');
for (const b of document.querySelectorAll('[data-window=create]')) b.onclick = () => {
  if (AdminShell.current() !== 'empresas') AdminShell.show('empresas');
  $('create-box').hidden = false;
};

$('create-form').onsubmit = guard(async e => {
  const f = e.target;
  const made = await api('POST', '/shops', {shopName: f.shopName.value, ownerName: f.ownerName.value, email: f.email.value});
  f.reset();
  const box = $('created');
  box.hidden = false;
  box.replaceChildren(
    el('p', {}, el('strong', {textContent: 'Empresa cadastrada.'}), ' Guarde a senha agora: ela não será mostrada de novo.'),
    el('dl', {}, el('dt', {textContent: 'E-mail'}), el('dd', {textContent: made.email}),
      el('dt', {textContent: 'Senha provisória'}), el('dd', {className: 'secret', textContent: made.password}),
      el('dt', {textContent: 'Painel'}), el('dd', {textContent: location.origin + '/painel'})),
    el('button', {type: 'button', textContent: 'Copiar e-mail e senha', onclick: () =>
      navigator.clipboard?.writeText(`${made.email}\n${made.password}`).then(() => say('Copiado.'), () => say('Não foi possível copiar: selecione o texto.', true))}));
  say('');
  await load(true);
});

// The terms on which owners delete their shops (decision 0047).
function fillDeletion(p) {
  const f = $('deletion-form').elements;
  f.graceDays.value = p.graceDays; f.pendingDays.value = p.pendingDays; f.allowForce.checked = p.allowForce;
}
async function deletionPolicy() { fillDeletion(await api('GET', '/shop-deletion-policy')); }
$('deletion-form').onsubmit = async e => {
  e.preventDefault();
  const f = e.target.elements, note = $('deletion-note');
  note.classList.remove('error');
  try {
    fillDeletion(await api('PUT', '/shop-deletion-policy', {graceDays: Number(f.graceDays.value), pendingDays: Number(f.pendingDays.value), allowForce: f.allowForce.checked}));
    note.textContent = 'Prazos salvos.';
  } catch (error) {
    note.textContent = error.message;
    note.classList.add('error');
  }
};

(async () => {
  try {
    await api('GET', '/me');
    show(true);
    await Promise.all([load(true), summary(), plans(), templates(), deletionPolicy(), globalThis.loadThemes?.(), globalThis.loadContracts?.()]);
  } catch { show(false); }
})();
