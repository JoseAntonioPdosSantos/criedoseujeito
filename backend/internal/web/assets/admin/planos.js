'use strict';
// What surrounds the plans (decision 0065): how they are shown, the founder's price, the extras, the account per
// shop and the history of changes. Uses the helpers of admin.js. Every value comes from the server.
let annualMonths = 0;
const showBox = el('div', {className: 'shop-more'});
let showWindow;

function showcase(p) {
  showWindow ??= document.body.appendChild(AdminShell.frame(showBox, 'Ordem e destaque'));
  const form = el('form', {className: 'fields'});
  form.innerHTML = '<label>Ordem na comparação (menor primeiro)<input name="position" type="number" min="0" max="1000" required></label>'
    + '<label class="check"><input type="checkbox" name="recommended">Plano recomendado (só um)</label><button class="primary">Salvar</button>';
  form.elements.position.value = p.position;
  form.elements.recommended.checked = p.recommended;
  form.onsubmit = guard(async () => {
    await api('PUT', `/plans/${p.code}/presentation`, {position: Number(form.elements.position.value), recommended: form.elements.recommended.checked});
    say('Vitrine de planos atualizada. Nenhum contrato muda.');
    showWindow.close();
    await plans();
  });
  showBox.replaceChildren(el('p', {}, el('strong', {textContent: p.latest.name})), form);
  AdminShell.openDialog(showWindow);
}

const centsOf = text => {
  const n = Math.round(Number(String(text).replace(/\./g, '').replace(',', '.')) * 100);
  if (!Number.isFinite(n) || n < 0) throw new Error('Valor inválido.');
  return n;
};
const decimal = cents => (cents / 100).toFixed(2).replace('.', ',');
const optionalCents = text => text.trim() === '' ? null : centsOf(text);
const optionalBps = text => text.trim() === '' ? null : centsOf(text); // 6,5% is 650
const COSTS = [['infraCents', 'Infraestrutura (R$)'], ['aiCents', 'IA (R$)'], ['messageCents', 'Mensagens (R$)'], ['supportCents', 'Suporte (R$)']];
const MIX = [['conservativePct', 'Mistura conservadora (%)'], ['optimisticPct', 'Mistura otimista (%)']];
const HISTORY = {PLAN_CREATED: 'Plano criado', PLAN_VERSION: 'Nova versão', PLAN_ACTIVE: 'Aberto ou fechado a novos', PLAN_PUBLISHED: 'Publicado', PLAN_ARCHIVED: 'Arquivado',
  PLAN_SUBSTITUTE: 'Substituto', PLAN_PRESENTATION: 'Ordem e destaque', PLAN_EXTRAS: 'Fundadora, anual e extras', OFFER_PUBLISHED: 'Preço publicado', OFFER_OFF_SALE: 'Preço tirado de venda',
  DEFAULT_PLAN: 'Plano das lojas novas', COMMERCIAL_SETTINGS: 'Regras comerciais', UNIT_ECONOMICS: 'Premissas da conta por loja'};

// What is different between what was and what is, in the words of the fields.
function changed(before, after, path = '') {
  if (JSON.stringify(before) === JSON.stringify(after)) return [];
  const object = v => v && typeof v === 'object' && !Array.isArray(v);
  if (object(before) && object(after)) {
    return [...new Set([...Object.keys(before), ...Object.keys(after)])].flatMap(k => changed(before[k], after[k], path ? `${path}.${k}` : k));
  }
  const show = v => v === undefined || v === null ? '—' : typeof v === 'object' ? JSON.stringify(v) : String(v);
  return [`${path || 'registro'}: ${show(before)} → ${show(after)}`];
}

async function planConfiguration() {
  const [extras, history] = await Promise.all([api('GET', '/plan-extras'), api('GET', '/plans/history')]);
  fillExtras(extras);
  $('history-empty').hidden = history.changes.length > 0;
  $('plan-history').replaceChildren(...history.changes.map(c => {
    const d = c.detail, lines = changed(d.before, d.after);
    const on = d.contractsOnPlan === undefined ? '' : ` · ${d.contractsOnPlan} loja(s) no plano`;
    return el('li', {}, el('details', {},
      el('summary', {textContent: `${Fuso.dateTime(c.at)} · ${HISTORY[c.action] || c.action} · ${c.subject} · ${c.who}`}),
      el('p', {className: 'hint', textContent: `Contratos em vigor alterados: ${d.contractsChanged ?? 0}${on}.`}),
      ...lines.slice(0, 20).map(textContent => el('p', {textContent}))));
  }));
  await economics().catch(() => { $('economics-form').hidden = true; }); // only the ADMIN profile reads it
}

function fillExtras({extras, founderSeatsTaken}) {
  const f = $('extras-form').elements, founder = extras.founder;
  annualMonths = extras.annualMonths;
  f.annualMonths.value = extras.annualMonths;
  f.enabled.checked = founder.enabled;
  f.seats.value = founder.seats; f.months.value = founder.months; f.until.value = founder.until;
  f.extraUser.value = decimal(extras.addons.extraUserCents);
  f.extraWhatsApp.value = decimal(extras.addons.extraWhatsAppCents);
  f.provider.value = decimal(extras.addons.whatsAppProviderCents);
  $('founder-prices').replaceChildren(...planList.filter(p => !p.archived && p.latest.priceCents).map(p => el('label', {}, `Preço de fundadora: ${p.latest.name} (R$)`,
    el('input', {name: `founder-${p.code}`, inputMode: 'decimal', value: founder.prices?.[p.code] ? decimal(founder.prices[p.code]) : ''}))));
  $('founder-taken').textContent = `Vagas já ocupadas: ${founderSeatsTaken}.`;
}
$('extras-form').onsubmit = guard(async e => {
  const f = e.target.elements;
  const prices = {};
  for (const input of $('founder-prices').querySelectorAll('input')) {
    if (input.value.trim()) prices[input.name.slice('founder-'.length)] = centsOf(input.value);
  }
  await api('PUT', '/plan-extras', {annualMonths: Number(f.annualMonths.value),
    founder: {enabled: f.enabled.checked, seats: Number(f.seats.value), months: Number(f.months.value), until: f.until.value, prices},
    addons: {extraUserCents: centsOf(f.extraUser.value), extraWhatsAppCents: centsOf(f.extraWhatsApp.value), whatsAppProviderCents: centsOf(f.provider.value)}});
  say('Salvo. Quem já contratou não muda.');
  await plans();
});

async function economics() {
  const data = await api('GET', '/unit-economics'), premises = data.premises, f = $('economics-form').elements;
  $('economics-form').hidden = false;
  const percent = v => v === null || v === undefined ? '' : decimal(v);
  f.tax.value = percent(premises.taxBps); f.loss.value = percent(premises.defaultBps); f.churn.value = percent(premises.churnBps);
  $('economics-plans').replaceChildren(...data.plans.map(u => {
    const own = premises.plans?.[u.code] || {};
    const box = el('details', {className: 'group-box plan-cost'}, el('summary', {textContent: `Custos de ${u.name} (${u.code})`}),
      el('div', {className: 'limit-grid'},
        ...COSTS.map(([key, label]) => el('label', {}, label, el('input', {name: key, inputMode: 'decimal', value: own[key] === null || own[key] === undefined ? '' : decimal(own[key])}))),
        ...MIX.map(([key, label]) => el('label', {}, label, el('input', {name: key, type: 'number', min: 0, max: 100, value: own[key] || ''})))));
    box.dataset.code = u.code;
    return box;
  }));
  const amount = v => v === null || v === undefined ? '—' : money(v);
  $('economics-result').replaceChildren(el('ul', {className: 'stat-list'}, ...data.plans.map(u => el('li', {},
    el('span', {textContent: `${u.name}: ${amount(u.priceCents)} por mês, ${u.paying} pagando de ${u.shops} loja(s)`}),
    el('strong', {textContent: u.netCents === null ? `falta: ${u.missing.join(', ')}`
      : `sobra ${amount(u.netCents)} (imposto ${amount(u.taxCents)}, inadimplência ${amount(u.defaultCents)}, atendimento ${amount(u.serveCents)}${u.lifetimeCents === null ? '' : `; no tempo de permanência ${amount(u.lifetimeCents)}`})`})))),
    ...[['Conservadora', data.conservative], ['Otimista', data.optimistic]].map(([label, m]) => el('p', {},
      el('strong', {textContent: `${label}: `}), m.netCents === null ? m.reason : `receita média ${amount(m.priceCents)}, sobra média ${amount(m.netCents)} por loja ao mês.`)));
}
$('economics-form').onsubmit = guard(async e => {
  const f = e.target.elements, plans_ = {};
  for (const box of $('economics-plans').querySelectorAll('.plan-cost')) {
    const own = {};
    for (const [key] of COSTS) own[key] = optionalCents(box.querySelector(`[name=${key}]`).value);
    for (const [key] of MIX) own[key] = Number(box.querySelector(`[name=${key}]`).value || 0);
    plans_[box.dataset.code] = own;
  }
  await api('PUT', '/unit-economics', {taxBps: optionalBps(f.tax.value), defaultBps: optionalBps(f.loss.value), churnBps: optionalBps(f.churn.value), plans: plans_});
  say('Premissas salvas.');
  await economics();
});
