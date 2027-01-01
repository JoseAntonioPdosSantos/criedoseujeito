'use strict';
// What the guide's page and the cards beside a task share. Every text of a topic is set as text, never as markup;
// the destinations are the ones listed here and no other.
window.Guia = (() => {
  const NATURES = {
    NORMATIVE: ['Exigência normativa quando aplicável', 'Vem de uma norma. Vale para quem se enquadra nas condições dela.'],
    OFFICIAL: ['Orientação oficial', 'Material de órgão oficial que explica o tema. Sozinho não cria obrigação.'],
    PRACTICE: ['Boa prática recomendada', 'Recomendação para reduzir riscos. Não é obrigação legal.'],
    PLATFORM: ['Regra da plataforma', 'Como o Crie do Seu Jeito funciona. Não é lei.'],
  };
  const ACTIONS = {
    REVIEW_ALLERGENS: ['Abrir revisão de alergênicos', '/painel/catalogo'],
    OPEN_CATALOG: ['Abrir o catálogo', '/painel/catalogo'],
    OPEN_SHEETS: ['Abrir fichas técnicas', '/painel/custos#fichas'],
    OPEN_SUPPLIES: ['Abrir insumos', '/painel/custos#insumos'],
    OPEN_PROFILE: ['Informar sua operação', '/painel/guia#operacao'],
  };
  const PENDING = 'Pode depender do tipo de produto ou embalagem: confirme se vale para você.';
  function el(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children.filter(c => c !== null && c !== undefined && c !== false));
    return node;
  }
  async function api(method, path, body) {
    const res = await fetch('/api/v1/shop/guide' + path, {method, keepalive: method === 'POST', headers: body ? {'Content-Type': 'application/json'} : {}, body: body && JSON.stringify(body)});
    const data = res.status === 204 ? null : await res.json().catch(() => null);
    if (res.status === 401) location.assign('/painel');
    if (!res.ok) throw Object.assign(new Error(data?.errors?.[0]?.message || data?.title || 'Não foi possível carregar.'), {status: res.status});
    return data;
  }
  const act = (item, action, version) => api('POST', '/state', {item, action, version});
  const nature = key => el('span', {className: 'guia-nature', textContent: NATURES[key][0], title: NATURES[key][1]});

  // A card: what to do, why, and the way to the real screen. "Depois" and "Dispensar" only quiet the card.
  function card(c, {changed, fail, go, more = true}) {
    const node = el('li', {className: 'guia-card'},
      el('h3', {textContent: c.title}),
      nature(c.category),
      el('p', {textContent: c.benefit}),
      c.minutes ? el('p', {className: 'hint', textContent: `Leitura de cerca de ${c.minutes} min`}) : null,
      c.updated ? el('p', {className: 'hint', textContent: 'Atualizado desde a sua leitura.'}) : null,
      c.applicability === 'UNKNOWN' ? el('p', {className: 'guia-warn', textContent: PENDING}) : null);
    const actions = el('div', {className: 'guia-actions'});
    const action = ACTIONS[c.action];
    if (action) {
      actions.append(el('a', {className: 'button primary', href: action[1], textContent: action[0], onclick: event => {
        if (c.slug) void act(c.item, 'follow', c.version).catch(() => {});
        go?.(c.action, event);
      }}));
    }
    if (c.slug && more) actions.append(el('a', {className: 'button', href: `/painel/guia#topico/${encodeURIComponent(c.slug)}`, target: '_blank', rel: 'noopener', textContent: 'Saiba mais', ariaLabel: `Saiba mais sobre ${c.title} (abre em outra aba)`}));
    const quiet = (label, what) => el('button', {type: 'button', textContent: label, ariaLabel: `${label}: ${c.title}`, onclick: async () => {
      try { await act(c.item, what, c.version); node.remove(); changed?.(); } catch (e) { fail?.(e); }
    }});
    if (c.item !== 'sys:profile') actions.append(quiet('Depois', 'snooze'), quiet('Dispensar', 'dismiss'));
    node.append(actions);
    return node;
  }
  return {NATURES, ACTIONS, PENDING, el, api, act, nature, card};
})();
