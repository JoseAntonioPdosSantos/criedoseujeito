'use strict';
// Visão geral: o resultado das vendas confirmadas, a partir do custo que cada pedido guardou ao ser confirmado.
// Toda conta vem do servidor; aqui só se escolhe o período e se mostra o que veio.
const V = {no: 0, loaded: false};
const vbrl = cents => `${cents < 0 ? '-' : ''}R$ ${Dinheiro.format(Math.abs(cents))}`;
const vpct = b => `${b < 0 ? '-' : ''}${Math.floor(Math.abs(b) / 100)},${String(Math.abs(b) % 100).padStart(2, '0')}%`;
const br = s => s.split('-').reverse().join('/');

// Os dias são os do calendário da loja.
async function range() {
  const v = $('ov-period').value, to = await Fuso.shopToday();
  if (v === 'month') return {from: `${to.slice(0, 8)}01`, to};
  const from = new Date(`${to}T12:00:00Z`);
  from.setUTCDate(from.getUTCDate() - (Number(v) - 1));
  return {from: from.toISOString().slice(0, 10), to};
}

async function loadGeral() {
  const no = ++V.no, area = $('ov-result'), r = await range();
  if (no !== V.no) return;
  $('ov-range').textContent = `Pedidos confirmados com entrega de ${br(r.from)} a ${br(r.to)}.`;
  area.setAttribute('aria-busy', 'true');
  if (!V.loaded) area.replaceChildren(el('p', {className: 'hint', textContent: 'Carregando…'}));
  try {
    const ov = await api('GET', `/costs/overview?${new URLSearchParams(r)}`);
    if (no !== V.no) return;
    V.loaded = true;
    drawGeral(ov);
  } catch (e) {
    if (no !== V.no) return;
    if (e.code === 'PLAN_REPORT_WINDOW') return void area.replaceChildren(el('p', {className: 'message error', role: 'alert', textContent: e.message}));
    area.replaceChildren(el('p', {className: 'message error', role: 'alert', textContent: 'Não foi possível carregar a visão geral. '},
      el('button', {type: 'button', textContent: 'Tentar de novo', onclick: loadGeral})));
  } finally { if (no === V.no) area.removeAttribute('aria-busy'); }
}
new MutationObserver(() => { if (!$('panel-geral').hidden) loadGeral(); }).observe($('panel-geral'), {attributes: true, attributeFilter: ['hidden']});
if (!$('panel-geral').hidden) loadGeral();
$('ov-period').onchange = loadGeral;

const kpi = (label, value, extra) => el('div', {className: 'sim-stat'}, el('dt', {textContent: label}), el('dd', {}, el('strong', {textContent: value}), extra ? el('small', {textContent: extra}) : null));

function coverage(o) {
  const n = o.orders, bits = [];
  if (n.partial + n.unavailable) bits.push(`${n.partial + n.unavailable} sem custo completo`);
  if (n.withoutRecord) bits.push(`${n.withoutRecord} confirmado${n.withoutRecord > 1 ? 's' : ''} antes de o custo ser registrado`);
  const box = el('div', {className: 'sim-card wide'}, el('h3', {textContent: 'Pedidos do período'}),
    el('p', {}, el('strong', {textContent: `${n.complete} de ${n.confirmed}`}), ` com custo completo${bits.length ? ' · ' + bits.join(' · ') : ''}.`));
  if (n.partial + n.unavailable) {
    const go = el('button', {type: 'button', textContent: 'Ver pendências nas fichas técnicas'});
    go.onclick = () => $('tab-fichas').click();
    box.append(el('p', {className: 'hint', textContent: 'A margem é calculada só com os pedidos de custo completo: custo desconhecido nunca vira zero.'}), go);
  }
  if (o.truncated) box.append(el('p', {className: 'hint', textContent: 'O período tem pedidos demais: só os primeiros foram considerados. Escolha um período menor.'}));
  return box;
}

function productTable(o) {
  if (!o.products.length) return null;
  const head = ['Produto', 'Unidades', 'Vendido*', 'Custo*', 'CMV', 'Margem de contribuição'];
  const rows = o.products.map(p => el('tr', {},
    el('th', {scope: 'row', textContent: p.name || p.productId}),
    el('td', {textContent: String(p.units)}),
    ...(p.linesKnown ? [el('td', {textContent: vbrl(p.priceCents)}), el('td', {textContent: vbrl(p.costCents)}), el('td', {textContent: vpct(p.cmvBps)}),
      el('td', {textContent: `${vbrl(p.contributionCents)} (${vpct(p.contributionBps)})`})]
      : [el('td', {colSpan: 4, className: 'muted', textContent: 'Custo desconhecido em todas as vendas'})])));
  rows.forEach(tr => [...tr.children].forEach((c, j) => { if (!c.colSpan || c.colSpan === 1) c.dataset.label = head[j]; }));
  return el('div', {className: 'sim-card wide'}, el('h3', {textContent: 'Rentabilidade por produto'}),
    el('div', {className: 'ov-tablebox'}, el('table', {className: 'ov-table'},
      el('thead', {}, el('tr', {}, ...head.map(h => el('th', {scope: 'col', textContent: h})))), el('tbody', {}, ...rows))),
    el('p', {className: 'hint', textContent: '* Só as vendas em que o custo do produto é conhecido. A margem de contribuição já desconta as taxas e perdas da política da loja; o rateio de custos fixos é por venda, e não por produto.'}));
}

function drawGeral(o) {
  const parts = [], t = o.totals;
  parts.push(el('div', {className: 'sim-card wide'}, el('h3', {textContent: 'Resultado do período'}),
    t ? el('dl', {className: 'sim-stats'},
      kpi('Vendido (custo completo)', vbrl(t.priceCents), `${t.orders} pedido${t.orders > 1 ? 's' : ''}; sem a entrega`),
      kpi('Custo', vbrl(t.costCents)), kpi('CMV', vpct(t.cmvBps), 'custo ÷ vendido'),
      kpi('Taxas e perdas', vbrl(t.variableCents)),
      kpi('Margem de contribuição', vbrl(t.contributionCents), vpct(t.contributionBps)),
      kpi('Resultado', vbrl(t.resultCents), `${vpct(t.resultBps)} · após ${vbrl(t.fixedCents)} de rateio`))
    : el('p', {className: 'hint', textContent: o.orders.confirmed ? 'Nenhum pedido do período tem custo completo ainda, então não há margem para mostrar.' : 'Nenhum pedido confirmado neste período.'}),
    o.orders.confirmed ? el('p', {className: 'hint', textContent: `Total confirmado no período: ${vbrl(o.revenueCents)} (inclui entrega e pedidos sem custo completo).`}) : null));
  if (o.alerts.length) parts.push(el('div', {role: 'status', className: 'sim-wide'}, el('ul', {className: 'sim-alerts'}, ...o.alerts.map(a => el('li', {textContent: a})))));
  const pol = o.policy;
  if (t && !pol.saved) parts.push(el('p', {className: 'hint sim-card wide', textContent: 'A política da loja (taxas, rateio e metas) ainda não foi salva: sem ela o resultado ignora taxas e custos fixos. Defina em Precificação.'}));
  if (t && (pol.targetCmvBps !== null || pol.targetMarginBps !== null)) parts.push(el('p', {className: 'hint sim-card wide',
    textContent: `Metas da loja: ${pol.targetCmvBps !== null ? 'CMV até ' + vpct(pol.targetCmvBps) : ''}${pol.targetCmvBps !== null && pol.targetMarginBps !== null ? ' · ' : ''}${pol.targetMarginBps !== null ? 'margem de ' + vpct(pol.targetMarginBps) + ' ou mais' : ''}.`}));
  parts.push(coverage(o));
  const table = productTable(o);
  if (table) parts.push(table);
  $('ov-result').replaceChildren(el('div', {className: 'sim-cards'}, ...parts.filter(Boolean)));
}
