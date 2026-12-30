'use strict';
// The trust and safety center. The server checks the role of each call; hiding a button is only courtesy.
const $ = id => document.getElementById(id);
function say(text, error) {
  $('message').textContent = text;
  $('message').classList.toggle('error', !!error);
  if (text) { AdminShell.place(); $('message').scrollIntoView({block: 'nearest'}); }
}
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(c => c !== null && c !== undefined && c !== false));
  return node;
}
async function api(method, path, body) {
  const res = await fetch('/api/v1/admin/trust' + path, {method, headers: body ? {'Content-Type': 'application/json'} : {}, body: body && JSON.stringify(body)});
  const data = res.status === 204 ? null : await res.json();
  if (res.status === 401) location.assign('/admin');
  if (!res.ok) throw new Error(data.errors?.[0]?.message || data.title);
  return data;
}
const guard = fn => async event => {
  event?.preventDefault();
  say('');
  try { await fn(event); } catch (e) { say(e.message, true); }
};

const KINDS = {PUBLICATION: 'Publicação', REVIEW: 'Avaliação', COMPLAINT: 'Denúncia', RISK: 'Risco', ACCOUNT_COMPROMISE: 'Conta invadida', CONTEST: 'Contestação da loja'};
const STATUS = {OPEN: 'Aberto', IN_REVIEW: 'Em análise', WAITING: 'Aguardando informação', RESOLVED: 'Resolvido', DISMISSED: 'Arquivado', CONTESTED: 'Contestado'};
const MOVES = {OPEN: ['IN_REVIEW', 'WAITING', 'RESOLVED', 'DISMISSED'], IN_REVIEW: ['OPEN', 'WAITING', 'RESOLVED', 'DISMISSED'], WAITING: ['IN_REVIEW', 'RESOLVED', 'DISMISSED'],
  RESOLVED: ['CONTESTED'], DISMISSED: ['CONTESTED'], CONTESTED: ['IN_REVIEW', 'RESOLVED', 'DISMISSED']};
const BANDS = {NORMAL: 'Normal', MONITORAR: 'Monitorar', REVISAR: 'Revisar', PRIORIDADE: 'Prioridade', '': 'Sem avaliação'};
const PROFILES = {NOVA: 'Nova', EM_EVOLUCAO: 'Em evolução', CONSOLIDADA: 'Consolidada', HISTORICO_LIMITADO: 'Histórico limitado'};
const SHOPS = {PUBLISHED: 'Publicadas', PRIVATE: 'Privadas', BLOCKED: 'Fora do ar', SUSPENDED: 'Suspensas'};
const COMPLAINTS = {NAO_ENTREGOU: 'Não entregou', PRODUTO_DIFERENTE: 'Entregou diferente do combinado', COBRANCA: 'Problema com cobrança', LOJA_FALSA: 'A loja parece falsa', DADOS_PESSOAIS: 'Uso indevido de dados', SEGURANCA_ALIMENTAR: 'Segurança alimentar', OUTRO: 'Outro motivo'};
const PUBLISHED = {PUBLISHED: 'Publicada', PENDING: 'Em moderação', HIDDEN: 'Ocultada', REJECTED: 'Recusada'};
const when = iso => Fuso.dateTime(iso, {dateStyle: 'short', timeStyle: 'short'});
let role = 'VIEWER';
const can = min => ({VIEWER: 1, ANALYST: 2, ADMIN: 3}[role] >= {VIEWER: 1, ANALYST: 2, ADMIN: 3}[min]);
const cell = (label, value) => el('li', {}, el('small', {textContent: label}), el('strong', {textContent: String(value)}));
const stat = (label, value) => el('li', {}, el('span', {textContent: label}), el('strong', {textContent: String(value)}));
const badge = (text, off) => el('span', {className: off ? 'badge off' : 'badge', textContent: text});

async function overview() {
  const d = await api('GET', '/dashboard');
  role = d.role;
  $('mode').textContent = `Seu perfil: ${{ADMIN: 'administrador', ANALYST: 'analista', VIEWER: 'leitura'}[role]}. ` + (d.mode === 'shadow'
    ? 'Modo sombra: a pontuação é registrada, mas não segura publicação nem bloqueia ninguém.'
    : 'Modo análise: pontuação alta envia o pedido de publicação para uma pessoa conferir. Nada é bloqueado sozinho.');
  const fill = (id, names, values, row = stat) => $(id).replaceChildren(...Object.entries(names).map(([k, label]) => row(label, values[k] || 0)));
  const icons = {PUBLISHED: 'store', PRIVATE: 'case', BLOCKED: 'alert', SUSPENDED: 'shield'};
  $('n-shops').replaceChildren(...Object.entries(SHOPS).map(([k, label]) => {
    const item = cell(label, d.shops[k] || 0), mark = el('span', {className: 'mark', ariaHidden: 'true'});
    mark.innerHTML = AdminShell.icon(icons[k]);
    item.prepend(mark);
    return item;
  }));
  const rated = Math.max(1, Object.values(d.bands).reduce((a, n) => a + n, 0));
  fill('n-bands', {NORMAL: 'Normal', MONITORAR: 'Monitorar', REVISAR: 'Revisar', PRIORIDADE: 'Prioridade'}, d.bands, (label, n) => {
    const item = stat(label, n), bar = el('progress', {max: rated, value: n, ariaLabel: `${label}: ${n}`});
    item.append(bar);
    return item;
  });
  fill('n-cases', KINDS, d.openCases);
  fill('n-kind', {PF: 'Pessoa física', PJ: 'Pessoa jurídica', '-': 'Não informado'}, d.casesByShopKind);
  $('n-work').replaceChildren(stat('Urgentes abertos', d.urgent), stat('Resolvidos', d.closed30.RESOLVED || 0), stat('Arquivados', d.closed30.DISMISSED || 0),
    stat('Horas até fechar (média)', d.hoursToClose.toFixed(1).replace('.', ',')), stat('Eventos na fila', d.eventsWaiting), stat('Eventos com falha', d.eventsFailed));
  $('n-trend').replaceChildren(...d.trend.map(w => el('tr', {}, el('th', {scope: 'row', textContent: w.week.split('-').reverse().join('/')}),
    ...[w.opened, w.confirmed, w.dismissed].map(v => el('td', {textContent: String(v)})))));
}

// ---- cases ----
function caseItem(c) {
  const box = el('li', {className: 'shop'},
    el('div', {className: 'shop-main'}, el('strong', {textContent: c.reason}),
      el('small', {textContent: `${c.shop} · ${KINDS[c.kind] || c.kind} · prioridade ${c.priority} · ${when(c.updatedAt)}${c.assignee ? ` · com ${c.assignee}` : ''}`})),
    badge(STATUS[c.status], c.status === 'RESOLVED' || c.status === 'DISMISSED'),
    el('button', {type: 'button', textContent: 'Ver a loja', onclick: guard(() => openShop(c.tenantId))}));
  const more = el('details', {className: 'shop-more'}, el('summary', {textContent: 'Histórico e ações'}),
    el('ul', {className: 'plain'}, ...c.notes.map(n => el('li', {textContent: `${when(n.at)}: ${n.text}`}))));
  if (can('ANALYST')) {
    const to = el('select', {}, el('option', {value: '', textContent: 'Manter a situação'}), ...MOVES[c.status].map(s => el('option', {value: s, textContent: STATUS[s]})));
    const note = el('input', {maxLength: 500});
    const mine = el('input', {type: 'checkbox'});
    const priority = el('select', {}, ...[[0, 'Manter'], [1, '1 (urgente)'], [2, '2'], [3, '3']].map(([value, textContent]) => el('option', {value, textContent})));
    more.append(el('form', {className: 'sub-form', onsubmit: guard(async () => {
      await api('PUT', `/cases/${c.id}`, {version: c.version, status: to.value, note: note.value, mine: mine.checked, priority: Number(priority.value)});
      await loadCases();
      say('Caso atualizado.');
    })}, el('label', {}, 'Nova situação', to), el('label', {}, 'Anotação (obrigatória para fechar)', note), el('label', {}, 'Prioridade', priority), el('label', {className: 'check'}, mine, 'Ficar responsável'), el('button', {textContent: 'Salvar'})));
  }
  box.append(more);
  return box;
}
async function loadCases() {
  const list = await api('GET', `/cases?${new URLSearchParams({status: $('case-status').value, kind: $('case-kind').value})}`);
  $('case-list').replaceChildren(...(list.length ? list.map(caseItem) : [el('li', {textContent: 'Nenhum caso aqui.'})]));
}

// ---- shops ----
let page = 0;
async function loadShops(reset) {
  if (reset) page = 0;
  const d = await api('GET', `/shops?${new URLSearchParams({q: $('shop-q').value, band: $('shop-band').value, state: $('shop-state').value, kind: $('shop-kind').value, sort: $('shop-sort').value, page})}`);
  const items = d.shops.map(s => el('li', {className: 'shop'},
    el('div', {className: 'shop-main'}, el('strong', {textContent: s.name}),
      el('small', {textContent: `/${s.slug} · ${s.blocked ? 'fora do ar' : s.published ? 'publicada' : 'privada'} · ${s.kind || 'tipo não informado'} · desde ${Fuso.date(s.createdAt)}${s.registryStatus ? ` · CNPJ ${s.registryStatus}` : ''}`}),
      el('small', {textContent: `${s.assessedAt ? `confiança ${s.trust}, risco ${s.risk} (em ${when(s.assessedAt)})` : 'sem avaliação'} · ${s.deliveries} entrega(s) confirmada(s) · ${s.complaints} denúncia(s) aberta(s)${s.openCases ? ` · ${s.openCases} caso(s): ${s.reason}` : ''}`}),
      s.lastEvent ? el('small', {textContent: `Último evento: ${s.lastEvent}, ${when(s.lastEventAt)}`}) : null),
    badge(BANDS[s.band], !s.band || s.band === 'NORMAL'),
    el('button', {type: 'button', textContent: 'Abrir', 'ariaLabel': `Abrir ${s.name}`, onclick: guard(() => openShop(s.id))})));
  if (reset) $('shop-list').replaceChildren(...(items.length ? items : [el('li', {textContent: 'Nenhuma loja.'})]));
  else $('shop-list').append(...items);
  $('shop-more').hidden = !d.more;
}

const signals = (title, list) => [el('h4', {textContent: title}), el('ul', {className: 'plain'},
  ...(list.length ? list.map(s => el('li', {textContent: `${s.points > 0 ? '+' : ''}${s.points} · ${s.reason} (${s.id})`})) : [el('li', {textContent: 'Nenhum.'})]))];
function assessment(a) {
  if (!a) return [el('p', {textContent: 'Ainda não avaliada.'})];
  return [el('ul', {className: 'facts'}, cell('Confiança', a.trust), cell('Risco', a.risk), cell('Faixa', BANDS[a.band]), cell('Perfil', PROFILES[a.profile] || a.profile), cell('Amostra', a.sample)),
    el('p', {textContent: `Sugestão: ${a.suggested}`}),
    ...(a.alerts?.length ? [el('ul', {className: 'plain'}, ...a.alerts.map(t => el('li', {textContent: `Alerta: ${t}`})))] : []),
    ...signals('Sinais de confiança', a.trustSignals || []), ...signals('Sinais de atenção', a.riskSignals || []),
    ...(a.missing?.length ? [el('p', {className: 'hint', textContent: `Não sabemos: ${a.missing.join(', ')}.`})] : [])];
}

async function openShop(id) {
  select('shops');
  const d = await api('GET', `/shops/${id}`);
  const s = d.shop, box = $('shop-detail'), again = () => openShop(id);
  box.replaceChildren(el('h3', {textContent: s.name}),
    el('p', {}, badge(s.blocked ? 'Fora do ar' : s.published ? 'Publicada' : 'Privada', s.blocked || !s.published),
      ` /${s.slug} · ${s.kind === 'PJ' ? 'Pessoa jurídica' : s.kind === 'PF' ? 'Pessoa física' : 'Tipo não informado'}${d.blockedReason ? ` · motivo: ${d.blockedReason}` : ''}`));

  if (can('ADMIN')) {
    const action = el('select', {}, ...[...(s.blocked ? [['unblock', 'Liberar (voltar ao ar)']] : s.published ? [['unpublish', 'Despublicar'], ['block', 'Tirar do ar']] : [['approve', 'Aprovar e publicar'], ['block', 'Tirar do ar']]), ['request_verification', 'Pedir que a loja confira algo'], ['confirm_identity', 'Registrar identidade comprovada'], ...(s.kind === 'PJ' ? [['confirm_representation', 'Registrar representação comprovada']] : [])]
      .map(([value, textContent]) => el('option', {value, textContent})));
    const reason = el('input', {maxLength: 300, required: true});
    box.append(el('form', {className: 'sub-form', onsubmit: guard(async () => {
      await api('POST', `/shops/${id}/publication`, {action: action.value, reason: reason.value});
      await again();
      say('Decisão registrada.');
    })}, el('label', {}, 'Decisão sobre a publicação', action), el('label', {}, 'Motivo (fica na auditoria)', reason), el('button', {textContent: 'Aplicar'})));
  }
  if (can('ADMIN')) {
    const why = el('input', {maxLength: 300, required: true});
    box.append(el('details', {}, el('summary', {textContent: 'Conta possivelmente invadida'}),
      el('form', {className: 'sub-form', onsubmit: guard(async () => {
        await api('POST', `/shops/${id}/sessions/revoke`, {reason: why.value});
        await again();
        say('Todos os acessos da loja foram encerrados.');
      })}, el('label', {}, 'Motivo do encerramento', why), el('button', {textContent: 'Encerrar os acessos da loja'}))));
  }
  box.append(el('p', {className: 'hint', textContent: `Responsável: e-mail ${d.owner.emailConfirmed ? 'confirmado' : 'não confirmado'}, celular ${d.owner.phoneConfirmed ? 'confirmado' : 'não confirmado'}, CPF ${d.owner.cpfGiven ? 'informado (não exibido)' : 'não informado'}${d.owner.termsVersion ? `, termos de ${d.owner.termsVersion}` : ''}.${d.reviewNote ? ` Pedido de conferência: ${d.reviewNote}` : ''}`}));
  if (can('ANALYST')) box.append(el('button', {type: 'button', textContent: 'Reavaliar agora', onclick: guard(async () => { await api('POST', `/shops/${id}/reassess`); await again(); say('Avaliação atualizada.'); })}));

  box.append(el('h3', {textContent: 'Avaliação explicada'}), ...assessment(d.assessment),
    el('h3', {textContent: 'Movimento'}),
    el('div', {className: 'table-scroll', role: 'region', ariaLabel: 'Movimento da loja', tabIndex: 0}, el('table', {className: 'movement'}, el('thead', {}, el('tr', {}, ...['Dias', 'Visitas', 'Pedidos', 'Aceitos', 'Recusados', 'Vencidos', 'Resposta (h)', 'Entregas confirmadas', 'Avaliações'].map(t => el('th', {textContent: t})))),
      el('tbody', {}, ...d.movement.map(w => el('tr', {}, ...[w.days, w.visitors, w.orders, w.accepted, w.declined, w.overdue, w.responseHours, w.received, w.reviews].map(v => el('td', {textContent: String(v)}))))))),
    el('h3', {textContent: 'Casos em aberto'}),
    el('ul', {className: 'plain'}, ...(d.cases.length ? d.cases.map(c => el('li', {textContent: `${KINDS[c.kind] || c.kind}: ${c.reason} (${STATUS[c.status]})`})) : [el('li', {textContent: 'Nenhum.'})])));

  box.append(el('h3', {textContent: 'Denúncias sobre a loja'}), el('ul', {className: 'shops'}, ...(d.complaints.length ? d.complaints.map(c => {
    const li = el('li', {className: 'shop'}, el('div', {className: 'shop-main'}, el('strong', {textContent: COMPLAINTS[c.reason] || c.reason}), el('small', {textContent: `${when(c.createdAt)} · ${c.detail}`}),
      c.resolution ? el('small', {textContent: `Resposta: ${c.resolution}`}) : null), badge(STATUS[c.status], c.status !== 'OPEN'));
    if (can('ANALYST')) {
      const to = el('select', {}, ...['IN_REVIEW', 'RESOLVED', 'DISMISSED'].map(v => el('option', {value: v, textContent: STATUS[v]})));
      const text = el('input', {maxLength: 500, required: true});
      li.append(el('form', {className: 'sub-form shop-more', onsubmit: guard(async () => {
        await api('POST', `/shops/${id}/complaints/${c.id}`, {status: to.value, resolution: text.value});
        await again();
        say('Denúncia atualizada.');
      })}, el('label', {}, 'Situação', to), el('label', {}, 'O que foi feito (o denunciante lê)', text), el('button', {textContent: 'Salvar'})));
    }
    return li;
  }) : [el('li', {textContent: 'Nenhuma.'})])));

  box.append(el('h3', {textContent: 'Avaliações de clientes'}), el('ul', {className: 'shops'}, ...(d.reviews.length ? d.reviews.map(r => {
    const li = el('li', {className: 'shop'}, el('div', {className: 'shop-main'}, el('strong', {textContent: `${r.rating} ★ · ${r.name}`}),
      el('small', {textContent: `${r.origin === 'EXTERNAL' ? 'Externa' : 'De pedido'} · ${when(r.createdAt)}${r.reports ? ` · ${r.reports} denúncia(s)` : ''}`}), el('small', {textContent: r.comment})),
      badge(PUBLISHED[r.status], r.status !== 'PUBLISHED'));
    if (can('ANALYST')) {
      const to = el('select', {}, ...['PUBLISHED', 'HIDDEN', 'REJECTED'].map(v => el('option', {value: v, textContent: PUBLISHED[v]})));
      const note = el('input', {maxLength: 300, required: true});
      const fraud = el('input', {type: 'checkbox'});
      li.append(el('form', {className: 'sub-form shop-more', onsubmit: guard(async () => {
        await api('POST', `/shops/${id}/reviews/${r.id}`, {status: to.value, note: note.value, fraud: fraud.checked});
        await again();
        say('Avaliação moderada.');
      })}, el('label', {}, 'Situação', to), el('label', {}, 'Motivo', note), el('label', {className: 'check'}, fraud, 'Fraude comprovada'), el('button', {textContent: 'Moderar'})));
    }
    return li;
  }) : [el('li', {textContent: 'Nenhuma.'})])));

  box.append(el('h3', {textContent: 'Linha do tempo'}), el('ul', {className: 'plain'},
    ...[...d.companies.map(c => [c.at, `CNPJ ${c.cnpj} consultado: ${c.status}, CNAE ${c.mainCnae} (${c.source})`]), ...d.events.map(e => [e.at, `${e.type} (${e.origin})`]), ...d.history.map(p => [p.at, `Avaliação: confiança ${p.trust}, risco ${p.risk}, ${BANDS[p.band]}`]), ...d.audit.map(a => [a.at, `${a.actor}: ${a.action}${a.reason ? ` — ${a.reason}` : ''}`])]
      .sort((a, b) => b[0].localeCompare(a[0])).slice(0, 100).map(([at, text]) => el('li', {textContent: `${when(at)} · ${text}`}))));
  box.hidden = false;
  box.focus();
}

// ---- simulator ----
const FIELDS = [['kind', 'Tipo', ['PF', 'PJ', '']], ['shopAgeDays', 'Idade da loja (dias)'], ['companyAgeDays', 'Idade da empresa (dias, -1 desconhecida)'],
  ['registryStatus', 'Situação do CNPJ', ['', 'ATIVA', 'SUSPENSA', 'INAPTA', 'BAIXADA', 'NULA']], ['compatibility', 'Compatibilidade do CNAE', ['', 'DIRETA', 'SECUNDARIA_COMPATIVEL', 'RELACIONADA', 'INDETERMINADA', 'DIVERGENTE']],
  ['emailVerified', 'E-mail confirmado', true], ['phoneVerified', 'Celular confirmado', true], ['identityProved', 'Identidade comprovada', true], ['representationProved', 'Representação comprovada', true],
  ['configured', 'Etapas configuradas (0 a 5)'], ['eligibleOrders', 'Pedidos com data passada'], ['confirmedDeliveries', 'Entregas confirmadas'], ['distinctConsumers', 'Clientes distintos'], ['recurringConsumers', 'Clientes que voltaram'],
  ['orderReviews', 'Avaliações de pedidos'], ['orderRating', 'Nota média (0 a 5)'], ['externalReviews', 'Avaliações externas'], ['resolvedComplaints', 'Denúncias resolvidas'], ['openComplaints', 'Denúncias abertas (pessoas distintas)'],
  ['notReceivedReports', 'Relatos de não recebimento'], ['manipulationProved', 'Manipulações comprovadas'], ['identityConflict', 'Conflito de identidade', true], ['accountCompromise', 'Sinais de conta invadida', true],
  ['reviewBurst', 'Pico de avaliações', true], ['orderBurstWithComplaints', 'Pico de pedidos com denúncias', true], ['abruptChange', 'Mudança brusca de dados', true], ['providerUnavailable', 'Consulta externa fora do ar', true]];
let scenarios = [], simulation;
function buildSimulator() {
  const control = ([id, label, type]) => {
    if (type === true) return el('label', {className: 'check'}, el('input', {type: 'checkbox', name: id}), label);
    const input = Array.isArray(type) ? el('select', {name: id}, ...type.map(v => el('option', {value: v, textContent: v || 'Não informado'}))) : el('input', {name: id, type: 'number', step: id === 'orderRating' ? '0.1' : '1', value: '0'});
    return el('label', {}, label, input);
  };
  // The same fields in the same order, in groups that say what they are about.
  const groups = [['Identidade e situação comercial', 0, 9], ['Operação, pedidos e avaliações', 9, 17], ['Sinais de risco', 17, FIELDS.length]];
  $('sim-form').replaceChildren(...groups.map(([title, from, to]) => el('fieldset', {className: 'group-box'},
    el('legend', {textContent: title}), el('div', {className: 'fields'}, ...FIELDS.slice(from, to).map(control)))));
  $('sim-form').oninput = () => { clearTimeout(simulation); simulation = setTimeout(guard(simulate), 250); };
  $('sim-form').onsubmit = guard(simulate);
}
async function simulate() {
  const input = {};
  for (const [id, , type] of FIELDS) {
    const control = $('sim-form').elements[id];
    input[id] = type === true ? control.checked : Array.isArray(type) ? control.value : Number(control.value) || 0;
  }
  $('sim-result').replaceChildren(el('h3', {textContent: 'Resultado'}), ...assessment(await api('POST', '/simulate', input)));
  // What publication asks for is not a score: it is met or not.
  const required = [['Celular confirmado', input.phoneVerified], ...(input.kind === 'PJ' ? [['CNPJ consultado e ativo', input.registryStatus === 'ATIVA']] : [])];
  $('sim-required').replaceChildren(el('h3', {textContent: 'Requisitos obrigatórios (separados da pontuação)'}),
    el('ul', {className: 'plain'}, ...required.map(([name, ok]) => el('li', {textContent: `${ok ? '✓' : '✗'} ${name}`}))),
    el('p', {className: 'hint', textContent: 'O CPF do responsável também é exigido para publicar.'}));
}
$('scenario').onchange = guard(async () => {
  const chosen = scenarios.find(s => s.id === $('scenario').value);
  for (const [id, , type] of FIELDS) {
    const control = $('sim-form').elements[id], value = chosen.input[id];
    if (type === true) control.checked = !!value; else control.value = value ?? (Array.isArray(type) ? '' : 0);
  }
  await simulate();
});

// ---- policy and audit ----
async function policy() {
  const p = await api('GET', '/policy');
  scenarios = p.scenarios;
  $('versions').textContent = `Regras de risco versão ${p.policyVersion} · classificação comercial versão ${p.taxonomyVersion} · catálogo CNAE ${p.cnaeCatalog}.`;
  $('o-category').replaceChildren(...p.categories.map(c => el('option', {value: c.ID, textContent: c.Name})));
  $('overrides').replaceChildren(...(p.overrides.length ? p.overrides.map(o => el('li', {textContent: `${o.code} ${o.description} → ${o.category}: ${o.allow ? 'compatível' : 'não compatível'}`})) : [el('li', {textContent: 'Nenhum ajuste.'})]));
  $('override-form').hidden = !can('ADMIN');
  if (!$('scenario').options.length) $('scenario').replaceChildren(...scenarios.map(s => el('option', {value: s.id, textContent: s.name})));
}
$('override-form').onsubmit = guard(async () => {
  await api('PUT', '/cnae', {code: $('o-code').value, category: $('o-category').value, allow: $('o-allow').value === '' ? null : $('o-allow').value === 'true', reason: $('o-reason').value});
  await policy();
  say('Ajuste salvo.');
});
async function audit() {
  const list = await api('GET', '/audit');
  $('audit-list').replaceChildren(...(list.length ? list.map(a => el('li', {textContent: `${when(a.at)} · ${a.actor} · ${a.action}${a.shop ? ` · ${a.shop}` : ''}${a.reason ? ` — ${a.reason}` : ''}`})) : [el('li', {textContent: 'Nada ainda.'})]));
}

// ---- tabs ----
const PANELS = {overview: ['overview', overview], cases: ['cases', loadCases], shops: ['shops-panel', () => loadShops(true)], simulator: ['simulator', async () => { await policy(); if (!$('sim-result').childElementCount) $('scenario').onchange(); }], policy: ['policy', policy], audit: ['audit', audit], people: ['people', async () => { await loadPeople(); await loadOrganization(); }]};
// ---- people and companies ----
async function loadPeople() {
  const list = await api('GET', `/people?${new URLSearchParams({q: $('people-q').value})}`);
  $('people-list').replaceChildren(...(list.length ? list.map(p => el('li', {className: 'shop'},
    el('div', {className: 'shop-main'}, el('strong', {textContent: p.name || p.email}), el('small', {textContent: `${p.email} · responde por ${p.shops} loja(s)`})),
    el('button', {type: 'button', textContent: 'Abrir', ariaLabel: `Abrir o mapa de ${p.name || p.email}`, onclick: guard(() => openPerson(p.id))}))) : [el('li', {textContent: 'Ninguém encontrado.'})]));
}
const reasonInput = () => el('input', {required: true, minLength: 5, maxLength: 300});
async function openPerson(id) {
  const m = await api('GET', `/people/${id}`);
  const proof = (label, yes) => `${label}: ${yes ? 'sim' : 'não'}`;
  const box = $('person-detail');
  box.replaceChildren(el('h3', {textContent: `${m.name || m.email} · ${m.email}`}),
    el('p', {textContent: [proof('E-mail verificado', m.emailVerified), proof('Telefone verificado', m.phoneVerified), proof('CPF informado', m.cpfGiven), proof('Identidade comprovada', m.identityProved)].join(' · ')}),
    el('p', {textContent: `Lojas: ${m.quota.used} de ${m.quota.limit} liberadas (${{UNVERIFIED: 'sem comprovação', PERSON: 'identidade comprovada', COMPANY: 'representação comprovada', GRANTED: 'definido para esta pessoa'}[m.tier]}).`}),
    m.otherAccountsSameDocument ? el('p', {textContent: `${m.otherAccountsSameDocument} outra(s) conta(s) informaram o mesmo CPF. É um fato a conferir, não uma irregularidade.`}) : null,
    ...m.companies.map(c => el('div', {className: 'sub-form'},
      el('h4', {textContent: `${c.name} · ${c.kind || 'tipo não informado'}`}),
      el('p', {textContent: [c.role ? `Vínculo: ${c.role === 'OWNER' ? 'responsável' : 'gestão'}` : 'Vínculo: trabalha em uma loja', proof('representação comprovada', c.representationProved),
        c.establishments.length ? `CNPJ: ${c.establishments.join(', ')}` : '', c.networks.length ? `Redes: ${c.networks.join(', ')}` : ''].filter(Boolean).join(' · ')}),
      el('ul', {className: 'plain'}, ...c.shops.map(s => el('li', {}, `${s.name} · ${s.role || 'sem vínculo'}${s.membership === 'REVOKED' ? ' (revogado)' : ''}${s.blocked ? ' · fora do ar' : ''} · ${s.openCases} caso(s) aberto(s) `,
        el('button', {type: 'button', textContent: 'Ver a loja', ariaLabel: `Ver a loja ${s.name}`, onclick: guard(async () => { select('shops'); await openShop(s.id); })})))),
      el('p', {textContent: `Mensalidades: ${(c.statement.totalCents / 100).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}`}))),
    m.links.length ? el('p', {textContent: `Em redes: ${m.links.map(l => `${l.shop} em ${l.network}`).join('; ')}`}) : null,
    el('details', {}, el('summary', {textContent: 'Linha do tempo'}), el('ul', {className: 'plain'}, ...m.timeline.map(t => el('li', {textContent: `${when(t.at)}: ${t.action}${t.shop ? ` · ${t.shop}` : ''}${t.reason ? ` · ${t.reason}` : ''}`})))));
  if (can('ADMIN')) {
    const max = el('input', {type: 'number', min: 0, max: 1000, required: true, value: m.quota.limit});
    const reason = reasonInput();
    box.append(el('form', {className: 'sub-form', onsubmit: guard(async () => {
      await api('PUT', `/people/${id}/limit`, {max: Number(max.value), reason: reason.value});
      await openPerson(id);
      await loadOrganization();
      say('Limite definido para esta pessoa.');
    })}, el('label', {}, 'Lojas liberadas para esta pessoa', max), el('label', {}, 'Motivo', reason), el('button', {textContent: 'Definir limite'})));
  }
  box.hidden = false;
  box.focus();
}

const NETWORK = {REQUESTED: 'Aguardando análise', ACTIVE: 'Validada', REJECTED: 'Recusada', REVOKED: 'Encerrada'};
async function loadOrganization() {
  const d = await api('GET', '/organization');
  role = d.role;
  const decision = (buttons) => {
    const reason = reasonInput();
    return el('form', {className: 'sub-form', onsubmit: guard(async event => {
      const chosen = buttons.find(b => b.label === event.submitter.textContent);
      await chosen.run(reason.value);
      await loadOrganization();
    })}, el('label', {}, 'Motivo (a pessoa lê)', reason), ...buttons.map(b => el('button', {textContent: b.label})));
  };
  $('limit-requests').replaceChildren(...(d.requests.length ? d.requests.map(r => el('li', {className: 'shop'},
    el('div', {className: 'shop-main'}, el('strong', {textContent: r.reason}), el('small', {textContent: `${r.email} · ${r.used} de ${r.limit} lojas · ${when(r.createdAt)}`})),
    el('button', {type: 'button', textContent: 'Ver a pessoa', onclick: guard(() => openPerson(r.userId))}),
    can('ADMIN') ? decision([
      {label: 'Liberar mais uma', run: reason => api('PUT', `/people/${r.userId}/limit`, {max: r.used + 1, reason})},
      {label: 'Recusar', run: reason => api('POST', `/organization/requests/${r.id}/refuse`, {reason})},
    ]) : null)) : [el('li', {textContent: 'Nenhum pedido esperando.'})]));
  $('network-list').replaceChildren(...(d.networks.length ? d.networks.map(n => {
    const set = status => reason => api('POST', `/organization/networks/${n.id}`, {status, reason});
    return el('li', {className: 'shop'},
      el('div', {className: 'shop-main'}, el('strong', {textContent: `${n.name} · ${n.company}`}), el('small', {textContent: `${n.units} unidade(s) · ${n.evidence}`})),
      badge(NETWORK[n.status], n.status !== 'ACTIVE'),
      can('ADMIN') && n.status === 'REQUESTED' ? decision([{label: 'Validar rede', run: set('ACTIVE')}, {label: 'Recusar', run: set('REJECTED')}]) : null,
      can('ADMIN') && n.status === 'ACTIVE' ? el('details', {className: 'shop-more'}, el('summary', {textContent: 'Encerrar'}), decision([{label: 'Encerrar rede', run: set('REVOKED')}])) : null);
  }) : [el('li', {textContent: 'Nenhuma rede.'})]));
  const limits = $('limits-form');
  $('limits-version').textContent = `Versão ${d.limitsVersion}`;
  for (const k of ['unverified', 'person', 'company']) limits.elements[k].value = d.limits[k];
  const discounts = $('discounts-form');
  $('discounts-version').textContent = d.discountsVersion ? `Versão ${d.discountsVersion}` : 'Nenhuma faixa configurada.';
  discounts.elements.tiers.value = d.discounts.map(t => `${t.minShops} ${t.percent}`).join('\n');
  limits.hidden = discounts.hidden = !can('ADMIN');
}
$('people-filter').onsubmit = guard(loadPeople);
$('limits-form').onsubmit = guard(async () => {
  const f = $('limits-form').elements;
  await api('PUT', '/organization/limits', {unverified: Number(f.unverified.value), person: Number(f.person.value), company: Number(f.company.value), reason: f.reason.value});
  f.reason.value = '';
  await loadOrganization();
  say('Limites salvos.');
});
$('discounts-form').onsubmit = guard(async () => {
  const lines = $('discounts-form').elements.tiers.value.split('\n').map(l => l.trim()).filter(Boolean);
  const tiers = lines.map(l => { const [minShops, percent] = l.split(/[\s%]+/).map(Number); return {minShops: minShops || 0, percent: percent || 0}; });
  await api('PUT', '/organization/discounts', {tiers});
  await loadOrganization();
  say('Faixas salvas.');
});

// The detail of a shop and of a person open in a window.
AdminShell.windowFor($('shop-detail'), 'Análise da loja');
AdminShell.windowFor($('person-detail'), 'Mapa da pessoa');

// Each area of the centre is an entry of the side menu; opening one loads what it shows.
const select = name => AdminShell.show(name);
const openArea = guard(async () => PANELS[AdminShell.current()][1]());
$('case-status').onchange = $('case-kind').onchange = guard(loadCases);
$('shop-band').onchange = $('shop-state').onchange = $('shop-kind').onchange = $('shop-sort').onchange = guard(() => loadShops(true));
$('sim-reset').onclick = () => $('scenario').onchange();
$('sim-clear').onclick = guard(async () => {
  $('sim-form').reset();
  await simulate();
});
$('shop-filter').onsubmit = guard(() => loadShops(true));
let typing;
$('shop-q').oninput = () => { clearTimeout(typing); typing = setTimeout(guard(() => loadShops(true)), 300); };
$('shop-more').onclick = guard(async () => { page++; await loadShops(false); });

guard(async () => {
  buildSimulator();
  await overview(); // also says who is looking, which the other areas need
  $('center').hidden = false;
  AdminShell.start(openArea);
  if (AdminShell.current() !== 'overview') await PANELS[AdminShell.current()][1]();
})();
