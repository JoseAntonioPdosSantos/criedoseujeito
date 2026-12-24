'use strict';
// Preparando para publicar (decisão 0032): o cartão de status, a lista por grupo e o painel de
// pendências do editor de produto. Nada aqui nomeia um tipo de produto, uma etapa ou uma opção:
// tudo vem das pendências estruturadas do servidor (código, categoria, onde está) e do próprio
// produto; a conta e o agrupamento ficam em pendencias.js. O que se edita no painel só vale depois
// de "Salvar alterações" e de o servidor julgar de novo: a pendência some pela resposta dele.
const Prontidao = (() => {
  const el = (tag, props = {}, ...kids) => {
    const {dataset, ...rest} = props; // dataset é só de leitura: as chaves entram uma a uma
    const n = Object.assign(document.createElement(tag), rest);
    if (dataset) Object.assign(n.dataset, dataset);
    n.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false));
    return n;
  };
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FILTER_NAMES = {all: 'Todas', price: 'Preços', allergen: 'Alergênicos', rule: 'Regras'};

  // ---- peças pequenas (também usadas pela página do catálogo)
  function ReadinessProgress(passed, total) {
    if (!total) return null; // sem denominador confiável: só os números
    const pct = Math.round(passed * 100 / total);
    return el('div', {className: 'rp', role: 'progressbar', ariaLabel: 'Configurações concluídas',
      ariaValueMin: '0', ariaValueMax: String(total), ariaValueNow: String(passed), ariaValueText: `${passed} de ${total} concluídas`},
      el('span', {className: 'rp-track'}, el('span', {className: 'rp-fill', style: `width:${pct}%`})),
      el('span', {className: 'rp-label', textContent: `${passed}/${total}`}));
  }
  /** A marca discreta numa etapa ou opção da página. */
  function ContextualIssueIndicator(issues, {label, onClick} = {}) {
    if (!issues.length) return null;
    const node = el(onClick ? 'button' : 'span', {className: 'ci', textContent: label || plural(issues.length, 'pendência', 'pendências')});
    if (onClick) { node.type = 'button'; node.onclick = e => { e.preventDefault(); onClick(); }; node.title = 'Abrir nas pendências'; }
    return node;
  }

  function center(cfg) {
    let report = {state: 'configuring', total: 0, passed: 0, issues: []};
    let view = null, seq = 0, busy = false, error = '', toast = '', timer = 0;
    let isOpen = false, opener = null, group = null, filter = 'all', ret = null;
    let drawer = null, overlay = null, toastNode = null;
    const staged = {price: new Map(), allergen: new Map(), origin: '', originCents: null, bulk: null};
    const selected = new Set(), expanded = new Set();
    let confirmAll = false;
    const key = `pend-${window.Contexto?.shop || ''}-${cfg.productId}`;
    const type = () => cfg.getType();
    const attrOf = id => type().attributes.find(a => a.id === id);
    const optionOf = i => attrOf(i.attrId)?.options.find(o => o.id === i.optionId);
    const mine = () => Pendencias.blocking(report);
    // "Iniciais": quantas havia quando o editor abriu, guardado na sessão da página.
    const initial = () => Number(sessionStorage.getItem(key)) || 0;
    const prog = () => { const p = Pendencias.progress(initial(), mine().length); sessionStorage.setItem(key, String(p.initial)); return p; };

    // ---- a entrada única de dados: respostas antigas nunca sobrescrevem as novas
    function update(next, token = ++seq) {
      if (token < seq) return;
      view = next;
      const found = (next.readiness || []).find(r => r.productId === cfg.productId);
      if (found) report = {...found, issues: found.issues || []};
      prog();
      renderStatus();
      cfg.editor()?.render();
      if (isOpen) renderDrawer();
    }
    function say(text) {
      toast = text; clearTimeout(timer);
      toastNode?.remove();
      toastNode = el('div', {className: 'pr-toast', role: 'status', textContent: text});
      document.body.append(toastNode);
      timer = setTimeout(() => { toastNode?.remove(); toastNode = null; }, 2600);
    }

    // ---- o cartão de status
    function renderStatus() {
      const p = prog(), n = mine().length;
      const extra = report.issues.filter(i => i.severity !== 'BLOCKING').length;
      cfg.host.replaceChildren(el('div', {className: 'sc', dataset: {state: n ? 'configuring' : 'ready'}},
        el('div', {className: 'sc-ico', ariaHidden: 'true', textContent: n ? '◷' : '✓'}),
        el('div', {className: 'sc-body'},
          el('strong', {className: 'sc-title', textContent: n ? 'Preparando para publicar' : 'Pronto para publicar'}),
          el('div', {className: 'muted', role: 'status', textContent: n ? `${plural(n, 'pendência', 'pendências')} · ${plural(p.done, 'resolvida', 'resolvidas')}` : 'Todas as verificações concluídas'}),
          el('div', {className: 'sc-bar', role: 'progressbar', ariaLabel: 'Pendências iniciais resolvidas', ariaValueMin: '0', ariaValueMax: '100', ariaValueNow: String(p.pct)},
            el('span', {style: `width:${p.pct}%`})),
          el('div', {className: 'muted', textContent: `${p.pct}% das pendências iniciais resolvidas${n === 0 && extra ? ` · ${plural(extra, 'aviso ou sugestão', 'avisos e sugestões')}` : ''}`})),
        el('button', {type: 'button', id: 'ri-review', textContent: n ? 'Revisar pendências' : 'Ver verificações', onclick: e => open({from: e.currentTarget})})));
    }

    // ---- a lista por grupo (a aba "Etapas e opções" a pede)
    function groupList() {
      const rows = Pendencias.groups(type(), report.issues);
      return el('section', {className: 'gl', ariaLabel: 'Grupos do produto'}, ...rows.map(r => el('div', {className: 'gl-row'},
        el('div', {className: 'gl-ico', ariaHidden: 'true', textContent: r.icon}),
        el('div', {className: 'gl-name'}, el('strong', {textContent: r.name}),
          el('div', {className: 'muted', textContent: r.options === null ? 'Configuração do produto' : plural(r.options, 'opção disponível', 'opções disponíveis')})),
        r.count ? el('span', {className: 'count', textContent: plural(r.count, 'pendência', 'pendências')}) : el('span', {className: 'okmark', textContent: '✓ Completo'}),
        el('button', {type: 'button', className: 'link', textContent: '›', ariaLabel: `Revisar ${r.name}`, onclick: e => open({group: r.key, from: e.currentTarget})}))));
    }
    const issuesFor = (attrId, optionId) => mine().filter(i => i.attrId === attrId && (optionId === undefined || i.optionId === optionId));

    // ---- salvar: muda o rascunho, o servidor julga de novo, a tela segue a resposta dele
    async function commit(change, undo, done) {
      busy = true; error = '';
      renderDrawer();
      const token = ++seq, before = mine().length;
      try {
        change();
        const next = await cfg.persist();
        update(next, token);
        const after = mine().length;
        say(done ? done(before - after) : `${plural(Math.max(0, before - after), 'pendência resolvida', 'pendências resolvidas')}.`);
      } catch (e) {
        undo();
        error = e.status === 409 ? 'O catálogo mudou em outra tela. Recarregue a página: nada foi alterado aqui.' : `Não foi possível salvar. Nada foi alterado. ${e.message || ''}`.trim();
      } finally {
        busy = false;
        cfg.editor()?.render();
        renderDrawer();
      }
    }
    function save() {
      const edits = [];
      for (const i of Pendencias.select(report.issues, {group, filter})) {
        const o = optionOf(i);
        if (!o) continue;
        if (Pendencias.kindOf(i) === 'price' && staged.price.has(i.id)) edits.push({o, price: staged.price.get(i.id)});
        const al = staged.allergen.get(i.id);
        if (Pendencias.kindOf(i) === 'allergen' && al?.sure) edits.push({o, allergen: al});
      }
      if (!edits.length) { say('Nenhuma alteração válida para salvar.'); return; }
      const snap = edits.map(e => ({o: e.o, price: e.o.priceCents, c: e.o.contains, m: e.o.mayContain, r: e.o.allergensReviewed}));
      commit(() => edits.forEach(e => {
        if (e.price !== undefined) e.o.priceCents = e.price;
        if (e.allergen) { e.o.contains = Object.keys(e.allergen.sel).filter(k => e.allergen.sel[k] === 'has'); e.o.mayContain = Object.keys(e.allergen.sel).filter(k => e.allergen.sel[k] === 'may'); e.o.allergensReviewed = true; }
      }), () => snap.forEach(s => { s.o.priceCents = s.price; s.o.contains = s.c; s.o.mayContain = s.m; s.o.allergensReviewed = s.r; }),
      n => { staged.price.clear(); staged.allergen.clear(); selected.clear(); return `${plural(Math.max(0, n), 'pendência resolvida', 'pendências resolvidas')}.`; });
    }
    function saveOrigin() {
      const t = type(), choice = staged.origin;
      if (!choice) { say('Selecione uma regra.'); return; }
      if (choice === 'options') { filter = 'price'; say('Defina o preço de cada opção abaixo.'); renderDrawer(); return; }
      if (choice === 'base' && staged.originCents == null) { say('Informe o preço base.'); return; }
      const before = {base: t.baseCents, kg: t.basePerKgCents, ask: t.priceOnRequest};
      commit(() => {
        if (choice === 'ask') { t.priceOnRequest = true; t.baseCents = null; t.basePerKgCents = null; }
        else { t.priceOnRequest = false; t.baseCents = staged.originCents; }
      }, () => { t.baseCents = before.base; t.basePerKgCents = before.kg; t.priceOnRequest = before.ask; }, () => 'Regra salva.');
    }

    // ---- navegar até o campo, na aba certa, e poder voltar
    const tabFor = i => i.attrId ? 'etapas' : i.category === 'rules' ? 'regras' : i.category === 'pricing' ? 'precos' : 'produto';
    function go(issue) {
      const ok = cfg.editor()?.reveal({tab: tabFor(issue), attrId: issue.attrId, optionId: issue.optionId, section: issue.category === 'rules' ? 'regras' : issue.category === 'pricing' ? 'preço' : 'produto', price: issue.resolution === 'price', allergens: issue.resolution === 'allergen'});
      if (!ok) { error = 'Não consegui localizar este item na tela.'; renderDrawer(); return; }
      close(false);
      ret?.remove();
      ret = el('button', {type: 'button', className: 'pi-chip-return', textContent: `‹ Voltar às pendências (${mine().length})`, onclick: () => { ret.remove(); ret = null; open({group}); }});
      document.body.append(ret);
    }

    // ---- o painel
    function row(i) {
      const kind = Pendencias.kindOf(i), o = optionOf(i), gname = Pendencias.nameOfGroup(type(), Pendencias.groupKey(i));
      const name = o?.name || i.message;
      if (kind === 'price' && o) {
        const input = el('input', {className: 'dw-price', placeholder: 'R$ 0,00', ariaLabel: `Preço de ${o.name}`});
        Dinheiro.attach(input, cents => { staged.price.set(i.id, cents); });
        if (staged.price.has(i.id)) input.value = Dinheiro.format(staged.price.get(i.id));
        return el('div', {className: 'dw-row'},
          el('input', {type: 'checkbox', ariaLabel: `Selecionar ${o.name}`, checked: selected.has(i.id), onchange: e => { e.target.checked ? selected.add(i.id) : selected.delete(i.id); renderDrawer(); }}),
          el('div', {className: 'grow'}, el('strong', {textContent: o.name}), el('div', {className: 'muted', textContent: `${gname} · Definir preço`})), input);
      }
      if (kind === 'allergen' && o) {
        const open = expanded.has(i.id);
        const st = staged.allergen.get(i.id) || {sel: Object.fromEntries(Object.keys(cfg.allergens || {}).map(k => [k, (o.contains || []).includes(k) ? 'has' : (o.mayContain || []).includes(k) ? 'may' : ''])), sure: false};
        const box = el('div', {className: 'dw-row dw-col'},
          el('div', {className: 'dw-line'}, el('div', {className: 'grow'}, el('strong', {textContent: o.name}), el('div', {className: 'muted', textContent: `${gname} · Revisar alergênicos`})),
            el('button', {type: 'button', ariaExpanded: String(open), ariaLabel: `${open ? 'Ocultar' : 'Ver'} alergênicos de ${o.name}`, textContent: open ? 'Ocultar' : 'Ver alergênicos', onclick: () => { open ? expanded.delete(i.id) : expanded.add(i.id); renderDrawer(); }}),
            st.sure ? el('span', {className: 'okmark', textContent: '✓ Conferido'}) : null));
        if (open) {
          box.append(el('div', {className: 'dw-editor'},
            el('p', {className: 'muted', textContent: 'Um campo vazio não significa “sem alergênicos”: só a sua revisão diz isso. Use “Pode conter” quando houver risco de contaminação cruzada.'}),
            el('div', {className: 'dw-allergens'}, ...Object.entries(cfg.allergens || {}).map(([k, label]) => {
              const s = el('select', {ariaLabel: `${label} em ${o.name}`}, el('option', {value: '', textContent: 'Não contém'}), el('option', {value: 'may', textContent: 'Pode conter'}), el('option', {value: 'has', textContent: 'Contém'}));
              s.value = st.sel[k] || '';
              s.onchange = () => { st.sel[k] = s.value; st.sure = false; staged.allergen.set(i.id, st); };
              return el('label', {}, label, s);
            })),
            el('label', {className: 'dw-check'}, el('input', {type: 'checkbox', checked: st.sure, onchange: e => { st.sure = e.target.checked; staged.allergen.set(i.id, st); renderDrawer(); }}), 'Revisei a composição desta opção e a informação está correta.')));
        }
        return box;
      }
      return el('div', {className: 'dw-row'}, el('div', {className: 'grow'}, el('strong', {textContent: name}), el('div', {className: 'muted', textContent: `${gname} · ${i.message}`})),
        el('button', {type: 'button', textContent: 'Abrir', ariaLabel: `Abrir no editor: ${gname}, ${i.message}`, onclick: () => go(i)}));
    }
    function renderDrawer(focusClose) {
      if (!isOpen) return;
      const all = mine(), list = Pendencias.select(report.issues, {group, filter}), c = Pendencias.counts(report.issues, group), p = prog();
      const prices = list.filter(i => Pendencias.kindOf(i) === 'price'), allergens = list.filter(i => Pendencias.kindOf(i) === 'allergen');
      const tabbables = () => [...drawer.querySelectorAll('button,input,select,a[href]')].filter(n => !n.disabled);
      const at = drawer.contains(document.activeElement) ? tabbables().indexOf(document.activeElement) : -1;
      const scroll = drawer.querySelector('.dw-body')?.scrollTop || 0;
      const title = group ? Pendencias.nameOfGroup(type(), group) : all.length ? 'Pendências de publicação' : 'Verificações do produto';

      const origin = Pendencias.select(report.issues, {group}).some(i => Pendencias.kindOf(i) === 'origin') ? el('div', {className: 'dw-editor'},
        el('strong', {textContent: 'Defina a origem do preço'}), el('p', {className: 'muted', textContent: 'Escolha como o valor será calculado.'}),
        (() => { const s = el('select', {id: 'origin', ariaLabel: 'Origem do preço'}, el('option', {value: '', textContent: 'Selecione'}), el('option', {value: 'base', textContent: 'Preço base + adicionais'}),
          el('option', {value: 'options', textContent: 'Preço definido nas opções'}), el('option', {value: 'ask', textContent: 'Valor combinado com cada cliente'}));
          s.value = staged.origin; s.onchange = () => { staged.origin = s.value; renderDrawer(); }; return s; })(),
        staged.origin === 'base' ? (() => { const i = el('input', {placeholder: 'R$ 0,00', ariaLabel: 'Preço base, em reais', className: 'dw-price'}); Dinheiro.attach(i, v => { staged.originCents = v; }); if (staged.originCents != null) i.value = Dinheiro.format(staged.originCents); return el('div', {className: 'dw-line'}, i); })() : null,
        el('button', {type: 'button', id: 'save-origin', disabled: busy, textContent: 'Salvar regra', onclick: saveOrigin})) : null;

      const bulk = prices.length ? el('div', {className: 'dw-editor'},
        el('strong', {textContent: 'Editar preços em massa'}), el('p', {className: 'muted', textContent: 'Selecione opções com o mesmo preço.'}),
        el('label', {className: 'dw-check'}, el('input', {type: 'checkbox', id: 'allcheck', checked: prices.every(i => selected.has(i.id)), onchange: e => { selected.clear(); if (e.target.checked) prices.forEach(i => selected.add(i.id)); renderDrawer(); }}), 'Selecionar todos os preços visíveis'),
        el('div', {className: 'dw-line'}, (() => { const i = el('input', {id: 'bulk', placeholder: 'R$ 0,00', ariaLabel: 'Valor para aplicar, em reais'}); Dinheiro.attach(i, v => { staged.bulk = v; }); if (staged.bulk != null) i.value = Dinheiro.format(staged.bulk); return i; })(),
          el('button', {type: 'button', id: 'apply', textContent: `Aplicar (${selected.size})`, onclick: () => {
            if (staged.bulk == null || !selected.size) { say('Selecione opções e informe um preço.'); return; }
            selected.forEach(id => staged.price.set(id, staged.bulk)); say('Preços preenchidos. Salve para concluir.'); renderDrawer();
          }}))) : null;

      const allBar = allergens.length ? el('div', {className: 'dw-editor'},
        confirmAll ? [el('p', {role: 'alert', textContent: `O cliente confia nesta informação. Confirme que você revisou os alergênicos de ${plural(allergens.length, 'opção', 'opções')} antes de marcar.`}),
          el('div', {className: 'dw-line'}, el('button', {type: 'button', className: 'primary', id: 'confirm-all', textContent: 'Confirmo a revisão', onclick: () => {
            allergens.forEach(i => { const o = optionOf(i); if (o) staged.allergen.set(i.id, {sure: true, sel: Object.fromEntries(Object.keys(cfg.allergens || {}).map(k => [k, (o.contains || []).includes(k) ? 'has' : (o.mayContain || []).includes(k) ? 'may' : ''])) }); });
            confirmAll = false; say('Marcados como conferidos. Salve para concluir.'); renderDrawer();
          }}), el('button', {type: 'button', textContent: 'Cancelar', onclick: () => { confirmAll = false; renderDrawer(); }}))]
          : el('button', {type: 'button', id: 'mark-all', textContent: 'Marcar todos os alergênicos como conferidos', onclick: () => { confirmAll = true; renderDrawer(); }})) : null;

      const body = el('div', {className: 'dw-body'},
        group ? el('button', {type: 'button', className: 'link', id: 'back', textContent: '‹ Todas as pendências', onclick: () => { group = null; selected.clear(); renderDrawer(true); }}) : null,
        all.length ? el('div', {className: 'filters', role: 'group', ariaLabel: 'Filtros'}, ...Object.entries(FILTER_NAMES).map(([k, l]) =>
          el('button', {type: 'button', className: filter === k ? 'sel' : '', ariaPressed: String(filter === k), textContent: k === 'all' ? l : `${l} ${c[k]}`, onclick: () => { filter = k; selected.clear(); renderDrawer(); }}))) : null,
        error ? el('p', {className: 'message error', role: 'alert', textContent: error}) : null,
        origin, bulk, allBar,
        ...list.filter(i => Pendencias.kindOf(i) !== 'origin').map(row),
        !list.length ? (all.length ? el('p', {className: 'okmark dw-empty', textContent: '✓ Nenhuma pendência neste grupo.'})
          : el('div', {className: 'dw-empty'}, el('p', {className: 'okmark', textContent: `✓ ${report.passed} de ${report.total} verificações concluídas.`}),
            ...report.issues.map(i => el('p', {className: 'muted', textContent: i.message})))) : null);

      drawer.setAttribute('aria-busy', String(busy));
      drawer.replaceChildren(
        el('div', {className: 'dw-head'}, el('div', {className: 'dw-top'}, el('h2', {id: 'dw-title', className: 'grow', textContent: title}),
          el('button', {type: 'button', id: 'close', ariaLabel: 'Fechar', textContent: '×', onclick: () => close()})),
          el('div', {className: 'muted', textContent: all.length ? `${plural(all.length, 'pendência restante', 'pendências restantes')} no produto` : 'Nenhuma pendência no produto'}),
          el('div', {className: 'sc-bar', role: 'progressbar', ariaLabel: 'Pendências resolvidas', ariaValueMin: '0', ariaValueMax: '100', ariaValueNow: String(p.pct)}, el('span', {style: `width:${p.pct}%`}))),
        body,
        el('div', {className: 'dw-foot'}, el('button', {type: 'button', className: 'primary', id: 'save', disabled: busy, textContent: busy ? 'Salvando…' : 'Salvar alterações', onclick: save}),
          el('a', {className: 'button', href: cfg.publishHref, textContent: 'Ir para publicar'})));
      drawer.querySelector('.dw-body').scrollTop = focusClose ? 0 : scroll;
      if (focusClose) drawer.querySelector('#close').focus({preventScroll: true});
      else if (at >= 0) tabbables()[Math.min(at, tabbables().length - 1)]?.focus({preventScroll: true});
    }
    const onKey = e => {
      if (!isOpen) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key === 'Tab') { // aria-modal: o foco fica dentro do painel
        const f = [...drawer.querySelectorAll('button,input,select,a[href]')].filter(n => !n.disabled && n.offsetParent !== null);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
      }
    };
    function open({group: g = null, from = null} = {}) {
      opener = from || (document.activeElement instanceof HTMLElement ? document.activeElement : null);
      group = g; filter = 'all'; selected.clear(); confirmAll = false; error = '';
      ret?.remove(); ret = null;
      if (!drawer) {
        overlay = el('div', {className: 'dw-overlay', onclick: () => close()});
        drawer = el('section', {className: 'dw', role: 'dialog', ariaModal: 'true'});
        drawer.setAttribute('aria-labelledby', 'dw-title');
        document.body.append(overlay, drawer);
      }
      overlay.hidden = drawer.hidden = false;
      drawer.classList.toggle('still', calm());
      isOpen = true;
      document.addEventListener('keydown', onKey);
      renderDrawer(true);
    }
    function close(restore = true) {
      isOpen = false;
      document.removeEventListener('keydown', onKey);
      if (drawer) { drawer.hidden = true; overlay.hidden = true; }
      if (restore && opener?.isConnected) opener.focus();
    }
    /** O botão Publicar do cabeçalho: com pendência abre o painel; sem, segue para o fluxo de publicar. */
    function publish(from) {
      if (mine().length) { open({from}); return; }
      location.assign(cfg.publishHref);
    }
    return {update, open, close, publish, groupList, issuesFor, openIssue: id => { const i = report.issues.find(x => x.id === id); open({group: i ? Pendencias.groupKey(i) : null}); }, report: () => report};
  }

  return {center, ReadinessProgress, ContextualIssueIndicator};
})();
