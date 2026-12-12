'use strict';
const $ = id => document.getElementById(id);
const SOURCES = {SELF: 'Cadastro pelo link', ADMIN: 'Cadastrada por você', CLI: 'Linha de comando'};
const STATUSES = {ATIVA: 'Ativa', SUSPENSA: 'Suspensa', PENDENTE: 'Pendente', REJEITADA: 'Rejeitada', ENCERRADA: 'Encerrada'};
const BILLING = {TESTE: 'Em teste', EM_DIA: 'Em dia', EM_ATRASO: 'Em atraso', INADIMPLENTE: 'Inadimplente', CANCELADA: 'Cancelada'};
const money = cents => (cents / 100).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});
const dayOnly = iso => iso.split('-').reverse().join('/');
let offset = 0, timer;
const opened = new Set(); // shops whose billing details stay open when the list reloads

function say(text, error) {
  $('message').textContent = text;
  $('message').classList.toggle('error', !!error);
}
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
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
  $('home').hidden = !logged;
}
const day = iso => new Date(iso).toLocaleDateString('pt-BR');

function countsOf(data) {
  const c = data.counts;
  const total = Object.values(c).reduce((a, b) => a + b, 0);
  const cell = (label, value) => el('li', {}, el('small', {textContent: label}), el('strong', {textContent: String(value)}));
  $('counts').replaceChildren(cell('Empresas', total), cell('Ativas', c.ATIVA || 0), cell('Suspensas', c.SUSPENSA || 0),
    cell('Novas em 7 dias', data.createdSince['7d']), cell('Novas em 30 dias', data.createdSince['30d']));
}

async function summary() {
  const s = await api('GET', '/summary');
  const b = s.billing;
  const cell = (label, value) => el('li', {}, el('small', {textContent: label}), el('strong', {textContent: String(value)}));
  $('money').replaceChildren(cell('Em dia', b.EM_DIA || 0), cell('Em teste', b.TESTE || 0),
    cell('Em débito', (b.EM_ATRASO || 0) + (b.INADIMPLENTE || 0)), cell('Receita mensal prevista', money(s.monthlyCents)),
    cell('Pedidos em 30 dias', s.orders30), cell('Vendas confirmadas em 30 dias', money(s.soldCents30)));
  bars($('chart'), s.days);
  $('chart-note').textContent = `${s.orders30} pedidos enviados, ${s.confirmed30} confirmados nos últimos 30 dias.`;
}

// Bars of orders per day; the day's numbers are in each bar's title and the totals above.
function bars(box, days) {
  const top = Math.max(1, ...days.map(d => d.orders));
  box.replaceChildren(...days.map(d => el('span', {
    title: `${dayOnly(d.day)}: ${d.orders} pedidos, ${d.confirmed} confirmados, ${money(d.soldCents)}`,
    style: `height:${Math.max(3, Math.round(d.orders / top * 100))}%`, className: d.orders ? '' : 'zero'})));
}

function field(label, input) { return el('label', {}, label, input); }
function select(name, options, value) {
  const s = el('select', {name}, ...options.map(([v, t]) => el('option', {value: v, textContent: t})));
  s.value = value;
  return s;
}

async function details(shop, box) {
  const d = await api('GET', `/shops/${shop.id}`);
  const plan = el('input', {name: 'plan', value: d.plan, maxLength: 40, required: true});
  const price = el('input', {name: 'price', type: 'number', min: '0', step: '0.01', value: (d.priceCents / 100).toFixed(2)});
  const state = select('state', [['TESTE', 'Em teste'], ['PAGA', 'Paga'], ['CANCELADA', 'Cancelada']], d.state);
  const end = el('input', {name: 'periodEnd', type: 'date', value: d.periodEnd, required: true});
  const grace = el('input', {name: 'grace', type: 'number', min: '0', max: '90', value: String(d.graceDays)});
  const sub = el('form', {className: 'sub-form', onsubmit: guard(async () => {
    await api('PUT', `/shops/${shop.id}/subscription`, {plan: plan.value, priceCents: Math.round(price.value * 100),
      state: state.value, periodEnd: end.value, graceDays: Number(grace.value)});
    say(`Assinatura de ${shop.name} salva.`);
    await Promise.all([load(true), summary()]);
  })}, field('Plano', plan), field('Valor mensal (R$)', price), field('Situação combinada', state),
    field('Vence em', end), field('Dias de carência', grace), el('button', {textContent: 'Salvar assinatura'}));

  const months = el('input', {name: 'months', type: 'number', min: '1', max: '24', value: '1', required: true});
  const amount = el('input', {name: 'amount', type: 'number', min: '0', step: '0.01', value: (d.priceCents / 100).toFixed(2), required: true});
  const note = el('input', {name: 'note', maxLength: 200, placeholder: 'Ex.: Pix de 12/12'});
  const pay = el('form', {className: 'sub-form', onsubmit: guard(async () => {
    const r = await api('POST', `/shops/${shop.id}/payments`, {amountCents: Math.round(amount.value * 100), months: Number(months.value), note: note.value});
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
  box.replaceChildren(el('h3', {textContent: 'Assinatura'}), sub, el('h3', {textContent: 'Lançar pagamento'}), pay,
    el('h3', {textContent: 'Pagamentos'}), history,
    el('h3', {textContent: 'Vendas em 30 dias'}), chart,
    el('p', {className: 'hint', textContent: `${total.o} pedidos, ${total.c} confirmados, ${money(total.v)}.`}));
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
  const box = el('div', {className: 'shop-more', hidden: true});
  const more = el('button', {type: 'button', textContent: 'Cobrança e vendas', ariaExpanded: 'false', onclick: guard(async () => {
    const open = box.hidden;
    if (open) await details(shop, box);
    box.hidden = !open;
    more.ariaExpanded = String(open);
    if (open) opened.add(shop.id); else opened.delete(shop.id);
  })});
  if (opened.has(shop.id)) {
    more.ariaExpanded = 'true';
    details(shop, box).then(() => { box.hidden = false; }, () => opened.delete(shop.id));
  }
  const late = shop.billing === 'EM_ATRASO' || shop.billing === 'INADIMPLENTE';
  return el('li', {className: 'shop' + (suspended ? ' off' : '')},
    el('div', {className: 'shop-main'},
      el('strong', {textContent: shop.name}),
      el('small', {textContent: `/${shop.slug} · ${shop.ownerEmail}${shop.ownerName ? ' · ' + shop.ownerName : ''}`}),
      el('small', {textContent: `${SOURCES[shop.source] || shop.source} em ${day(shop.createdAt)}`}),
      el('small', {textContent: shop.plan ? `${shop.plan}${shop.priceCents ? ' · ' + money(shop.priceCents) + '/mês' : ''} · vence em ${dayOnly(shop.periodEnd)} · 30 dias: ${shop.orders30} pedidos, ${money(shop.soldCents30)} confirmados` : ''})),
    el('span', {className: 'badge' + (shop.status === 'ATIVA' ? '' : ' off'), textContent: STATUSES[shop.status] || shop.status}),
    el('span', {className: 'badge' + (late || shop.billing === 'CANCELADA' ? ' off' : ''), textContent: BILLING[shop.billing] || '—'}),
    more, ...(canToggle ? [button] : []), box);
}

async function load(reset) {
  if (reset) offset = 0;
  const params = new URLSearchParams({q: $('q').value, status: $('status').value, billing: $('billing').value, offset: String(offset)});
  const data = await api('GET', '/shops?' + params);
  countsOf(data);
  const rows = data.shops.map(row);
  if (reset) $('shops').replaceChildren(...rows); else $('shops').append(...rows);
  offset += data.shops.length;
  $('more').hidden = !data.more;
  $('empty').hidden = $('shops').children.length > 0;
}

// Product model library.
let editing = null; // {key, version} of the model open in the form, null for a new one
async function templates() {
  const data = await api('GET', '/templates');
  vocab = data.vocab || {};
  $('templates').replaceChildren(...data.templates.map(t => el('li', {className: 'shop' + (t.active ? '' : ' off')},
    el('div', {className: 'shop-main'}, el('strong', {textContent: t.name}),
      el('small', {textContent: `${t.key} · versão ${t.version} · ${t.attributes} atributos · ${t.summary}`})),
    el('span', {className: 'badge' + (t.active ? '' : ' off'), textContent: t.active ? 'Ativo' : 'Desativado'}),
    el('button', {type: 'button', textContent: 'Editar', onclick: guard(() => openTemplate(t.key))}))));
}
function fillTemplate(t, title) {
  const f = $('template-form');
  f.hidden = false;
  $('template-title').textContent = title;
  f.key.value = t.key; f.key.readOnly = !!editing;
  f.name.value = t.name; f.summary.value = t.summary; f.commercial.value = t.commercial;
  f.position.value = t.position; f.active.checked = t.active;
  f.definition.value = JSON.stringify(t.definition, null, 2);
  mountTemplateEditor(t.definition);
}
let vocab = {};
// The visual editor works on the definition; the JSON box follows it, and typing valid JSON there redraws the editor.
function mountTemplateEditor(def) {
  const f = $('template-form');
  ProductEditor.mount($('template-editor'), def, {vocab, notify: say,
    onChange: d => { f.definition.value = JSON.stringify(d, null, 2); }});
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
  $('template-form').scrollIntoView({behavior: 'smooth'});
}
$('new-template').onclick = () => {
  editing = null;
  fillTemplate({key: '', name: '', summary: '', commercial: '', position: 0, active: true, definition: {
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
  const body = {key: f.key.value, name: f.name.value, summary: f.summary.value, commercial: f.commercial.value,
    position: Number(f.position.value), active: f.active.checked, version: editing ? editing.version : 0, definition};
  const r = editing ? await api('PUT', `/templates/${editing.key}`, body) : await api('POST', '/templates', body);
  say(`Modelo salvo: versão ${r.version}. As empresas que já copiaram não mudam.`);
  await templates();
  await openTemplate(body.key);
});

$('login-form').onsubmit = guard(async e => {
  const f = e.target;
  await api('POST', '/auth/login', {email: f.email.value, password: f.password.value});
  f.password.value = '';
  say('');
  show(true);
  await Promise.all([load(true), summary(), templates()]);
});
$('logout').onclick = guard(async () => { await api('POST', '/auth/logout'); show(false); });
$('more').onclick = guard(() => load(false));
$('filter').onsubmit = e => e.preventDefault();
const search = () => { clearTimeout(timer); timer = setTimeout(() => load(true).catch(e => say(e.message, true)), 250); };
$('q').oninput = search;
$('status').onchange = search;
$('billing').onchange = search;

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

(async () => {
  try {
    await api('GET', '/me');
    show(true);
    await Promise.all([load(true), summary(), templates()]);
  } catch { show(false); }
})();
