'use strict';
(() => {
// CMV real: fechamento manual por período. Toda conta vem do servidor; aqui se digita o que o sistema não sabe
// (estoque e compras) e se mostra o resultado ao lado do custo teórico dos pedidos.
const C = {list: [], editing: null, no: 0, timer: 0, loaded: false};
const cbrl = cents => `${cents < 0 ? '-' : ''}R$ ${Dinheiro.format(Math.abs(cents))}`;
const cpct = b => `${b < 0 ? '-' : ''}${Math.floor(Math.abs(b) / 100)},${String(Math.abs(b) % 100).padStart(2, '0')}%`;
const cpp = b => `${b > 0 ? '+' : b < 0 ? '-' : ''}${Math.floor(Math.abs(b) / 100)},${String(Math.abs(b) % 100).padStart(2, '0')} p.p.`;
const cbr = s => s.split('-').reverse().join('/');
const money = id => { const v = Dinheiro.parse($(id).value); return v === null ? 0 : v; };

async function loadCmv() {
  try {
    C.list = (await api('GET', '/costs/closings')).closings;
    if (!C.loaded) { C.loaded = true; startNew(); }
    drawList();
  } catch {
    $('cl-list').replaceChildren(el('p', {className: 'message error', role: 'alert', textContent: 'Não foi possível carregar os fechamentos. '},
      el('button', {type: 'button', textContent: 'Tentar de novo', onclick: loadCmv})));
  }
}
new MutationObserver(() => { if (!$('panel-cmv').hidden) loadCmv(); }).observe($('panel-cmv'), {attributes: true, attributeFilter: ['hidden']});
if (!$('panel-cmv').hidden) loadCmv();

// A new closing starts the day after the last one, with its closing stock as the opening stock.
async function startNew() {
  C.editing = null;
  const today = await Fuso.shopToday();
  if (C.editing) return; // alguém abriu um fechamento para editar enquanto isso
  const last = C.list.reduce((a, c) => !a || c.to > a.to ? c : a, null);
  let from = `${today.slice(0, 8)}01`;
  if (last) { const d = new Date(`${last.to}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 1); from = d.toISOString().slice(0, 10); }
  $('cl-from').value = from; $('cl-to').value = today;
  $('cl-open').value = ''; $('cl-reason').value = ''; $('cl-reason-box').hidden = true;
  carry(from);
  $('cl-buy').value = ''; $('cl-end').value = ''; $('cl-note').value = '';
  $('cl-title').textContent = 'Novo fechamento'; $('cl-save').textContent = 'Salvar fechamento'; $('cl-cancel').hidden = true;
  $('cl-result').replaceChildren();
  preview();
}
// The stock counted at the end of the period before is offered as the opening of the next: confirm or change it.
async function carry(from) {
  $('cl-carry').textContent = '';
  try {
    const s = await api('GET', `/costs/closings/carry?from=${from}`);
    if (C.editing || $('cl-from').value !== from || s.openingCents === null || $('cl-open').value) return;
    $('cl-open').value = Dinheiro.format(s.openingCents);
    $('cl-carry').textContent = `Estoque inicial trazido do fechamento de ${s.fromPeriod}. Confirme ou corrija: é o que você contou, não um estoque calculado.`;
    preview();
  } catch { /* sem sugestão: digita-se o valor */ }
}
function edit(c) {
  C.editing = c;
  $('cl-reason').value = ''; $('cl-reason-box').hidden = false; $('cl-carry').textContent = '';
  $('cl-from').value = c.from; $('cl-to').value = c.to;
  $('cl-open').value = Dinheiro.format(c.openingCents); $('cl-buy').value = Dinheiro.format(c.purchasesCents); $('cl-end').value = Dinheiro.format(c.closingCents);
  $('cl-note').value = c.note;
  $('cl-title').textContent = `Editar fechamento de ${cbr(c.from)} a ${cbr(c.to)}`; $('cl-save').textContent = 'Salvar alterações'; $('cl-cancel').hidden = false;
  preview();
  $('cl-form').scrollIntoView?.({block: 'start'});
  $('cl-from').focus();
}
const body = () => ({from: $('cl-from').value, to: $('cl-to').value, openingCents: money('cl-open'), purchasesCents: money('cl-buy'),
  closingCents: money('cl-end'), note: $('cl-note').value, reason: $('cl-reason').value, revision: C.editing ? C.editing.revision : 0});

function schedule() { clearTimeout(C.timer); C.timer = setTimeout(preview, 300); }
async function preview() {
  const no = ++C.no, area = $('cl-result');
  if (!$('cl-from').value || !$('cl-to').value) { area.replaceChildren(el('p', {className: 'hint', textContent: 'Escolha o início e o fim do período.'})); return; }
  area.setAttribute('aria-busy', 'true');
  try {
    const v = await api('POST', '/costs/closings/preview', body());
    if (no !== C.no) return;
    area.replaceChildren(el('div', {className: 'sim-cards'}, ...resultCards(v)));
  } catch (e) {
    if (no !== C.no) return;
    area.replaceChildren(el('p', {className: 'message error', role: 'alert', textContent: e.message}));
  } finally { if (no === C.no) area.removeAttribute('aria-busy'); }
}

const stat = (label, value, extra) => el('div', {className: 'sim-stat'}, el('dt', {textContent: label}), el('dd', {}, el('strong', {textContent: value}), extra ? el('small', {textContent: extra}) : null));
function resultCards(v) {
  const r = v.result, p = v.period, cards = [];
  cards.push(el('div', {className: 'sim-card wide'}, el('h3', {textContent: 'Custo real e custo teórico'}),
    el('dl', {className: 'sim-stats'},
      stat('Custo real', cbrl(r.realCostCents), `${cbrl(v.openingCents)} + ${cbrl(v.purchasesCents)} − ${cbrl(v.closingCents)}`),
      stat('Vendido no período', p.confirmed ? cbrl(r.revenueCents) : 'Sem vendas', `${p.confirmed} pedido${p.confirmed === 1 ? '' : 's'} confirmado${p.confirmed === 1 ? '' : 's'}`),
      stat('CMV real', r.realBps === null ? '—' : cpct(r.realBps), 'custo real ÷ vendido'),
      stat('Custo teórico (fichas)', r.theoreticalCostCents === null ? 'Desconhecido' : cbrl(r.theoreticalCostCents), r.theoreticalCostCents === null ? 'nenhum pedido com custo completo' : `de ${p.complete} pedido${p.complete === 1 ? '' : 's'}`),
      stat('CMV teórico', r.theoreticalBps === null ? '—' : cpct(r.theoreticalBps)),
      r.comparable ? stat('Diferença', `${cbrl(r.diffCents)}`, cpp(r.diffBps)) : stat('Diferença', 'Sem comparação', 'veja o motivo abaixo'))));
  if (r.comparable) cards.push(el('p', {className: 'hint sim-card wide', textContent: r.diffCents > 0
    ? 'O custo real passou do teórico: saiu mais do estoque do que as vendas explicam. Pode ser perda, desperdício, compra mais cara que a cadastrada ou ficha desatualizada.'
    : r.diffCents < 0 ? 'O custo real ficou abaixo do teórico: confira a contagem do estoque, as fichas e os preços de compra.' : 'O custo real bateu com o teórico.'}));
  else cards.push(el('p', {className: 'hint sim-card wide', textContent: r.notComparableReason}));
  if (p.withoutRecord) cards.push(el('p', {className: 'hint sim-card wide', textContent: `${p.withoutRecord} pedido${p.withoutRecord > 1 ? 's' : ''} confirmado${p.withoutRecord > 1 ? 's' : ''} antes de o custo ser registrado: ${p.withoutRecord > 1 ? 'entram' : 'entra'} no vendido pelo valor total, sem o custo teórico.`}));
  if (v.aboveTarget) cards.push(el('div', {role: 'status', className: 'sim-wide'}, el('ul', {className: 'sim-alerts'}, el('li', {textContent: 'O CMV real está acima da meta de CMV da loja.'}))));
  return cards;
}

function historyOf(c) {
  const box = el('details', {}, el('summary', {textContent: 'Versões anteriores'}), el('ul', {className: 'uses'}));
  box.addEventListener('toggle', async () => {
    if (!box.open) return;
    try {
      const {versions} = await api('GET', `/costs/closings/${c.id}/history`);
      box.lastChild.replaceChildren(...versions.map(v => el('li', {textContent: `Versão ${v.revision}, ${when(v.changedAt)}: estoque ${cbrl(v.values.openingCents)} + compras ${cbrl(v.values.purchasesCents)} − final ${cbrl(v.values.closingCents)}${v.reason ? ` (${v.reason})` : ''}`})));
    } catch (e) { say(e.message, true); }
  });
  return box;
}
function drawList() {
  const box = $('cl-list');
  if (!C.list.length) { box.replaceChildren(el('p', {className: 'hint', textContent: 'Nenhum fechamento salvo ainda.'})); return; }
  box.replaceChildren(el('ul', {className: 'cl-items'}, ...C.list.map(c => {
    const r = c.result, btn = el('button', {type: 'button', textContent: 'Editar', onclick: () => edit(c)});
    btn.setAttribute('aria-label', `Editar o fechamento de ${cbr(c.from)} a ${cbr(c.to)}`);
    return el('li', {className: 'sim-card'}, el('h4', {textContent: `${cbr(c.from)} a ${cbr(c.to)}`}),
      el('p', {}, el('strong', {textContent: `CMV real ${r.realBps === null ? '—' : cpct(r.realBps)}`}), ` · custo real ${cbrl(r.realCostCents)}`),
      el('p', {textContent: r.theoreticalBps === null ? 'CMV teórico desconhecido' : `CMV teórico ${cpct(r.theoreticalBps)}`
        + (r.comparable ? ` · diferença ${cbrl(r.diffCents)} (${cpp(r.diffBps)})` : ' · sem comparação (pedidos sem custo completo)')}),
      c.note ? el('p', {className: 'hint', textContent: c.note}) : null, btn, c.revision > 1 ? historyOf(c) : null);
  })));
}

for (const id of ['cl-from', 'cl-to', 'cl-note', 'cl-reason']) $(id).oninput = schedule;
for (const id of ['cl-open', 'cl-buy', 'cl-end']) Dinheiro.attach($(id), schedule);
$('cl-cancel').onclick = () => { startNew(); say(''); };
$('cl-form').onsubmit = async e => {
  e.preventDefault();
  try {
    const saved = await api(C.editing ? 'PUT' : 'POST', `/costs/closings${C.editing ? '/' + C.editing.id : ''}`, body());
    say(C.editing ? 'Fechamento atualizado.' : 'Fechamento salvo.');
    await loadCmv();
    startNew();
    return saved;
  } catch (err) {
    say(err.message, true);
    if (err.status === 409) { await loadCmv(); C.editing = null; startNew(); }
  }
};
})();
