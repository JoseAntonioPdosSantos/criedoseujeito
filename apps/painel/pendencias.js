'use strict';
// A conta das pendências de um produto, sem tela: de que tipo é cada uma, em que grupo fica, quantas
// são, quanto já foi resolvido. É o que a lista por grupo, o cartão de status e o painel mostram, e é
// testado sozinho (web/src/pendencias.test.ts). Nada aqui nomeia um tipo de produto: os grupos saem
// das etapas do próprio produto.
const Pendencias = (() => {
  const blocking = report => (report?.issues || []).filter(i => i.severity === 'BLOCKING');

  /** What kind of work the issue is. The filters of the panel are made of these. */
  function kindOf(i) {
    if (i.category === 'allergens') return 'allergen';
    if (i.code === 'price.source_missing') return 'origin'; // where the price comes from: decided once
    if (i.category === 'pricing') return i.resolution === 'price' ? 'price' : 'priceOther';
    if (i.category === 'rules') return 'rule';
    return 'other';
  }
  const FILTERS = {all: () => true, price: k => k === 'price' || k === 'priceOther', allergen: k => k === 'allergen', rule: k => k === 'origin' || k === 'rule'};

  /** The group an issue belongs to: its step, or "Precificação" for what is about the product's price. */
  function groupKey(i) {
    if (i.attrId) return i.attrId;
    return i.category === 'pricing' ? 'precificacao' : i.category === 'rules' ? 'regras' : 'produto';
  }
  const ICONS = {size: '↔', sponge: '◉', filling: '≋', frosting: '◈', color: '◐', decoration: '✧', finish: '✦', shape: '◻'};
  const iconOf = a => ICONS[a.visual] || ICONS[a.interaction] || '•';

  /** The rows of the list: Precificação first, then every step in the order the customer meets it. */
  function groups(type, issues) {
    const mine = issues.filter(i => i.severity === 'BLOCKING');
    const countOf = key => mine.filter(i => groupKey(i) === key).length;
    const rank = new Map((type.groups || []).map((g, k) => [g.id, k]));
    const steps = [...(type.attributes || [])].sort((a, b) => (rank.get(a.groupId) ?? 99) - (rank.get(b.groupId) ?? 99) || a.position - b.position);
    const rows = [{key: 'precificacao', name: 'Precificação', icon: '$', options: null, count: countOf('precificacao')}];
    for (const a of steps) rows.push({key: a.id, name: a.name, icon: iconOf(a), options: a.interaction === 'text' ? null : a.options.filter(o => o.active).length, count: countOf(a.id), off: !a.active});
    for (const [key, name] of [['regras', 'Regras entre opções'], ['produto', 'Produto']]) if (countOf(key)) rows.push({key, name, icon: '•', options: null, count: countOf(key)});
    return rows;
  }
  const nameOfGroup = (type, key) => key === 'precificacao' ? 'Precificação' : key === 'regras' ? 'Regras entre opções' : key === 'produto' ? 'Produto' : (type.attributes || []).find(a => a.id === key)?.name || key;

  /** What the panel lists: one group (or all) under one filter. */
  const select = (issues, {group = null, filter = 'all'} = {}) =>
    issues.filter(i => i.severity === 'BLOCKING' && (!group || groupKey(i) === group) && (FILTERS[filter] || FILTERS.all)(kindOf(i)));

  /** The numbers on the filters, for the group in view. */
  function counts(issues, group = null) {
    const here = issues.filter(i => i.severity === 'BLOCKING' && (!group || groupKey(i) === group));
    const n = f => here.filter(i => FILTERS[f](kindOf(i))).length;
    return {all: here.length, price: n('price'), allergen: n('allergen'), rule: n('rule')};
  }

  /** Progress against what there was when the editor opened. If more appear, the start grows with them. */
  function progress(initial, remaining) {
    const start = Math.max(initial || 0, remaining);
    const done = start - remaining;
    return {initial: start, done, remaining, pct: start ? Math.round(done * 100 / start) : 100};
  }

  return {blocking, kindOf, groupKey, groups, nameOfGroup, select, counts, progress};
})();
if (typeof module !== 'undefined') module.exports = Pendencias;
