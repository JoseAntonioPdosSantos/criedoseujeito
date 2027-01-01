'use strict';
// Visão geral: o resultado das vendas confirmadas, a partir do custo que cada pedido guardou ao ser confirmado.
// Toda conta vem do servidor; aqui só se escolhe o período e se mostra o que veio.
const V = {no: 0, loaded: false};
const vbrl = cents => `${cents < 0 ? '-' : ''}R$ ${Dinheiro.format(Math.abs(cents))}`;
const vpct = b => `${b < 0 ? '-' : ''}${Math.floor(Math.abs(b) / 100)},${String(Math.abs(b) % 100).padStart(2, '0')}%`;
const br = s => s.split('-').reverse().join('/');

// Os dias são os do calendário da loja.
async function range() {
  const v = $('ov-period').value, today = await Fuso.shopToday(), to = today;
  for (const n of document.querySelectorAll('.ov-custom')) n.hidden = v !== 'custom';
  if (v === 'month') { // o mês inteiro: o que já foi entregue e o que está confirmado para entregar
    const end = new Date(`${to.slice(0, 8)}01T12:00:00Z`);
    end.setUTCMonth(end.getUTCMonth() + 1, 0);
    return {from: `${to.slice(0, 8)}01`, to: end.toISOString().slice(0, 10)};
  }
  if (v === 'custom') {
    if (!$('ov-from').value) { $('ov-from').value = `${to.slice(0, 8)}01`; $('ov-to').value = to; }
    return {from: $('ov-from').value, to: $('ov-to').value || to};
  }
  const from = new Date(`${to}T12:00:00Z`);
  from.setUTCDate(from.getUTCDate() - (Number(v) - 1));
  return {from: from.toISOString().slice(0, 10), to};
}

async function loadGeral() {
  const no = ++V.no, area = $('ov-result'), r = await range();
  if (no !== V.no) return;
  if ($('ov-export')) $('ov-export').href = `/api/v1/shop/costs/export/overview?${new URLSearchParams(r)}`;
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
$('ov-period').onchange = $('ov-from').onchange = $('ov-to').onchange = loadGeral;

const kpi = (label, value, extra) => el('div', {className: 'sim-stat'}, el('dt', {textContent: label}), el('dd', {}, el('strong', {textContent: value}), extra ? el('small', {textContent: extra}) : null));

function coverage(o) {
  const n = o.orders, bits = [];
  if (n.partial + n.unavailable) bits.push(`${n.partial + n.unavailable} sem custo completo`);
  if (n.unreconciled) bits.push(`${n.unreconciled} com cálculo antigo não conciliado (fora da margem)`);
  if (n.toAgree) bits.push(`${n.toAgree} com valor a combinar`);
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

// Opens the simulator on the product: it only reads, nothing is saved.
function simulateButton(p) {
  const b = el('button', {type: 'button', textContent: 'Simular', onclick: () => { P.wanted = p.productId; $('tab-preco').click(); }});
  b.setAttribute('aria-label', `Simular preço de ${p.name || p.productId}`);
  return b;
}
// The way to a first margin: supplies, sheets and a look at the price. It disappears when done and blocks nothing.
async function onboarding() {
  try {
    const [ings, targets] = await Promise.all([api('GET', '/costs/ingredients?limit=1'), api('GET', '/costs/targets')]);
    const products = targets.products.filter(p => p.active);
    const steps = [
      ['Cadastre o que você compra', ings.total > 0, 'tab-insumos'],
      ['Monte a ficha de um produto', products.some(p => p.pendings.length === 0 && p.counts.total > 0), 'tab-fichas'],
      ['Simule o preço', false, 'tab-preco']];
    if (steps[0][1] && steps[1][1]) return null;
    return el('div', {className: 'sim-card wide'}, el('h3', {textContent: 'Comece a enxergar sua margem'}),
      el('p', {className: 'hint', textContent: 'Você pode vender sem ficha; ela serve para saber quanto sobra. Pare quando quiser: os passos continuam de onde estão.'}),
      el('ol', {className: 'uses'}, ...steps.map(([text, done, tab]) => el('li', {}, done ? `${text} (feito) ` : `${text} `,
        done ? null : el('button', {type: 'button', textContent: 'Ir', onclick: () => $(tab).click()})))));
  } catch { return null; } // o plano pode não incluir esses cadastros
}
function productTable(o) {
  if (!o.products.length) return null;
  const head = ['Produto', 'Unidades', 'Vendido*', 'Custo*', 'CMV', 'Margem de contribuição', 'Ações'];
  const floor = o.policy.targetContributionBps ?? null;
  const below = p => floor !== null && p.contributionBps !== null && p.contributionBps < floor;
  const shownRows = V.onlyBelow ? o.products.filter(below) : o.products;
  const rows = shownRows.map(p => el('tr', {},
    el('th', {scope: 'row', textContent: p.name || p.productId}),
    el('td', {textContent: String(p.units)}),
    ...(p.contributionCents !== null ? [el('td', {textContent: vbrl(p.priceCents)}), el('td', {textContent: vbrl(p.costCents)}), el('td', {textContent: p.cmvBps === null ? '—' : vpct(p.cmvBps)}),
      el('td', {textContent: p.contributionBps === null ? vbrl(p.contributionCents) : `${vbrl(p.contributionCents)} (${vpct(p.contributionBps)})`})]
      : [el('td', {colSpan: 4, className: 'muted', textContent: p.reason || 'Custo desconhecido em todas as vendas'})]),
    el('td', {}, simulateButton(p))));
  rows.forEach(tr => [...tr.children].forEach((c, j) => { if (!c.colSpan || c.colSpan === 1) c.dataset.label = head[j]; }));
  const filter = floor === null ? null : el('label', {className: 'f-only'}, el('input', {type: 'checkbox', checked: !!V.onlyBelow, onchange: e => { V.onlyBelow = e.target.checked; drawGeral(o); }}), ` Só abaixo da meta de contribuição (${vpct(floor)})`);
  return el('div', {className: 'sim-card wide'}, el('h3', {textContent: 'Rentabilidade por produto'}), filter,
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
    o.orders.confirmed ? el('p', {className: 'hint', textContent: `Vendas de produtos confirmadas no período: ${vbrl(o.revenueCents)} (inclui pedidos sem custo completo). Entregas, à parte: ${vbrl(o.deliveryRevenueCents)}.${o.upcomingRevenueCents ? ` Desse total, ${vbrl(o.upcomingRevenueCents)} ainda serão entregues.` : ''}`}) : null,
    el('p', {className: 'hint', textContent: 'A data que vale é a da entrega. O sistema não registra o dinheiro recebido: isto não é o caixa da loja.'})));
  if (o.alerts.length) parts.push(el('div', {role: 'status', className: 'sim-wide'}, el('ul', {className: 'sim-alerts'}, ...o.alerts.map(a => el('li', {textContent: a})))));
  const pol = o.policy;
  if (t && !pol.saved) parts.push(el('p', {className: 'hint sim-card wide', textContent: 'A política da loja (taxas, rateio e metas) ainda não foi salva: sem ela o resultado ignora taxas e custos fixos. Defina em Precificação.'}));
  if (t && (pol.targetCmvBps !== null || pol.targetMarginBps !== null)) parts.push(el('p', {className: 'hint sim-card wide',
    textContent: `Metas da loja: ${pol.targetCmvBps !== null ? 'CMV até ' + vpct(pol.targetCmvBps) : ''}${pol.targetCmvBps !== null && pol.targetMarginBps !== null ? ' · ' : ''}${pol.targetMarginBps !== null ? 'margem de ' + vpct(pol.targetMarginBps) + ' ou mais' : ''}.`}));
  parts.push(coverage(o));
  const table = productTable(o);
  if (table) parts.push(table);
  const cards = el('div', {className: 'sim-cards'}, ...parts.filter(Boolean));
  $('ov-result').replaceChildren(cards);
  onboarding().then(card => { if (card && cards.isConnected) cards.prepend(card); });
}
