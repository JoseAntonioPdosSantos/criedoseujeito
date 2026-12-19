'use strict';
// Fichas técnicas e receitas. Reaproveita o que custos.js já definiu (api, el, say, reais, decimal…).
// Toda conta mostrada aqui é uma prévia: o servidor refaz e devolve o custo que vale.
const F = {refs: {ingredients: [], recipes: []}, targets: null, recipes: [], editing: null, opener: null, lines: [], loaded: false, only: false};
const fsheet = $('fsheet');
const STATE = {complete: 'Completa', partial: 'Parcial', unavailable: 'Sem custo'};
const CHARGE_UNIT = {per_kg: ['1', 'kg'], per_unit: ['1', 'un'], by_size: ['1', 'un']};
const UNIT_NAME = {kg: 'kg', g: 'g', L: 'L', ml: 'ml', un: 'un'};
const kindOfUnit = u => Object.keys(UNITS).find(k => UNITS[k].includes(u));

function chip(state) {
  return el('span', {className: `chip st-${state}`, textContent: STATE[state] || 'Sem ficha'});
}
const money = micro => micro === null || micro === undefined ? '—' : reais(micro, 1n, 2);
const perUnit = s => s.unitCostMicro === null ? null : `${reais(s.unitCostMicro, SHOW[kindOfUnit(s.canonicalUnit)][1])} / ${SHOW[kindOfUnit(s.canonicalUnit)][0]}`;

// ---- carga ----
async function loadFichas() {
  const area = $('fichas-area');
  if (!F.loaded) area.replaceChildren(el('p', {className: 'hint', textContent: 'Carregando fichas…'}));
  try {
    const [targets, recipes, refs] = await Promise.all([api('GET', '/costs/targets'), api('GET', '/costs/sheets?limit=100'), api('GET', '/costs/refs')]);
    F.targets = targets; F.recipes = recipes.items; F.refs = refs; F.loaded = true;
    drawFichas();
  } catch {
    area.replaceChildren(el('p', {className: 'message error', role: 'alert', textContent: 'Não foi possível carregar as fichas. '}, el('button', {type: 'button', textContent: 'Tentar de novo', onclick: loadFichas})));
  }
}
new MutationObserver(() => { if (!$('panel-fichas').hidden) loadFichas(); }).observe($('panel-fichas'), {attributes: true, attributeFilter: ['hidden']});
if (!$('panel-fichas').hidden) loadFichas();

// ---- tela ----
function targetLine(label, product, attr, option, column, sheetSummary, unitHint) {
  const ref = {productId: product.id, attrId: attr?.id || '', optionId: option?.id || '', column: column?.key || ''};
  const b = el('button', {type: 'button', className: 'cost-edit', textContent: sheetSummary ? 'Editar ficha' : 'Criar ficha'});
  b.setAttribute('aria-label', `${sheetSummary ? 'Editar' : 'Criar'} ficha de ${label}`);
  b.onclick = () => openFicha({target: ref, label, sheetId: sheetSummary?.id, unit: unitHint}, b);
  return el('li', {className: 'f-target'},
    el('span', {className: 'f-label', textContent: label}),
    chip(sheetSummary ? sheetSummary.state : 'none'),
    el('span', {className: 'f-cost', textContent: sheetSummary ? `${money(sheetSummary.totalMicro)} · rende ${qty(sheetSummary.outputQty)} ${sheetSummary.outputUnit}` : ''}),
    b);
}
function productBlock(p) {
  const c = p.counts, pending = c.partial + c.none;
  const items = [];
  items.push(targetLine('Base do produto', p, null, null, null, p.base, 'un'));
  for (const a of p.attributes) {
    const rows = [];
    for (const o of a.options) {
      const def = CHARGE_UNIT[o.charge] || ['1', 'un'];
      for (const col of o.columns) {
        const name = `${a.name}: ${o.name}${col.key ? ' (' + (col.name || col.key) + ')' : ''}`;
        if (F.only && col.sheet?.state === 'complete') continue;
        rows.push(targetLine(name, p, a, o, col, col.sheet, def[1]));
      }
    }
    if (rows.length) items.push(el('li', {className: 'f-attr', textContent: a.name + (a.active ? '' : ' (desligado)')}), ...rows);
  }
  const d = el('details', {className: 'f-product'}, el('summary', {},
    el('strong', {textContent: p.name}),
    el('span', {className: 'f-count' + (pending ? ' warn' : ''), textContent: c.total === 0 ? 'Sem opções' : pending ? `${pending} de ${c.total} sem ficha completa` : `${c.total} de ${c.total} completas`})),
    el('ul', {className: 'f-targets'}, ...items));
  if (pending) d.open = false;
  return d;
}
function recipeRow(r) {
  const b = el('button', {type: 'button', className: 'cost-edit', textContent: 'Editar'});
  b.setAttribute('aria-label', `Editar receita ${r.name}`);
  b.onclick = () => openFicha({sheetId: r.id, label: r.name}, b);
  return el('li', {className: 'f-target'},
    el('span', {className: 'f-label', textContent: r.name}), chip(r.result.state),
    el('span', {className: 'f-cost', textContent: `${money(r.result.totalMicro)} · rende ${qty(r.outputQty)} ${r.outputUnit}`}), b);
}
function drawFichas() {
  const newRecipe = el('button', {type: 'button', id: 'new-recipe', className: 'primary', textContent: 'Nova receita'});
  newRecipe.onclick = () => openFicha({recipe: true, label: 'Nova receita'}, newRecipe);
  const only = el('label', {className: 'f-only'}, el('input', {type: 'checkbox', id: 'only-pending', checked: F.only}), ' Mostrar só o que está pendente');
  only.querySelector('input').onchange = e => { F.only = e.target.checked; drawFichas(); };
  const all = F.targets.products, products = all.filter(p => p.active), off = all.length - products.length;
  const pendingTotal = products.reduce((n, p) => n + p.counts.partial + p.counts.none, 0);
  const shown = F.only ? products.filter(p => !p.base || p.counts.partial + p.counts.none > 0) : products;
  $('fichas-area').replaceChildren(...[
    el('div', {className: 'f-summary'},
      el('p', {}, el('strong', {textContent: !products.length ? 'Você ainda não tem produtos ligados no cardápio.' : pendingTotal ? `${pendingTotal} ${pendingTotal === 1 ? 'componente ainda sem ficha completa' : 'componentes ainda sem ficha completa'}.` : 'Todos os componentes têm ficha completa.'}),
        ' Sem a ficha, o custo e a margem do produto aparecem como incompletos, nunca como zero.'), only),
    el('h3', {textContent: 'Produtos'}),
    products.length ? el('div', {className: 'f-products'}, ...shown.map(productBlock)) : el('p', {className: 'hint', textContent: 'Você ainda não tem produtos ligados no cardápio.'}),
    off ? el('p', {className: 'hint', textContent: `${off} ${off === 1 ? 'produto desligado não aparece' : 'produtos desligados não aparecem'} aqui. Ligue no cardápio para montar a ficha.`}) : null,
    F.targets.orphans.length ? el('div', {className: 'f-orphans'}, el('h3', {textContent: 'Fichas de componentes que saíram do cardápio'}),
      el('p', {className: 'hint', textContent: 'O produto, a opção ou o tamanho dessas fichas não existe mais. Você pode inativá-las.'}),
      el('ul', {className: 'f-targets'}, ...F.targets.orphans.map(o => {
        const b = el('button', {type: 'button', className: 'cost-edit', textContent: 'Inativar'});
        b.onclick = async () => { try { await api('POST', `/costs/sheets/${o.id}/deactivate`); say('Ficha inativada.'); await loadFichas(); } catch (e) { say(e.message, true); } };
        return el('li', {className: 'f-target'}, el('span', {className: 'f-label', textContent: `${o.target.productId} / ${o.target.attrId || 'base'} / ${o.target.optionId || ''}`}), chip(o.result.state), b);
      }))) : null,
    el('div', {className: 'cost-intro f-recipes-head'}, el('div', {}, el('h3', {textContent: 'Receitas'}),
      el('p', {className: 'hint', textContent: 'Preparos que você reaproveita em várias fichas: massa, recheio, calda. Uma receita pode usar insumos e outras receitas.'})), newRecipe),
    F.recipes.length ? el('ul', {className: 'f-targets'}, ...F.recipes.map(recipeRow)) : el('p', {className: 'hint', textContent: 'Nenhuma receita ainda.'})].filter(Boolean));
}

// ---- editor ----
function fnote(text) { $('fsheet-note').textContent = text || ''; $('fsheet-note').hidden = !text; }
const mode = () => document.querySelector('input[name=fs-mode]:checked').value;
function setMode(m) {
  document.querySelector(`input[name=fs-mode][value=${m}]`).checked = true;
  $('fs-lines-box').hidden = m !== 'lines';
  $('fs-manual-box').hidden = m !== 'manual';
  fpreview();
}
function refOf(l) {
  return l.ref === 'ingredient' ? F.refs.ingredients.find(i => i.id === l.refId) : F.refs.recipes.find(r => r.id === l.refId);
}
// A conta do servidor, em inteiros. Devolve null quando não dá para saber.
function lineMicro(l) {
  const r = refOf(l), q = decimal(l.qty, 3), c = decimal(l.correction === '' ? '100' : l.correction, 2);
  if (!r || q === null || q < 1n || c === null || c < 10000n || c > 100000n || !UNITS[r.kind].includes(l.unit)) return null;
  const amount = q * FACTOR[l.unit];
  if (l.ref === 'ingredient') { const num = BigInt(r.unitCostMicro) * amount * c, den = 10_000_000n; return (2n * num + den) / (2n * den); }
  if (r.totalMicro === null) return null;
  const out = decimal(r.outputQty, 3) * FACTOR[r.outputUnit], num = BigInt(r.totalMicro) * amount * c, den = out * 10_000n;
  return (2n * num + den) / (2n * den);
}
function fpreview() {
  const q = decimal($('fs-qty').value, 3), u = $('fs-unit').value;
  let total = null, known = 0, missing = 0;
  if (mode() === 'manual') {
    const cents = Dinheiro.parse($('fs-manual').value);
    total = cents === null || Number.isNaN(cents) ? null : BigInt(cents) * 10_000n;
  } else {
    let sum = 0n;
    for (const l of F.lines) { const m = lineMicro(l); if (m === null) missing++; else { sum += m; known++; } }
    total = known ? sum : null;
    for (const [i, l] of F.lines.entries()) { const n = document.getElementById(`fl-cost-${i}`); if (n) n.textContent = money(lineMicro(l)); }
  }
  if (total === null) { $('fs-preview').replaceChildren(el('span', {className: 'hint', textContent: mode() === 'manual' ? 'Informe o custo total.' : 'Adicione insumos com quantidade para ver o custo.'})); return; }
  const parts = [el('span', {}, 'Custo total: ', el('strong', {textContent: reais(total, 1n, 2)}))];
  if (q !== null && q > 0n) {
    const out = q * FACTOR[u], per = (2n * total * 1000n + out) / (2n * out), k = kindOfUnit(u);
    parts.push(el('span', {}, ` · por ${SHOW[k][0]}: `, el('strong', {textContent: reais(per, SHOW[k][1], 2)})));
  }
  if (missing) parts.push(el('span', {className: 'warn', textContent: ` · ${missing === 1 ? '1 linha sem custo conhecido' : missing + ' linhas sem custo conhecido'}: o total é parcial.`}));
  $('fs-preview').replaceChildren(...parts);
}
function itemSelect(l, i) {
  const s = el('select', {id: `fl-ref-${i}`, className: 'fl-ref'});
  s.setAttribute('aria-label', `Item da linha ${i + 1}`);
  const own = F.editing?.sheet?.id;
  s.append(el('option', {value: '', textContent: 'Escolha…'}),
    el('optgroup', {label: 'Insumos'}, ...F.refs.ingredients.map(x => el('option', {value: 'ingredient:' + x.id, textContent: x.name}))),
    el('optgroup', {label: 'Receitas'}, ...F.refs.recipes.filter(r => r.id !== own).map(x => el('option', {value: 'sheet:' + x.id, textContent: x.name}))));
  s.value = l.refId ? `${l.ref}:${l.refId}` : '';
  if (l.refId && s.value === '') { // o item foi inativado: continua à vista, mas precisa ser trocado
    s.append(el('option', {value: `${l.ref}:${l.refId}`, textContent: `${l.name || 'Item'} (inativo)`})); s.value = `${l.ref}:${l.refId}`;
  }
  s.onchange = () => {
    const [ref, ...id] = s.value.split(':'); l.ref = ref || 'ingredient'; l.refId = id.join(':');
    const r = refOf(l); if (r && !UNITS[r.kind].includes(l.unit)) l.unit = UNITS[r.kind][0];
    drawLines(); document.getElementById(`fl-qty-${i}`)?.focus();
  };
  return s;
}
function drawLines() {
  $('fs-lines').replaceChildren(...F.lines.map((l, i) => {
    const r = refOf(l), units = r ? UNITS[r.kind] : ['g', 'kg', 'ml', 'L', 'un'];
    const qtyIn = el('input', {id: `fl-qty-${i}`, inputmode: 'decimal', autocomplete: 'off', value: l.qty, placeholder: 'Qtd'});
    qtyIn.setAttribute('aria-label', `Quantidade da linha ${i + 1}`);
    qtyIn.oninput = () => { l.qty = qtyIn.value; fpreview(); };
    const un = el('select', {id: `fl-unit-${i}`}, ...units.map(u => el('option', {value: u, textContent: UNIT_NAME[u]})));
    un.setAttribute('aria-label', `Unidade da linha ${i + 1}`);
    un.value = units.includes(l.unit) ? l.unit : units[0]; l.unit = un.value;
    un.onchange = () => { l.unit = un.value; fpreview(); };
    const cor = el('input', {id: `fl-cor-${i}`, inputmode: 'decimal', autocomplete: 'off', value: l.correction});
    cor.setAttribute('aria-label', `Fator de correção da linha ${i + 1}, em porcentagem`);
    cor.oninput = () => { l.correction = cor.value; fpreview(); };
    const rm = el('button', {type: 'button', className: 'fl-rm', textContent: 'Remover'});
    rm.setAttribute('aria-label', `Remover a linha ${i + 1}`);
    rm.onclick = () => { F.lines.splice(i, 1); drawLines(); fpreview(); };
    return el('li', {className: 'f-line' + (l.refId && !r ? ' off' : '')},
      el('div', {className: 'fl-item'}, itemSelect(l, i)),
      el('label', {className: 'fl-f'}, el('span', {textContent: 'Quantidade'}), qtyIn),
      el('label', {className: 'fl-f'}, el('span', {textContent: 'Unidade'}), un),
      el('label', {className: 'fl-f'}, el('span', {textContent: 'Correção %'}), cor),
      el('div', {className: 'fl-f'}, el('span', {textContent: 'Custo'}), el('strong', {id: `fl-cost-${i}`, textContent: money(lineMicro(l))})),
      rm);
  }));
}
function addLine() { if (F.lines.length >= 50) return; F.lines.push({ref: 'ingredient', refId: '', qty: '', unit: 'g', correction: '100'}); drawLines(); document.getElementById(`fl-ref-${F.lines.length - 1}`).focus(); }
$('fs-add').onclick = addLine;
for (const id of ['fs-qty', 'fs-manual']) $(id).oninput = fpreview;
$('fs-unit').onchange = fpreview;
for (const r of document.querySelectorAll('input[name=fs-mode]')) r.onchange = () => setMode(mode());
Dinheiro.attach($('fs-manual'), fpreview);

async function openFicha(ctx, from) {
  F.opener = from; fnote('');
  let sheet = null, history = [];
  if (ctx.sheetId) {
    try { ({sheet, history} = await api('GET', `/costs/sheets/${ctx.sheetId}`)); }
    catch (e) { say(e.message, true); return; }
  }
  F.editing = {ctx, sheet};
  const recipe = ctx.recipe || sheet?.kind === 'recipe';
  $('fsheet-title').textContent = recipe ? (sheet ? 'Editar receita' : 'Nova receita') : `Ficha: ${ctx.label}`;
  $('fname-label').hidden = !recipe;
  $('fs-name').value = sheet?.name || '';
  $('fsheet-where').hidden = recipe;
  $('fsheet-where').textContent = recipe ? '' : `Quanto custa produzir isto para uma venda. O rendimento diz de quanto é a ficha: por exemplo, 1 kg de massa.`;
  $('fs-qty').value = sheet ? qty(sheet.outputQty) : '1';
  $('fs-unit').value = sheet?.outputUnit || ctx.unit || 'kg';
  F.lines = (sheet?.lines || []).map(l => ({...l, qty: qty(l.qty), correction: qty(l.correction), name: refOf(l)?.name || ''}));
  $('fs-manual').value = sheet?.manualCostCents != null ? Dinheiro.format(sheet.manualCostCents) : '';
  const locked = !!sheet && !sheet.active;
  for (const n of fsheet.querySelectorAll('input,select')) n.disabled = locked;
  $('fs-add').disabled = locked;
  $('fs-save').hidden = locked;
  $('fs-toggle').hidden = !sheet;
  $('fs-toggle').textContent = sheet && !sheet.active ? 'Reativar' : 'Inativar';
  setMode(sheet?.manualCostCents != null ? 'manual' : 'lines');
  if (!sheet && !F.lines.length) F.lines.push({ref: 'ingredient', refId: '', qty: '', unit: 'g', correction: '100'});
  drawLines(); fpreview();
  $('fs-history-box').hidden = !sheet;
  $('fs-history').replaceChildren(...history.map(c => el('li', {},
    el('strong', {textContent: {created: 'Criada', edited: 'Alterada', deactivated: 'Inativada', reactivated: 'Reativada'}[c.event] || c.event}), ' ',
    chip(c.state), ' ', c.unitCostMicro === null ? '' : `${reais(c.unitCostMicro, 1n, 4)} por g/ml/un`,
    el('small', {textContent: `${when(c.changedAt)}${c.changedBy ? ' · ' + c.changedBy : ''}`}))));
  fsheet.showModal();
  (locked ? $('fs-toggle') : recipe ? $('fs-name') : $('fs-qty')).focus();
}
function closeFicha() { fsheet.close(); }
fsheet.addEventListener('close', () => { F.editing = null; (F.opener?.isConnected ? F.opener : $('tab-fichas')).focus(); });
fsheet.addEventListener('click', e => { if (e.target === fsheet) closeFicha(); });
$('fsheet-close').onclick = $('fs-cancel').onclick = closeFicha;

function fbody() {
  const {ctx, sheet} = F.editing, recipe = ctx.recipe || sheet?.kind === 'recipe';
  const b = {kind: recipe ? 'recipe' : 'target', name: $('fs-name').value, outputQty: $('fs-qty').value, outputUnit: $('fs-unit').value, revision: sheet?.revision || 0};
  if (!recipe) b.target = ctx.target || sheet.target;
  if (mode() === 'manual') {
    const cents = Dinheiro.parse($('fs-manual').value);
    b.manualCostCents = cents === null || Number.isNaN(cents) ? -1 : cents;
  } else b.lines = F.lines.map(l => ({ref: l.ref, refId: l.refId, qty: l.qty, unit: l.unit, correction: l.correction}));
  return b;
}
$('fform').onsubmit = async e => {
  e.preventDefault(); fnote('');
  $('fs-save').disabled = true;
  try {
    const {sheet} = F.editing, b = fbody();
    if (sheet) await api('PUT', `/costs/sheets/${sheet.id}`, b); else await api('POST', '/costs/sheets', b);
    closeFicha(); say('Ficha salva.'); await loadFichas();
  } catch (err) {
    fnote(err.message);
    if (err.status === 409) {
      const again = el('button', {type: 'button', textContent: 'Ver a versão atual', onclick: async () => { const id = F.editing.sheet?.id, ctx = F.editing.ctx; closeFicha(); await loadFichas(); if (id) openFicha({...ctx, sheetId: id}, F.opener); }});
      $('fsheet-note').append(' ', again);
    }
  } finally { $('fs-save').disabled = false; }
};
$('fs-toggle').onclick = async () => {
  const {sheet} = F.editing, on = !sheet.active;
  try { await api('POST', `/costs/sheets/${sheet.id}/${on ? 'reactivate' : 'deactivate'}`); closeFicha(); say(on ? 'Ficha reativada.' : 'Ficha inativada. Ela continua no histórico e pode ser reativada.'); await loadFichas(); }
  catch (err) { fnote(err.message); }
};
