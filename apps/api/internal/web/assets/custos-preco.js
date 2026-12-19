'use strict';
// Precificação: o simulador. Toda conta vem do servidor (custo, preço do cardápio, margem, preços sugeridos);
// aqui só se escolhe o que simular e se mostra o resultado. Nada do que se faz aqui muda o cardápio.
const P = {products: [], policy: null, no: 0, timer: 0, loaded: false};
const brl = cents => `${cents < 0 ? '-' : ''}R$ ${Dinheiro.format(Math.abs(cents))}`;
const pctBps = b => `${b < 0 ? '-' : ''}${Math.floor(Math.abs(b) / 100)},${String(Math.abs(b) % 100).padStart(2, '0')}%`;
const bpsText = b => b === null || b === undefined ? '' : String(b / 100).replace('.', ',');

async function loadPreco() {
  const area = $('sim-result');
  if (!P.loaded) area.replaceChildren(el('p', {className: 'hint', textContent: 'Carregando…'}));
  try {
    const [targets, policy] = await Promise.all([api('GET', '/costs/targets'), api('GET', '/costs/policy')]);
    P.products = targets.products.filter(p => p.active); P.policy = policy;
    const keep = $('sim-product').value;
    $('sim-product').replaceChildren(...P.products.map(p => el('option', {value: p.id, textContent: p.name})));
    if (P.products.some(p => p.id === keep)) $('sim-product').value = keep;
    if (!P.loaded) fillPolicy(policy);
    P.loaded = true;
    fillPresets();
    simulate();
  } catch {
    area.replaceChildren(el('p', {className: 'message error', role: 'alert', textContent: 'Não foi possível carregar o simulador. '}, el('button', {type: 'button', textContent: 'Tentar de novo', onclick: loadPreco})));
  }
}
new MutationObserver(() => { if (!$('panel-preco').hidden) loadPreco(); }).observe($('panel-preco'), {attributes: true, attributeFilter: ['hidden']});
if (!$('panel-preco').hidden) loadPreco();

function fillPolicy(p) {
  $('pol-var').value = p.saved ? bpsText(p.variableBps) : '';
  $('pol-fixed').value = p.saved && p.fixedCents ? Dinheiro.format(p.fixedCents) : '';
  $('pol-cmv').value = bpsText(p.targetCmvBps);
  $('pol-margin').value = bpsText(p.targetMarginBps);
}
function fillPresets() {
  const prod = P.products.find(p => p.id === $('sim-product').value);
  const presets = (prod?.presets || []).filter(x => x.active);
  $('sim-preset').replaceChildren(...presets.map(x => el('option', {value: x.id, textContent: x.name})));
  if (prod?.reference && presets.some(x => x.id === prod.reference.presetId)) $('sim-preset').value = prod.reference.presetId;
  $('sim-preset').disabled = !presets.length;
}

function policyBody() {
  const fixed = Dinheiro.parse($('pol-fixed').value);
  return {variableRate: $('pol-var').value, fixedCents: fixed === null || Number.isNaN(fixed) ? 0 : fixed, targetCmv: $('pol-cmv').value, targetMargin: $('pol-margin').value};
}
function simulate() {
  clearTimeout(P.timer);
  P.timer = setTimeout(run, 250);
}
async function run() {
  const no = ++P.no, area = $('sim-result');
  if (!$('sim-product').value) { area.replaceChildren(el('p', {className: 'hint', textContent: 'Ligue um produto no cardápio para simular.'})); return; }
  if (!$('sim-preset').value) { area.replaceChildren(el('p', {className: 'hint', textContent: 'Este produto não tem modelos predefinidos. Crie um modelo para simular uma configuração típica.'})); return; }
  const price = Dinheiro.parse($('sim-price').value);
  area.setAttribute('aria-busy', 'true');
  try {
    const sim = await api('POST', '/costs/simulate', {productId: $('sim-product').value, presetId: $('sim-preset').value,
      priceCents: price && !Number.isNaN(price) ? price : null, policy: policyBody()});
    if (no !== P.no) return;
    drawSim(sim);
  } catch (e) {
    if (no !== P.no) return;
    area.replaceChildren(el('p', {className: 'message error', role: 'alert', textContent: e.message}));
  } finally { if (no === P.no) area.removeAttribute('aria-busy'); }
}

const stat = (label, value, extra) => el('div', {className: 'sim-stat'}, el('dt', {textContent: label}), el('dd', {}, el('strong', {textContent: value}), extra ? el('small', {textContent: extra}) : null));
function metricsList(m) {
  return el('dl', {className: 'sim-stats'},
    stat('Custo', brl(m.costCents)), stat('CMV', pctBps(m.cmvBps), 'custo ÷ preço'),
    stat('Taxas e perdas', brl(m.variableCents)),
    stat('Margem de contribuição', brl(m.contributionCents), pctBps(m.contributionBps)),
    stat('Rateio de custos fixos', brl(m.fixedCents)),
    stat('Resultado', brl(m.resultCents), pctBps(m.resultBps)));
}
function suggestion(title, s, target) {
  const box = el('div', {className: 'sim-sug'}, el('h4', {textContent: title}));
  if (!s || s.priceCents === null) { box.append(el('p', {className: 'hint', textContent: s?.unavailable || 'Indisponível.'})); return box; }
  const use = el('button', {type: 'button', textContent: 'Simular com este preço'});
  use.onclick = () => { $('sim-price').value = Dinheiro.format(s.priceCents); run(); };
  box.append(el('p', {className: 'sim-sug-price'}, el('strong', {textContent: brl(s.priceCents)})),
    el('p', {className: 'hint', textContent: `CMV ${pctBps(s.metrics.cmvBps)} · resultado ${brl(s.metrics.resultCents)} (${pctBps(s.metrics.resultBps)})`}), use);
  return box;
}
function drawSim(sim) {
  const c = sim.cost, parts = [];
  parts.push(el('div', {className: 'sim-card'}, el('h3', {textContent: 'Custo'}),
    el('p', {}, chip(c.state), ' ', c.totalCents === null ? 'Sem custo conhecido' : el('strong', {textContent: `${c.state === 'complete' ? '' : 'Conhecido até agora: '}${brl(c.totalCents)}`}),
      c.quantity > 1 ? ` para ${c.quantity} produtos` : ''),
    c.reasons.length ? el('ul', {className: 'f-reasons'}, ...c.reasons.map(t => el('li', {textContent: t}))) : null));
  parts.push(el('div', {className: 'sim-card'}, el('h3', {textContent: 'Preço'}),
    sim.price.usedCents === null ? el('p', {className: 'hint', textContent: 'Sem preço para simular.'})
      : el('p', {}, el('strong', {textContent: brl(sim.price.usedCents)}), sim.price.source === 'informed' ? ' (o que você digitou)' : ' (preço do cardápio)'),
    sim.price.source === 'informed' && sim.price.engineCents !== null ? el('p', {className: 'hint', textContent: `No cardápio, esta configuração custa ${brl(sim.price.engineCents)}.`}) : null));
  if (sim.metrics) parts.push(el('div', {className: 'sim-card wide'}, el('h3', {textContent: 'Resultado da venda'}), metricsList(sim.metrics)));
  if (sim.alerts.length) parts.push(el('div', {role: 'status', className: 'sim-wide'}, el('ul', {className: 'sim-alerts'}, ...sim.alerts.map(t => el('li', {textContent: t})))));
  if (sim.byCmv || sim.byMargin) parts.push(el('div', {className: 'sim-card wide'}, el('h3', {textContent: 'Preços sugeridos'}),
    el('div', {className: 'sim-sugs'}, suggestion(sim.policy.targetCmvBps ? `Para CMV de ${pctBps(sim.policy.targetCmvBps)}` : 'Para a meta de CMV', sim.byCmv),
      suggestion(sim.policy.targetMarginBps !== null ? `Para margem de ${pctBps(sim.policy.targetMarginBps)}` : 'Para a meta de margem', sim.byMargin)),
    el('p', {className: 'hint', textContent: 'O preço sugerido é arredondado para cima, até o centavo, para nunca ficar abaixo da meta.'})));
  if (sim.notes.length) parts.push(el('ul', {className: 'sim-notes'}, ...sim.notes.map(t => el('li', {textContent: t}))));
  $('sim-result').replaceChildren(el('div', {className: 'sim-cards'}, ...parts));
}

$('sim-product').onchange = () => { fillPresets(); run(); };
for (const id of ['sim-preset']) $(id).onchange = run;
for (const id of ['sim-price', 'pol-var', 'pol-cmv', 'pol-margin']) $(id).oninput = simulate;
Dinheiro.attach($('sim-price'), simulate);
Dinheiro.attach($('pol-fixed'), simulate);
$('sim-form').onsubmit = e => { e.preventDefault(); run(); };
$('pol-save').onclick = async () => {
  try {
    P.policy = await api('PUT', '/costs/policy', {...policyBody(), revision: P.policy?.revision || 0});
    say('Política da loja salva.');
    run();
  } catch (err) {
    say(err.message, true);
    if (err.status === 409) { P.loaded = false; await loadPreco(); }
  }
};
