'use strict';
// Gestão comercial (decision 0051): contracts, renewals and adjustments, groups and the commercial settings.
// Uses the helpers of admin.js. Nothing here accepts anything for a shop.
(() => {
  const CYCLE = {NONE: 'Sem cobrança', MONTHLY: 'Mensal', ANNUAL: 'Anual'};
  const STATE = {AWAITING: 'Aguardando aceite', ACTIVE: 'Ativo', SUSPENDED: 'Restrito', ENDED: 'Encerrado'};
  const REASON = {CONTRACTED: 'Contratação', MIGRATED: 'Migração', RENEWED: 'Renovação', ADJUSTED: 'Reajuste', UPGRADED: 'Upgrade',
    PLAN_CHANGED: 'Troca de plano', CANCELLED_TO_FREE: 'Cancelamento', NOT_RENEWED: 'Não renovado', CLOSED_FOR_DEBT: 'Encerrado por atraso', CHANGED_BY_PLATFORM: 'Alterado pela plataforma'};
  const KIND = {PRICE: 'Preço', VERSION: 'Versão', PLAN: 'Plano', UPGRADE: 'Upgrade', CANCEL: 'Cancelamento', NO_RENEW: 'Não renovar'};
  const CHANGE = {SCHEDULED: 'Programada', AWAITING_ACCEPTANCE: 'Aguardando aceite', AWAITING_PAYMENT: 'Aguardando pagamento', APPLIED: 'Aplicada', CANCELLED: 'Cancelada', NOT_APPLIED: 'Não aplicada'};
  const INVOICE = {OPEN: 'Em aberto', PAID: 'Paga', VOID: 'Anulada'};
  const price = (cents, cycle) => cents ? `${money(cents)}${cycle === 'ANNUAL' ? ' por ano' : ' por mês'}` : 'Grátis';
  const date = v => v ? dayOnly(v) : '—';
  const cell = (...children) => el('div', {}, ...children);
  const small = text => el('small', {textContent: text});
  const tabs = [...document.querySelectorAll('#contracts-tabs [role=tab]')];
  let tab = 'geral';

  function select(name) {
    tab = name;
    for (const b of tabs) b.setAttribute('aria-selected', String(b.dataset.tab === name));
    for (const p of document.querySelectorAll('#contracts-box [data-panel]')) p.hidden = p.dataset.panel !== name;
  }
  for (const b of tabs) b.onclick = guard(async () => { select(b.dataset.tab); await load(); });

  async function overview() {
    const data = await api('GET', '/commercial'), n = data.indicators;
    $('commercial-facts').replaceChildren(
      metric('Receita mensal recorrente', money(n.mrrCents), 'chart', 'anual conta 1/12'),
      metric('Projeção anual', money(data.arrCents), 'chart', 'projeção, não é caixa'),
      metric('Recebido em 30 dias', money(n.received30Cents), 'card'),
      metric('Cobranças em aberto', money(n.openCents), 'clock', `${money(n.overdueCents)} vencido`),
      metric('Contratos pagos', n.paying, 'store', `${n.free} gratuitos`),
      metric('Renovações em 30 dias', n.renewals30, 'clock'),
      metric('Aceites pendentes', n.pendingAcceptance, 'case', `${n.unsigned} contratos sem aceite`),
      metric('Upgrades em 30 dias', n.upgrades30, 'chart', `${n.downgrades30} downgrades, ${n.cancellations30} cancelamentos`));
    const s = data.settings, f = $('commercial-form').elements;
    for (const k of ['graceDays', 'closeAfterDays', 'noticeDays', 'protectionMonths', 'freePlan', 'pixKey', 'pixHolder']) f[k].value = s[k];
    for (const k of ['paidContracting', 'issueInvoices', 'restrictLate', 'disableExcess', 'choosePlanAtSignup']) f[k].checked = s[k];
    $('commercial-document').textContent = `Texto de aceite em uso: ${data.document.version}${data.document.legalReviewed ? '' : ' — MINUTA sem revisão jurídica'}.`;
    await receipts();
    return data;
  }

  // Proofs of Pix of charges still open: the shop already has the access, here it is checked (decision 0055).
  async function receipts() {
    const {receipts: list} = await api('GET', '/receipts');
    const SITUATION = {PENDING: 'A conferir', REFUSED: 'Problema avisado', BLOCKED: 'Bloqueado'};
    $('receipts-empty').hidden = list.length > 0;
    $('receipts-list').replaceChildren(...list.map(r => {
      const reason = el('input', {maxLength: 200, ariaLabel: `Motivo para ${r.shop}`, placeholder: 'Motivo, se houver problema'});
      const decide = (text, decision, done) => action(text, async () => {
        await api('POST', `/receipts/${r.id}/decision`, {decision, reason: reason.value});
        say(done);
        await overview();
      });
      return el('li', {className: 'shop'},
        el('div', {className: 'shop-main'}, el('strong', {textContent: r.shop}), small(`${r.plan} · ${money(r.amountCents)}`)),
        cell(tag(SITUATION[r.status], r.status === 'PENDING' ? '' : 'off'), small(Fuso.dateTime(r.sentAt)), r.reason ? small(r.reason) : null),
        cell(el('a', {href: `/api/v1/admin/receipts/${r.id}/file`, textContent: 'Baixar comprovante', download: ''}), reason),
        el('div', {className: 'row-actions'}, decide('Confirmar Pix', 'CONFIRM', 'Pagamento confirmado.'), decide('Avisar problema', 'WARN', 'A loja foi avisada.'),
          decide('Bloquear', 'BLOCK', 'Recursos pagos bloqueados.')));
    }));
  }

  // ---- contracts ----
  async function list() {
    const f = $('contract-filter').elements, q = new URLSearchParams();
    for (const k of ['q', 'status', 'due']) if (f[k].value) q.set(k, f[k].value);
    if (f.pending.checked) q.set('pending', '1');
    const {contracts} = await api('GET', `/contracts?${q}`);
    $('contracts-empty').hidden = contracts.length > 0;
    $('contracts-list').replaceChildren(...contracts.map(c => el('li', {className: 'shop'},
      el('div', {className: 'shop-main'}, el('strong', {textContent: c.shop}), small(c.company || '—')),
      cell(`${c.planName} v${c.version}`, small(CYCLE[c.cycle])), cell(price(c.priceCents, c.cycle), c.protectedUntil ? small(`protegido até ${date(c.protectedUntil)}`) : null),
      cell(c.endsOn ? `renova em ${date(c.endsOn)}` : 'sem término'),
      cell(tag(STATE[c.status], c.status === 'ACTIVE' ? '' : 'off'), small(c.accepted ? 'com aceite' : 'sem aceite'), c.openChanges ? small(`${c.openChanges} mudança(s) em aberto`) : null),
      el('div', {className: 'row-actions'}, el('button', {type: 'button', textContent: 'Ver contrato', ariaHasPopup: 'dialog', onclick: guard(() => open(c))})))));
  }

  const detailBox = el('div', {className: 'shop-more'});
  let detailWindow;
  const block = (title, items, empty = 'Nada registrado.') => [el('h3', {textContent: title}),
    items.length ? el('ul', {className: 'stat-list'}, ...items) : el('p', {className: 'hint', textContent: empty})];
  const line = (text, ...rest) => el('li', {}, el('span', {textContent: text}), ...rest);
  const action = (text, fn) => el('button', {type: 'button', textContent: text, onclick: guard(fn)});

  async function open(row) {
    detailWindow ??= document.body.appendChild(AdminShell.frame(detailBox, 'Contrato'));
    const path = `/shops/${row.shopId}/contract`, d = await api('GET', path), {groups} = await api('GET', '/commercial'), t = d.contract.term;
    const again = async message => { say(message); await open(row); await list(); };
    const benefit = el('form', {className: 'fields'});
    benefit.innerHTML = `<label>Benefício<select name="kind"><option value="PRICE_LOCK">Preservar o preço</option><option value="LIMITS">Manter os limites atuais</option></select></label>
      <label>Até (vazio: sem prazo)<input type="date" name="endsOn"></label><label>Motivo<input name="reason" required minlength="3" maxlength="300"></label><button>Conceder</button>`;
    benefit.onsubmit = guard(async () => {
      const f = benefit.elements;
      await api('POST', `${path}/benefits`, {kind: f.kind.value, reason: f.reason.value, endsOn: f.endsOn.value || null, limits: f.kind.value === 'LIMITS' ? t.limits : undefined});
      await again('Benefício concedido.');
    });
    const join = el('form', {className: 'fields'});
    if (groups.length) {
      join.append(el('label', {}, 'Grupo comercial', el('select', {name: 'group'}, ...groups.map(g => el('option', {value: g.id, textContent: g.name})))),
        el('button', {textContent: 'Incluir no grupo'}));
      join.onsubmit = guard(async () => { await api('POST', `/groups/${join.elements.group.value}/members`, {shopId: row.shopId}); await again('Incluído no grupo.'); });
    }
    detailBox.replaceChildren(
      el('p', {}, el('strong', {textContent: row.shop}), ` — ${t.planName} v${t.version}, ${price(t.priceCents, t.cycle)}. `, tag(STATE[d.contract.status], d.contract.status === 'ACTIVE' ? '' : 'off')),
      ...block('Mudanças programadas e propostas', d.changes.map(c => line(
        `${KIND[c.kind]}${c.priceCents !== undefined ? ` · ${price(c.priceCents, c.cycle)}` : ''} a partir de ${date(c.effectiveOn)} — ${CHANGE[c.status]}${c.result ? ` (${c.result})` : ''}`,
        c.origin === 'PLATFORM' && (c.status === 'SCHEDULED' || c.status === 'AWAITING_ACCEPTANCE') ? action('Cancelar', async () => {
          await api('DELETE', `${path}/changes/${c.id}`); await again('Mudança cancelada.');
        }) : null))),
      ...block('Vigências', d.terms.map(x => line(`${date(x.startsOn)} a ${date(x.closedOn || x.endsOn)} · ${x.planName} v${x.version} · ${price(x.priceCents, x.cycle)} · ${REASON[x.reason] || x.reason}`))),
      ...block('Cobranças', d.invoices.map(i => line(`${date(i.dueOn)} · ${money(i.amountCents)} · ${INVOICE[i.status]}`,
        i.status === 'OPEN' ? action('Registrar pagamento', async () => {
          await api('POST', `/invoices/${i.id}/paid`, {amountCents: i.amountCents, note: 'Registrado pelo administrador'}); await again('Pagamento registrado.');
        }) : null))),
      ...block('Benefícios', d.benefits.map(b => line(`${b.kind === 'PRICE_LOCK' ? 'Preço preservado' : 'Limites mantidos'} · ${b.endsOn ? `até ${date(b.endsOn)}` : 'sem prazo'} · ${b.reason}${b.revoked ? ' · revogado' : ''}`,
        b.revoked ? null : action('Revogar', async () => { await api('DELETE', `${path}/benefits/${b.id}`); await again('Benefício revogado.'); })))),
      benefit, join,
      ...block('Aceites', d.acceptances.map(a => line(`${Fuso.dateTime(a.at)} · ${a.email} · ${a.document}`)), 'Ninguém aceitou as condições ainda.'),
      ...block('Histórico', d.events.map(e => line(`${Fuso.dateTime(e.at)} · ${e.actor} · ${e.action}`))));
    AdminShell.openDialog(detailWindow);
  }

  // ---- adjustments ----
  const excluded = new Set(); // taken out by hand from the simulation on screen
  function request(program) {
    const f = $('adjust-form').elements, proposal = {kind: f.kind.value, needsAcceptance: f.needsAcceptance.checked, note: ''};
    const number = v => Number(v.replace(/\./g, '').replace(',', '.'));
    if (proposal.kind === 'PRICE') {
      const n = number(f.value.value);
      if (!Number.isFinite(n) || !f.value.value) throw new Error('Informe o valor do reajuste.');
      proposal[f.mode.value === 'percent' ? 'percentBasis' : 'priceCents'] = Math.round(n * 100);
    }
    if (proposal.kind === 'PLAN' || proposal.kind === 'VERSION') proposal.planCode = f.target.value;
    if (f.on.value) proposal.on = f.on.value;
    return {proposal, program, description: f.description.value,
      scope: {planCode: f.planCode.value, cycle: f.cycle.value, groupId: f.groupId.value, signedBefore: f.signedBefore.value,
        shopIds: f.shop.value ? [f.shop.value] : [], exclude: [...excluded]}};
  }
  function results(out, programmed) {
    $('adjust-result').hidden = false;
    $('adjust-summary').textContent = `${programmed ? 'Programado' : 'Simulação'}: ${out.eligible} contrato(s) entram, ${out.skipped} ficam de fora. `
      + `Receita mensal: ${money(out.mrrCents)} → ${money(out.mrrProposedCents)} (${money((out.mrrProposedCents - out.mrrCents) * 12)} por ano).`;
    $('adjust-effects').replaceChildren(...out.effects.map(e => line(
      `${e.shop} · ${e.planName}: ${price(e.currentCents, e.cycle)} → ${price(e.proposedCents, e.cycle)}`
      + (e.eligible ? ` em ${date(e.effectiveOn)}${e.needsAcceptance ? ', com aceite' : ''}` : ''),
      tag(e.eligible ? 'Entra' : 'Fora', e.eligible ? '' : 'off'), e.reason ? small(e.reason) : null,
      e.eligible && !programmed ? el('label', {className: 'check'}, el('input', {type: 'checkbox', checked: true, onchange: event => {
        if (event.target.checked) excluded.delete(e.shopId);
        else excluded.add(e.shopId);
      }}), `Incluir ${e.shop}`) : null,
      e.protectedUntil ? small(`protegido até ${date(e.protectedUntil)}`) : null)));
    $('adjust-program').hidden = programmed || !out.eligible;
  }
  $('adjust-form').onsubmit = guard(async () => { excluded.clear(); results(await api('POST', '/adjustments', request(false)), false); });
  // Only the fields of what is being changed show.
  function relevant() {
    const f = $('adjust-form').elements, kind = f.kind.value;
    for (const [field, shown] of [[f.mode, kind === 'PRICE'], [f.value, kind === 'PRICE'], [f.target, kind === 'PLAN' || kind === 'VERSION']]) field.closest('label').hidden = !shown;
  }
  $('adjust-form').oninput = () => { relevant(); $('adjust-result').hidden = true; }; // a changed form needs a new simulation
  relevant();
  $('adjust-program').onclick = guard(async () => {
    results(await api('POST', '/adjustments', request(true)), true);
    say('Mudança programada. Cada contrato é conferido de novo no dia em que ela valer.');
  });

  async function choices() {
    const [{plans}, data, {contracts}] = await Promise.all([api('GET', '/plans'), api('GET', '/commercial'), api('GET', '/contracts')]), f = $('adjust-form').elements;
    const keep = (select, options) => {
      const chosen = select.value;
      select.replaceChildren(...options.map(([value, textContent]) => el('option', {value, textContent})));
      if (options.some(o => o[0] === chosen)) select.value = chosen;
    };
    keep(f.shop, [['', 'Todas'], ...contracts.map(c => [c.shopId, c.shop])]);
    keep(f.planCode, [['', 'Todos'], ...plans.map(p => [p.code, p.latest.name])]);
    keep(f.target, plans.filter(p => p.open).map(p => [p.code, p.latest.name]));
    keep(f.groupId, [['', 'Todos'], ...data.groups.map(g => [g.id, g.name])]);
  }

  // ---- groups ----
  async function groups() {
    const data = await api('GET', '/commercial');
    $('groups-list').replaceChildren(...data.groups.map(g => {
      const grant = el('form', {className: 'fields'});
      grant.innerHTML = '<label>Motivo do benefício<input name="reason" required minlength="3" maxlength="300"></label><label>Até (vazio: sem prazo)<input type="date" name="endsOn"></label><button>Preservar o preço do grupo</button>';
      grant.onsubmit = guard(async () => {
        const r = await api('POST', `/groups/${g.id}/benefits`, {kind: 'PRICE_LOCK', reason: grant.elements.reason.value, endsOn: grant.elements.endsOn.value || null});
        say(`Benefício concedido a ${r.granted} contrato(s). Sair do grupo não o retira.`);
        grant.reset();
      });
      return el('li', {className: 'card'}, el('h3', {textContent: g.name}), el('p', {className: 'hint', textContent: `${g.members} contrato(s)${g.note ? ` · ${g.note}` : ''}`}), grant);
    }));
    $('groups-empty').hidden = data.groups.length > 0;
  }
  $('group-form').onsubmit = guard(async e => {
    await api('POST', '/groups', {name: e.target.elements.name.value, note: e.target.elements.note.value});
    e.target.reset();
    say('Grupo criado. Inclua contratos pela janela de cada um.');
    await groups();
  });

  $('commercial-form').onsubmit = guard(async e => {
    const f = e.target.elements;
    await api('PUT', '/commercial/settings', {...Object.fromEntries(['graceDays', 'closeAfterDays', 'noticeDays', 'protectionMonths'].map(k => [k, Number(f[k].value)])),
      freePlan: f.freePlan.value, pixKey: f.pixKey.value.trim(), pixHolder: f.pixHolder.value.trim(), ...Object.fromEntries(['paidContracting', 'issueInvoices', 'restrictLate', 'disableExcess', 'choosePlanAtSignup'].map(k => [k, f[k].checked]))});
    say('Configurações comerciais salvas.');
  });
  $('contract-filter').onsubmit = guard(list);

  async function load() {
    if (tab === 'geral' || tab === 'ajustes-comerciais') await overview();
    if (tab === 'contratos') await list();
    if (tab === 'reajustes') await choices();
    if (tab === 'grupos') await groups();
  }
  select(tab);
  globalThis.loadContracts = load;
  addEventListener('hashchange', guard(async () => { if (AdminShell.current() === 'contratos') await load(); }));
})();
