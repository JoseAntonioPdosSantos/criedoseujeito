'use strict';
// Opening another link in a page already open only changes the fragment.
addEventListener('hashchange', () => location.reload());
(async () => {
  const $ = id => document.getElementById(id);
  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };
  const brl = cents => (cents / 100).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});
  const ALLERGENS = {gluten: 'glúten', leite: 'leite', lactose: 'lactose', ovos: 'ovos', soja: 'soja', amendoim: 'amendoim',
    castanhas: 'castanhas e nozes', peixes: 'peixes', crustaceos: 'crustáceos', latex: 'látex'};

  // The token travels in the fragment, which never reaches server logs; it is
  // removed from the address as soon as it is read.
  const token = location.hash.slice(1);
  if (token) history.replaceState(null, '', location.pathname);
  try {
    const res = token
      ? await fetch('/api/v1/public/sessions', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({token})})
      : await fetch('/api/v1/public/me');
    const data = await res.json();
    if (!res.ok) throw new Error(data.code);
    $('shop').textContent = data.shopName;
    $('text').textContent = (data.name ? `Olá, ${data.name}! ` : 'Olá! ') + 'Monte seu bolo.';
    if (data.instagramUrl) {
      $('instagram').href = data.instagramUrl;
      $('instagram').textContent = data.instagramLabel || 'Ver no Instagram';
      $('instagram').hidden = false;
    }
    const menu = await fetch('/api/v1/public/catalog');
    const published = await menu.json();
    if (!menu.ok) throw new Error(published.code);
    builder(published);
  } catch (e) {
    const gone = e.message === 'LINK_UNAVAILABLE';
    if (e.message === 'NOT_PUBLISHED') {
      $('text').textContent = 'A confeitaria ainda está preparando o cardápio. Volte em breve.';
      return;
    }
    $('shop').textContent = gone ? 'Link indisponível' : 'Não foi possível abrir';
    $('text').textContent = gone
      ? 'Este link não está mais ativo. Peça um novo pelo WhatsApp da confeitaria.'
      : 'Confira sua conexão e toque novamente no link que você recebeu.';
  }

  function builder({version, document: doc}) {
    const options = group => doc.options[group];
    const find = (group, id) => options(group).find(o => o.id === id);
    // Nothing comes chosen: only picking up, which costs nothing, is the default.
    const blankTier = () => ({spongeId: '', fillingIds: []});
    let state = {version, sizeId: '', shape: '', tiers: [blankTier(), blankTier(), blankTier()],
      frostingId: '', colorId: '', finishId: '', decorations: [], zoneId: '-', editing: 0, cut: false};
    // The choices survive a reload, as long as the catalogue is the same.
    try {
      const saved = JSON.parse(sessionStorage.getItem('cake.v2'));
      if (saved?.version === version) state = saved;
    } catch { /* private mode: start over */ }

    const size = () => doc.sizes.find(s => s.id === state.sizeId);
    const count = () => size()?.tierWeightsG.length || 0;

    function chips(title, items, selected, pick, swatch) {
      return el('fieldset', {}, el('legend', {}, title), el('div', {className: 'chips'}, ...items.map(([id, label, off]) => {
        const button = el('button', {type: 'button', disabled: !!off});
        button.dataset.key = title + id;
        button.setAttribute('aria-pressed', String(selected(id)));
        if (swatch) {
          const dot = el('span', {className: 'dot'});
          dot.style.background = swatch(id);
          button.append(dot);
        }
        button.append(label);
        button.onclick = () => { pick(id); update(); document.querySelector(`[data-key="${title + id}"]`)?.focus(); };
        return button;
      })));
    }
    const named = (group, extra = () => '') => options(group).map(o => [o.id, o.name + extra(o) + (o.charge === 'on_request' ? ' (sob consulta)' : '')]);
    const colorOf = group => id => COLORS[group][find(group, id).look] || COLORS[group].generic;
    // Flavours of the tier being edited, or of every tier in single-flavour shops.
    const edit = change => (doc.singleFlavor ? state.tiers : [state.tiers[state.editing]]).forEach(change);

    function controls() {
      const n = count();
      state.editing = Math.max(0, Math.min(state.editing, n - 1));
      const tier = state.tiers[state.editing];
      const names = n === 1 ? ['Único'] : n === 2 ? ['De baixo', 'De cima'] : ['De baixo', 'Do meio', 'De cima'];
      const suffix = n > 1 && !doc.singleFlavor ? ` (${names[state.editing].toLowerCase()})` : '';
      const parts = [
        chips('Tamanho', doc.sizes.map(s => [s.id, `${s.name} · ${s.servings} fatias`]), id => id === state.sizeId, id => { state.sizeId = id; }),
        chips('Formato', doc.shapes.map(s => [s, s === 'round' ? 'Redondo' : 'Quadrado']), s => s === state.shape, s => { state.shape = s; }),
      ];
      if (n > 1 && !doc.singleFlavor) {
        parts.push(chips('Sabores de qual andar?', names.map((name, i) => [i, name]), i => i === state.editing, i => { state.editing = i; state.cut = true; }));
      }
      parts.push(
        chips('Massa' + suffix, named('sponge'), id => id === tier.spongeId, id => { edit(t => { t.spongeId = id; }); state.cut = true; }, colorOf('sponge')),
        chips(`Recheio${suffix}${doc.maxFillings > 1 ? ' — até 2' : ''}`,
          named('filling').map(([id, label]) => [id, label, doc.maxFillings > 1 && tier.fillingIds.length >= doc.maxFillings && !tier.fillingIds.includes(id)]),
          id => tier.fillingIds.includes(id), id => {
            const on = tier.fillingIds.includes(id);
            const next = doc.maxFillings === 1 ? [id] : on ? tier.fillingIds.filter(x => x !== id) : [...tier.fillingIds, id];
            edit(t => { t.fillingIds = [...next]; });
            state.cut = true;
          }, colorOf('filling')),
        chips('Cobertura', named('frosting'), id => id === state.frostingId, id => { state.frostingId = id; state.cut = false; }));
      if (options('color').length) {
        parts.push(chips('Cor', named('color'), id => id === state.colorId, id => { state.colorId = id; state.cut = false; }, colorOf('color')));
      }
      parts.push(chips('Acabamento', named('finish'), id => id === state.finishId, id => { state.finishId = id; state.cut = false; }));
      if (options('decoration').length && doc.maxDecorations) {
        const chosen = id => state.decorations.some(d => d.id === id);
        parts.push(chips(`Decoração — até ${doc.maxDecorations}`,
          named('decoration').map(([id, label]) => [id, label, !chosen(id) && state.decorations.length >= doc.maxDecorations]),
          chosen, id => {
            state.decorations = chosen(id) ? state.decorations.filter(d => d.id !== id)
              : [...state.decorations, {id, quantity: Math.max(1, find('decoration', id).included || 1)}];
            state.cut = false;
          }));
        for (const item of state.decorations) {
          const o = find('decoration', item.id);
          if (o.charge !== 'per_unit') continue;
          parts.push(el('label', {}, `Quantidade de ${o.name}`, el('input', {type: 'number', min: 1, max: o.maxQuantity, value: item.quantity,
            onchange: e => { item.quantity = Math.min(o.maxQuantity, Math.max(1, Number(e.target.value) || 1)); update(); }})));
        }
      }
      if (doc.zones.length) {
        parts.push(chips('Como receber', [['-', 'Vou retirar'], ...doc.zones.map(z => [z.id, 'Entrega: ' + z.name])],
          id => id === state.zoneId, id => { state.zoneId = id; }));
      }
      $('controls').replaceChildren(...parts);
    }

    let drawing; // what is on screen, to draw it again enlarged
    function draw() {
      // Without a size there is only the stand; what is not chosen stays plain.
      const tiers = state.tiers.slice(0, count());
      const look = (group, id, plain) => find(group, id)?.look || plain;
      drawing = {
        shape: state.shape || 'round', cut: state.cut,
        color: look('color', state.colorId, 'ivory'),
        finish: look('finish', state.finishId, 'smooth'),
        frosting: look('frosting', state.frostingId, 'generic'),
        decorations: state.decorations.map(d => find('decoration', d.id).look),
        tiers: tiers.map(t => ({sponge: look('sponge', t.spongeId, 'generic'), fillings: t.fillingIds.map(id => find('filling', id).look)})),
      };
      Cake.render($('cake'), drawing);
      const shape = {round: 'redondo', square: 'quadrado'}[state.shape];
      $('cake').setAttribute('aria-label', !size() ? 'Suporte vazio: escolha o tamanho para ver o bolo.'
        : `Bolo${shape ? ' ' + shape : ''}, ${size().name}. ` + tiers.map((t, i) =>
          `Andar ${i + 1}: massa ${find('sponge', t.spongeId)?.name || 'não escolhida'}, recheio ${t.fillingIds.map(id => find('filling', id).name).join(' e ') || 'não escolhido'}.`).join(' '));
      $('cut').setAttribute('aria-pressed', String(state.cut));
      $('cut').disabled = $('zoom').disabled = !size();
    }

    // The price shown is always the server's answer for what is on screen.
    let timer, request;
    function price() {
      clearTimeout(timer);
      request?.abort();
      // The server needs at least these two to price anything.
      if (!size() || !state.shape) return blank(!size() ? 'Escolha o tamanho para começar' : 'Agora escolha o formato');
      $('price').classList.add('stale');
      timer = setTimeout(async () => {
        request = new AbortController();
        try {
          const res = await fetch('/api/v1/public/price-preview', {method: 'POST', signal: request.signal,
            headers: {'Content-Type': 'application/json'}, body: JSON.stringify({
              sizeId: state.sizeId, shape: state.shape, tiers: state.tiers.slice(0, count()),
              frostingId: state.frostingId, colorId: state.colorId, finishId: state.finishId, decorations: state.decorations,
              delivery: state.zoneId !== '-', zoneId: state.zoneId === '-' ? '' : state.zoneId})});
          const data = await res.json();
          if (!res.ok) throw new Error(data.errors?.[0]?.message || data.title);
          if (data.catalogVersion !== version) return location.reload();
          show(data);
        } catch (e) {
          if (e.name !== 'AbortError') $('price').textContent = 'Preço indisponível: ' + e.message;
        }
      }, 300);
    }

    function blank(next) {
      $('price').classList.remove('stale');
      $('price').textContent = next;
      for (const id of ['facts', 'terms', 'notice']) $(id).textContent = '';
      $('lines').replaceChildren();
      $('allergens').textContent = 'Os alergênicos aparecem conforme você escolhe.';
    }

    function show(r) {
      $('price').classList.remove('stale');
      $('price').textContent = r.complete
        ? `${r.terms.mode === 'fixed' ? 'Valor' : 'Estimativa'} ${brl(r.totalCents)}${r.partial ? ' + itens a calcular' : ''}`
        : r.missing.length > 2 ? `Faltam ${r.missing.length} escolhas` : 'Falta escolher: ' + r.missing.join(' e ');
      $('facts').textContent = `Cerca de ${(r.weightG / 1000).toLocaleString('pt-BR')} kg, ${r.servings} fatias. Pedir com ${r.leadDays} dias de antecedência.` + (r.complete ? '' : ` Falta escolher: ${r.missing.join(', ')}.`);
      $('terms').textContent = r.terms.text;
      $('lines').replaceChildren(...r.lines.map(l => el('li', {textContent: `${l.label}: ${l.amountCents == null ? 'a calcular' : brl(l.amountCents)}`})));
      const list = a => a.map(x => ALLERGENS[x]).join(', ');
      $('allergens').textContent = [r.allergens.contains.length ? `Contém: ${list(r.allergens.contains)}.` : r.complete ? 'Nenhum alergênico da lista foi declarado pela loja.' : '',
        r.allergens.mayContain.length ? `Pode conter: ${list(r.allergens.mayContain)}.` : '',
        r.allergens.unknown ? 'Há itens sem informação: pergunte à confeiteira.' : '',
        r.complete ? '' : 'A lista ainda está incompleta: termine as escolhas.'].filter(Boolean).join(' ');
      $('notice').textContent = r.allergenNotice;
    }

    function update() {
      try { sessionStorage.setItem('cake.v2', JSON.stringify(state)); } catch { /* nothing to keep */ }
      controls();
      draw();
      price();
    }
    $('cut').onclick = () => { state.cut = !state.cut; update(); };
    $('zoom').onclick = $('cake').onclick = () => {
      Cake.render($('big'), drawing, 'big');
      $('big').setAttribute('aria-label', $('cake').getAttribute('aria-label'));
      $('viewer').showModal();
    };
    $('text').textContent = $('text').textContent.trim();
    $('builder').hidden = false;
    update();
  }
})();
