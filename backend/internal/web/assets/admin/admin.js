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

function countsOf(data) {
  const c = data.counts;
  const total = Object.values(c).reduce((a, b) => a + b, 0);
  const cell = (label, value) => el('li', {}, el('small', {textContent: label}), el('strong', {textContent: String(value)}));
  $('counts').replaceChildren(cell('Empresas', total), cell('Ativas', c.ATIVA || 0), cell('Suspensas', c.SUSPENSA || 0),
    cell('Novas em 7 dias', data.createdSince['7d']), cell('Novas em 30 dias', data.createdSince['30d']));
  $('hero-title').textContent = `${c.ATIVA || 0} ${c.ATIVA === 1 ? 'empresa ativa' : 'empresas ativas'} na plataforma`;
}

async function summary() {
  const s = await api('GET', '/summary');
  const b = s.billing;
  const cell = (label, value) => el('li', {}, el('small', {textContent: label}), el('strong', {textContent: String(value)}));
  $('money').replaceChildren(cell('Em dia', b.EM_DIA || 0), cell('Em teste', b.TESTE || 0),
    cell('Em débito', (b.EM_ATRASO || 0) + (b.INADIMPLENTE || 0)), cell('Receita mensal prevista', money(s.monthlyCents)),
    cell('Pedidos em 30 dias', s.orders30), cell('Vendas confirmadas em 30 dias', money(s.soldCents30)));
  bars($('chart'), s.days);
  const late = (b.EM_ATRASO || 0) + (b.INADIMPLENTE || 0), top = Math.max(0, ...s.days.map(d => d.orders));
  $('hero-text').textContent = `${late} em débito · ${b.TESTE || 0} em período de teste.`;
  $('chart-axis').replaceChildren(...(s.days.length ? [dayOnly(s.days[0].day), `maior dia: ${top} ${top === 1 ? 'pedido' : 'pedidos'}`, dayOnly(s.days.at(-1).day)] : []).map(text => el('span', {textContent: text})));
  $('chart-note').textContent = `${s.orders30} pedidos enviados, ${s.confirmed30} confirmados nos últimos 30 dias.`;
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

// Plans (decision 0027).
let planList = [], editingPlan = null;
const planWindow = v => v.endsOn ? `de ${dayOnly(v.startsOn)} até ${dayOnly(v.endsOn)}` : `desde ${dayOnly(v.startsOn)}, sem data de fim`;
async function plans() {
  planList = (await api('GET', '/plans')).plans;
  $('plans').replaceChildren(...planList.map(p => el('li', {className: 'shop' + (p.open ? '' : ' off')},
    el('div', {className: 'shop-main'}, el('strong', {textContent: `${p.latest.name} (${p.code})`}),
      el('small', {textContent: `versão ${p.latest.version} · ${money(p.latest.priceCents)}/mês · ${p.latest.limits.maxProducts} produtos, ${p.latest.limits.maxProductPhotos} com foto · ${planWindow(p.latest)}`}),
      el('small', {textContent: p.versions.map(v => `v${v.version}: ${v.customers} ${v.customers === 1 ? 'cliente' : 'clientes'}`).join(' · ')})),
    el('span', {className: 'badge' + (p.open ? '' : ' off'), textContent: p.open ? 'Aberto a novos' : p.active ? 'Fora da vigência' : 'Fechado'}),
    el('button', {type: 'button', textContent: 'Editar', onclick: () => openPlan(p)}),
    el('button', {type: 'button', textContent: p.active ? 'Fechar a novos' : 'Reabrir', onclick: guard(async () => {
      await api('POST', `/plans/${p.code}/active`, {active: !p.active});
      say(p.active ? `${p.latest.name}: fechado a novos clientes; quem já está nele continua.` : `${p.latest.name}: reaberto.`);
      await plans();
    })}))));
}
function openPlan(p) {
  const f = $('plan-form');
  editingPlan = p || null;
  f.hidden = false;
  $('plan-title').textContent = p ? `Editar ${p.latest.name}: salvar cria a versão ${p.latest.version + 1}` : 'Novo plano';
  const v = p?.latest;
  f.code.value = p ? p.code : ''; f.code.readOnly = !!p;
  f.name.value = v?.name || ''; f.description.value = v?.description || '';
  f.price.value = v ? (v.priceCents / 100).toFixed(2).replace('.', ',') : '0,00';
  f.maxProducts.value = v ? v.limits.maxProducts : 100; f.maxProductPhotos.value = v ? v.limits.maxProductPhotos : 120;
  // Vigência é uma data do calendário da plataforma (São Paulo), o mesmo que decide se o plano já abriu.
  f.startsOn.value = v?.startsOn || new Date().toLocaleDateString('en-CA', {timeZone: 'America/Sao_Paulo'}); f.endsOn.value = v?.endsOn || '';
  f.scrollIntoView({behavior: 'smooth'});
}
$('new-plan').onclick = () => openPlan(null);
$('plan-cancel').onclick = () => { $('plan-form').hidden = true; };
$('plan-form').onsubmit = guard(async e => {
  const f = e.target;
  const cents = Math.round(Number(f.price.value.replace(/\./g, '').replace(',', '.')) * 100);
  if (!Number.isFinite(cents) || cents < 0) throw new Error('Valor inválido.');
  const spec = {name: f.name.value, description: f.description.value, priceCents: cents,
    limits: {maxProducts: Number(f.maxProducts.value), maxProductPhotos: Number(f.maxProductPhotos.value)},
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
      el('small', {textContent: `${t.key} · versão ${t.version} · ${t.attributes} atributos · ${t.summary}`})),
    el('span', {className: 'badge' + (t.active ? '' : ' off'), textContent: t.active ? 'Ativo' : 'Desativado'}),
    el('button', {type: 'button', textContent: 'Editar', onclick: guard(() => openTemplate(t.key))}));
  $('templates').replaceChildren(...segments.map(g => {
    const models = data.templates.filter(t => t.segment === g.key);
    return el('section', {className: 'segment', ariaLabel: g.name},
      el('h3', {textContent: g.name}),
      el('p', {className: 'hint', textContent: models.length === 1 ? '1 modelo' : `${models.length} modelos`}),
      el('button', {type: 'button', textContent: 'Renomear segmento', onclick: () => openSegment(g)}),
      el('ul', {className: 'shops'}, ...models.map(card)));
  }));
}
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
  await Promise.all([load(true), summary(), plans(), templates(), deletionPolicy(), globalThis.loadThemes?.()]);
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
    await Promise.all([load(true), summary(), plans(), templates(), deletionPolicy(), globalThis.loadThemes?.()]);
  } catch { show(false); }
})();
