'use strict';
// The curation of the shop's guide (decision 0059). The server decides who may do what; hiding a button is only
// courtesy. Every text is set as text, never as markup.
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
  const res = await fetch('/api/v1/admin/guide' + path, {method, headers: body ? {'Content-Type': 'application/json'} : {}, body: body && JSON.stringify(body)});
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

const THEMES = {ALERGENICOS: 'Alergênicos', FORNECEDORES: 'Compras e fornecedores', BOAS_PRATICAS: 'Boas práticas', REVISAO_CATALOGO: 'Revisão de catálogo', ROTULAGEM: 'Rotulagem', OPERACAO: 'Operação'};
const CATEGORIES = {NORMATIVE: 'Exigência normativa quando aplicável', OFFICIAL: 'Orientação oficial', PRACTICE: 'Boa prática recomendada', PLATFORM: 'Regra da plataforma'};
const STATES = {DRAFT: 'Rascunho', IN_REVIEW: 'Em revisão', CHANGES_REQUESTED: 'Correção pedida', APPROVED: 'Aprovada', PUBLISHED: 'Publicada', SUPERSEDED: 'Substituída', WITHDRAWN: 'Retirada', ARCHIVED: 'Arquivada'};
const ACTIONS = [['', 'Nenhuma'], ['REVIEW_ALLERGENS', 'Revisão de alergênicos'], ['OPEN_CATALOG', 'Catálogo'], ['OPEN_SHEETS', 'Fichas técnicas'], ['OPEN_SUPPLIES', 'Insumos'], ['OPEN_PROFILE', 'Perfil da operação']];
const PLACES = [['INGREDIENT', 'Ingredientes e opções'], ['PRODUCT', 'Produto'], ['SHEET', 'Ficha técnica'], ['PUBLICATION', 'Publicação']];
const ACTIVITIES = [['ALIMENTO_PREPARADO', 'Prepara alimentos'], ['ALIMENTO_REVENDA', 'Revende industrializados'], ['NAO_ALIMENTO', 'Não alimentar']];
const PACKAGINGS = [['EMBALADO_ANTES', 'Embalado antes'], ['EMBALADO_NA_HORA', 'Embalado na hora'], ['SEM_EMBALAGEM', 'Sem embalagem']];
const ROLES = [['AUTHOR', 'Autor'], ['REVIEWER_LEGAL', 'Revisor jurídico'], ['REVIEWER_TECHNICAL', 'Revisor técnico'], ['PUBLISHER', 'Publicador']];
const KINDS = {USEFUL: 'Foi útil', NOT_USEFUL: 'Não ajudou', OUTDATED: 'Desatualizada ou incorreta'};
const when = iso => Fuso.dateTime(iso, {dateStyle: 'short', timeStyle: 'short'});

let data = null, current = null;
const can = (...roles) => data.me.profile !== 'VIEWER' && roles.some(r => data.me.roles.includes(r));
const badge = (text, off) => el('span', {className: off ? 'badge off' : 'badge', textContent: text});
const who = id => data.people.find(p => p.id === id)?.email || 'pessoa removida';
const button = (text, run, props = {}) => el('button', {type: 'button', textContent: text, onclick: guard(run), ...props});

// ---- the draft form ----
const input = (label, name, value, props = {}) => el('label', {}, label, el('input', {name, value: value || '', ...props}));
const area = (label, name, value, max) => el('label', {}, label, el('textarea', {name, rows: 3, maxLength: max, value: value || ''}));
const select = (label, name, value, options) => el('label', {}, label, el('select', {name}, ...options.map(([v, text]) => el('option', {value: v, textContent: text, selected: v === value}))));
const checks = (legend, name, values, options) => el('fieldset', {}, el('legend', {textContent: legend}), ...options.map(([v, text]) =>
  el('label', {className: 'check'}, el('input', {type: 'checkbox', name, value: v, checked: (values || []).includes(v)}), ' ' + text)));

function claimBox(claim) {
  const refs = el('div');
  const ref = r => refs.append(el('div', {className: 'ref'},
    select('Fonte', 'ref-id', r?.id || '', [['', 'Escolha…'], ...data.sources.map(s => [s.id, `${s.authority} — ${s.title}`])]),
    input('Dispositivo, seção ou página', 'ref-provision', r?.provision, {maxLength: 160})));
  (claim.sources?.length ? claim.sources : [null]).forEach(ref);
  const box = el('fieldset', {className: 'claim'}, el('legend', {textContent: 'Afirmação'}),
    select('Natureza', 'category', claim.category || 'PRACTICE', Object.entries(CATEGORIES)),
    area('Texto', 'claim-text', claim.text, 500), refs,
    el('button', {type: 'button', textContent: 'Outra fonte', onclick: () => ref()}),
    el('button', {type: 'button', textContent: 'Remover afirmação', onclick: () => box.remove()}));
  return box;
}

function content(form) {
  const f = new FormData(form), all = name => f.getAll(name);
  const lines = name => String(f.get(name) || '').split('\n').map(s => s.trim()).filter(Boolean);
  return {
    theme: f.get('theme'), title: f.get('title'), question: f.get('question'), summary: f.get('summary'), context: f.get('context'), todo: f.get('todo'),
    reason: f.get('reason'), example: f.get('example'), caveat: f.get('caveat'), changeNote: f.get('changeNote'), action: f.get('action'),
    legalFrom: f.get('legalFrom'), reviewBy: f.get('reviewBy'), checklist: lines('checklist'), places: all('places'),
    claims: [...form.querySelectorAll('.claim')].map(box => ({
      category: box.querySelector('[name=category]').value, text: box.querySelector('[name=claim-text]').value,
      sources: [...box.querySelectorAll('.ref')].map(r => ({id: r.querySelector('[name=ref-id]').value, provision: r.querySelector('[name=ref-provision]').value})).filter(r => r.id),
    })),
    applicability: {activities: all('activities'), packaging: all('packaging'), ufs: String(f.get('ufs') || '').toUpperCase().split(/[\s,;]+/).filter(Boolean), cities: lines('cities')},
  };
}

function draftForm(slug, c, revision) {
  const form = $('draft');
  const claims = el('div', {}, ...(c.claims?.length ? c.claims : [{}]).map(claimBox));
  const a = c.applicability || {};
  form.replaceChildren(...[
    slug === null ? input('Identificador do tópico (letras, números e hífen)', 'slug', '', {required: true, maxLength: 60}) : null,
    select('Tema', 'theme', c.theme || 'ALERGENICOS', Object.entries(THEMES)),
    input('Título', 'title', c.title, {maxLength: 90}),
    input('Pergunta prática', 'question', c.question, {maxLength: 160}),
    area('Resposta curta', 'summary', c.summary, 600), area('Contexto', 'context', c.context, 800), area('O que fazer agora', 'todo', c.todo, 600),
    area('Por que isso importa', 'reason', c.reason, 600), area('Exemplo ilustrativo (opcional)', 'example', c.example, 600),
    area('Ressalvas, exceções e a quem se aplica', 'caveat', c.caveat, 600),
    area('Perguntas de apoio, uma por linha (opcional)', 'checklist', (c.checklist || []).join('\n'), 1600),
    select('Ação no sistema', 'action', c.action || '', ACTIONS),
    checks('Mostrar ao lado de', 'places', c.places, PLACES),
    el('fieldset', {}, el('legend', {textContent: 'Aplicabilidade'}),
      checks('Atividades', 'activities', a.activities, ACTIVITIES), checks('Embalagem (vazio: qualquer)', 'packaging', a.packaging, PACKAGINGS),
      input('Estados (siglas; vazio: qualquer)', 'ufs', (a.ufs || []).join(', ')),
      area('Cidades, uma por linha, como UF/Nome', 'cities', (a.cities || []).join('\n'), 1000)),
    claims, el('button', {type: 'button', textContent: 'Outra afirmação', onclick: () => claims.append(claimBox({}))}),
    input('Vale a partir de (se a norma tiver data própria)', 'legalFrom', c.legalFrom, {type: 'date'}),
    input('Revisar até (depois disso deixa de aparecer)', 'reviewBy', c.reviewBy, {type: 'date'}),
    area('O que mudou (obrigatório a partir da segunda versão)', 'changeNote', c.changeNote, 300),
    can('AUTHOR') ? el('div', {}, el('button', {className: 'primary', textContent: slug === null ? 'Criar rascunho' : 'Salvar rascunho', value: 'save'}),
      slug === null ? null : el('button', {textContent: 'Enviar para revisão', value: 'submit'})) : null,
  ].filter(Boolean));
  form.onsubmit = guard(async event => {
    if (slug === null) {
      const made = await api('POST', '/topics', {slug: new FormData(form).get('slug'), content: content(form)});
      await load();
      await open(made.id);
      say('Rascunho criado.');
      return;
    }
    const id = current;
    if (event.submitter.value === 'submit') {
      await api('POST', `/topics/${id}/submit`, {revision});
      await load(); await open(id);
      say('Enviado para revisão.');
    } else {
      await api('PUT', `/topics/${id}/draft`, {revision, content: content(form)});
      await load(); await open(id);
      say('Rascunho salvo. Versões em revisão ou aprovadas foram arquivadas.');
    }
  });
}

// ---- versions ----
const LABELS = {title: 'título', question: 'pergunta', summary: 'resposta', context: 'contexto', todo: 'o que fazer', reason: 'por que', example: 'exemplo', caveat: 'ressalvas', claims: 'afirmações', applicability: 'aplicabilidade', reviewBy: 'revisar até', legalFrom: 'vigência', action: 'ação', checklist: 'perguntas', places: 'lugares', theme: 'tema'};
function versionBox(v, previous) {
  const changed = previous ? Object.keys(LABELS).filter(k => JSON.stringify(v.content[k]) !== JSON.stringify(previous.content[k])).map(k => LABELS[k]) : [];
  const note = el('textarea', {rows: 2, maxLength: 300});
  const noteLabel = el('label', {}, 'Nota, motivo ou o que mudou', note);
  const move = (label, name, body) => button(label, async () => {
    await api('POST', `/versions/${v.id}/${name}`, body());
    const id = current;
    await load(); await open(id);
    say(`${label}: feito.`);
  });
  const actions = el('div', {});
  if (v.state === 'IN_REVIEW') {
    for (const [role, kind, label] of [['REVIEWER_LEGAL', 'LEGAL', 'jurídica'], ['REVIEWER_TECHNICAL', 'TECHNICAL', 'técnica']]) {
      if (!can(role) || v.authors.includes(data.me.id)) continue;
      actions.append(move(`Aprovar (revisão ${label})`, 'review', () => ({kind, decision: 'APPROVED', note: note.value})),
        move(`Pedir correção (revisão ${label})`, 'review', () => ({kind, decision: 'CHANGES', note: note.value})));
    }
  }
  if (v.state === 'APPROVED' && can('PUBLISHER')) actions.append(move('Publicar', 'publish', () => ({})));
  if (['PUBLISHED', 'APPROVED', 'IN_REVIEW'].includes(v.state) && (can('PUBLISHER') || data.me.profile === 'ADMIN')) actions.append(move('Retirar', 'withdraw', () => ({reason: note.value})));
  if (['SUPERSEDED', 'WITHDRAWN'].includes(v.state) && can('AUTHOR')) actions.append(move('Trazer de volta para revisão', 'restore', () => ({changeNote: note.value})));
  const required = v.required.map(any => any.map(k => k === 'LEGAL' ? 'jurídica' : 'técnica').join(' ou ')).join(' e ');
  const sources = Object.fromEntries((v.content.sources || []).map(s => [s.id, s]));
  return el('article', {},
    el('h3', {}, `Versão ${v.version} `, badge(STATES[v.state], v.state !== 'PUBLISHED')),
    v.hidden ? el('p', {className: 'hint', textContent: v.hidden === 'EXPIRED' ? 'Fora do ar: passou da data de revisão.' : 'Fora do ar: uma fonte deixou de estar verificada e ativa.'}) : null,
    el('p', {className: 'hint', textContent: `Escrita por ${v.authors.map(who).join(', ')} · enviada em ${when(v.submittedAt)} · revisão exigida: ${required}${v.restoredFrom ? ` · retomada da versão ${v.restoredFrom}` : ''}${v.closeReason ? ` · ${v.closeReason}` : ''}`}),
    previous ? el('p', {textContent: `Mudou em relação à versão ${previous.version}: ${changed.join(', ') || 'nada no texto'}.`}) : null,
    el('details', {}, el('summary', {textContent: 'Conteúdo desta versão e evidências'}),
      ...['title', 'question', 'summary', 'context', 'todo', 'reason', 'example', 'caveat', 'changeNote'].filter(k => v.content[k]).map(k => el('p', {}, el('strong', {textContent: `${LABELS[k] || 'o que mudou'}: `}), v.content[k])),
      el('ul', {className: 'plain'}, ...v.content.claims.map(c => el('li', {textContent: `[${CATEGORIES[c.category]}] ${c.text} — ${c.sources.map(r => `${sources[r.id]?.title || r.id} ${r.provision}`).join('; ') || 'sem fonte'}`}))),
      el('p', {textContent: `Aplicabilidade: ${JSON.stringify(v.content.applicability)} · revisar até ${v.content.reviewBy}`})),
    v.reviews.length ? el('ul', {className: 'plain'}, ...v.reviews.map(r => el('li', {textContent: `${when(r.at)} · ${who(r.reviewer)} · revisão ${r.kind === 'LEGAL' ? 'jurídica' : 'técnica'}: ${r.decision === 'APPROVED' ? 'aprovou' : 'pediu correção'}${r.note ? ` — ${r.note}` : ''}`}))) : null,
    actions.childElementCount ? noteLabel : null, actions);
}

async function open(id) {
  const t = await api('GET', `/topics/${id}`);
  current = id;
  $('editor-title').textContent = `Tópico ${t.slug}`;
  draftForm(t.slug, t.draft, t.revision);
  $('versions').replaceChildren(...t.versions.map(v => versionBox(v, t.versions.find(p => p.version < v.version && p.publishedAt))));
  $('editor').hidden = false;
  $('editor').focus();
}
$('new-topic').onclick = () => {
  current = null;
  $('editor-title').textContent = 'Novo rascunho';
  draftForm(null, {}, 0);
  $('versions').replaceChildren();
  $('editor').hidden = false;
  $('editor').focus();
};

// ---- lists ----
function sourceItem(s) {
  const more = el('details', {className: 'shop-more'}, el('summary', {textContent: 'Conferir'}));
  if (can('REVIEWER_LEGAL', 'REVIEWER_TECHNICAL')) {
    const verification = el('select', {}, ...[['PENDING', 'A verificar'], ['VERIFIED', 'Verificada'], ['UNCERTAIN', 'Incerta']].map(([v, t]) => el('option', {value: v, textContent: t, selected: s.verification === v})));
    const status = el('select', {}, ...[['ACTIVE', 'Ativa'], ['BROKEN', 'Endereço quebrado'], ['SUPERSEDED', 'Superada']].map(([v, t]) => el('option', {value: v, textContent: t, selected: s.status === v})));
    const evidence = el('input', {value: s.evidence, maxLength: 500});
    more.append(el('form', {className: 'sub-form', onsubmit: guard(async () => {
      await api('PUT', `/sources/${s.id}/check`, {verification: verification.value, status: status.value, evidence: evidence.value});
      await load();
      say('Conferência registrada.');
    })}, el('label', {}, 'Verificação', verification), el('label', {}, 'Situação', status), el('label', {}, 'O que foi conferido', evidence), el('button', {textContent: 'Registrar'})));
  } else more.append(el('p', {className: 'hint', textContent: 'Só um revisor registra a conferência.'}));
  return el('li', {className: 'shop'},
    el('div', {className: 'shop-main'}, el('strong', {textContent: `${s.authority} — ${s.title}`}),
      el('small', {textContent: [s.docRef, s.checkedOn ? `conferida em ${s.checkedOn}` : 'a verificar'].filter(Boolean).join(' · ')}),
      el('a', {href: s.url, target: '_blank', rel: 'noopener noreferrer', textContent: 'Abrir fonte oficial', ariaLabel: `Abrir fonte oficial: ${s.title}`})),
    badge({PENDING: 'A verificar', VERIFIED: 'Verificada', UNCERTAIN: 'Incerta'}[s.verification] + (s.status === 'ACTIVE' ? '' : ' · inativa'), s.verification !== 'VERIFIED' || s.status !== 'ACTIVE'),
    more);
}

const none = text => [el('li', {textContent: text})];
const list = (id, items, render, empty) => $(id).replaceChildren(...(items.length ? items.map(render) : none(empty)));

// ---- the radar (decision 0079) ----
const KIND = {NEW: 'Documento observado', CHANGED: 'Texto mudou', RECTIFICATION: 'Fala em retificação', CONSULTATION: 'Consulta pública', REVOCATION_MENTIONED: 'Fala em revogação'};
const PRIORITY = {HIGH: 'alta', MEDIUM: 'média', LOW: 'baixa'};
const DOSSIER = {DRAFT: 'Aguarda revisão', RETURNED: 'Devolvido', CONFIRMED: 'Confirmado', DISMISSED: 'Descartado', '': 'Sem dossiê ainda'};

function propose(o) {
  const form = $('regulatory-form');
  form.elements.itemId.value = o.itemId;
  form.elements.title.value = o.title;
  form.elements.analysis.value = [`Origem: ${o.url} (versão ${o.version}).`, o.note && `Revisão do dossiê: ${o.note}`].filter(Boolean).join('\n');
  $('regulatory-origin').textContent = `Proposta a partir da observação “${o.title}”, versão ${o.version}.`;
  $('regulatory-origin').hidden = false;
  form.elements.notice.focus();
}

function occurrence(o) {
  const note = el('textarea', {rows: 2, maxLength: 1000});
  const decide = (decision, label) => button(label, async () => {
    await api('POST', `/radar/${o.dossierId}/${decision}`, {revision: o.revision, note: note.value});
    await load();
    say('Registrado.');
  }, {ariaLabel: `${label}: ${o.title}, versão ${o.version}`});
  const f = o.facts, lines = (title, items) => items?.length ? el('div', {}, el('strong', {textContent: title}), el('ul', {className: 'plain'}, ...items.map(t => el('li', {textContent: t})))) : null;
  const open = (o.status === 'DRAFT' || o.status === 'RETURNED') && can('REVIEWER_LEGAL', 'REVIEWER_TECHNICAL');
  return el('li', {className: 'shop'},
    el('div', {className: 'shop-main'}, el('strong', {textContent: o.title}),
      el('small', {textContent: [KIND[o.kind], `versão ${o.version}`, o.source, o.publishedOn && `data declarada ${o.publishedOn}`, `observado em ${when(o.observedAt)}`, o.priority && `prioridade sugerida ${PRIORITY[o.priority]}`].filter(Boolean).join(' · ')}),
      el('a', {href: o.url, target: '_blank', rel: 'noopener noreferrer', textContent: 'Abrir fonte oficial', ariaLabel: `Abrir fonte oficial: ${o.title}`})),
    badge(DOSSIER[o.status], o.status !== 'CONFIRMED'),
    o.dossierId ? el('details', {className: 'shop-more'}, el('summary', {textContent: 'Dossiê'}),
      el('p', {className: 'hint', textContent: f.method}),
      lines('Por que esta prioridade', o.reasons), lines('Trechos novos', f.added), lines('Trechos que saíram', f.removed),
      lines('Alergênicos citados', f.allergens), lines('Datas citadas (sem conclusão sobre vigência)', f.dates),
      lines('Tópicos publicados que usam este endereço', f.topics), lines('A responder por uma pessoa', f.questions),
      o.note ? el('p', {textContent: `Nota da revisão: ${o.note}`}) : null,
      open ? el('div', {className: 'sub-form'}, el('label', {}, 'O que você conferiu, ou o motivo', note),
        decide('confirm', 'Confirmar'), decide('return', 'Devolver'), decide('dismiss', 'Descartar')) : null,
      o.status === 'CONFIRMED' && can('AUTHOR') ? button('Usar em uma proposta', () => propose(o), {ariaLabel: `Usar em uma proposta: ${o.title}`}) : null) : null);
}

async function radar() {
  const d = await api('GET', '/radar');
  list('radar-sources', d.sources, s => el('li', {className: 'shop'},
    el('div', {className: 'shop-main'}, el('strong', {textContent: `${s.code} · ${s.name}`}),
      el('small', {textContent: [s.lastAttemptAt ? `última tentativa ${when(s.lastAttemptAt)}` : 'nunca tentada', s.lastSuccessAt ? `última leitura válida ${when(s.lastSuccessAt)}` : 'sem leitura válida', s.lastError].filter(Boolean).join(' · ')})),
    badge(s.lastError ? 'Falhou' : s.lastSuccessAt ? 'Lida (teste)' : 'Não monitorada', !!s.lastError || !s.lastSuccessAt)), 'Nenhuma fonte.');
  list('radar-runs', d.runs, r => el('li', {textContent: `${when(r.at)} · ${!r.ok ? 'falhou' : r.partial ? 'parcial' : 'completa'} · ${r.found} novo(s) · ${r.note}`}), 'Nenhuma execução.');
  list('radar', d.occurrences, occurrence, 'Nada observado. Isso não quer dizer que nada mudou: o monitor está desligado até haver autorização.');
}

// ---- changes of guidance (decision 0069) ----
const CHANGE = {DRAFT: 'Rascunho', APPROVED: 'Aprovada', ACTIVE: 'Aplicada', ROLLED_BACK: 'Desfeita', REJECTED: 'Recusada'};
async function regulatory() {
  const d = await api('GET', '/regulatory');
  const move = (c, action, label) => button(label, async () => {
    await api('POST', `/regulatory/${c.id}/${action}`, {version: c.version});
    await load();
    say('Registrado.');
  }, {ariaLabel: `${label}: ${c.title}`});
  list('regulatory', d.changes || [], c => el('li', {className: 'shop'},
    el('div', {className: 'shop-main'}, el('strong', {textContent: c.title}), el('small', {textContent: c.analysis}),
      el('small', {textContent: `Aviso: ${c.notice}`}),
      el('small', {textContent: c.impact.shops === undefined ? 'Impacto não simulado' : `Impacto: ${c.impact.shops} loja(s), ${c.impact.products} produto(s)`})),
    badge(CHANGE[c.status], c.status !== 'ACTIVE'),
    el('div', {},
      c.status === 'DRAFT' && can('AUTHOR', 'REVIEWER_TECHNICAL') ? button('Simular impacto', async () => { await api('POST', `/regulatory/${c.id}/impact`); await load(); }, {ariaLabel: `Simular impacto: ${c.title}`}) : null,
      c.status === 'DRAFT' && can('REVIEWER_TECHNICAL') && c.proposedBy !== d.me.id ? move(c, 'approve', 'Aprovar') : null,
      c.status === 'DRAFT' && can('REVIEWER_TECHNICAL') ? move(c, 'reject', 'Recusar') : null,
      c.status === 'APPROVED' && can('PUBLISHER') && c.proposedBy !== d.me.id && c.approvedBy !== d.me.id ? move(c, 'activate', 'Aplicar') : null,
      c.status === 'ACTIVE' && can('PUBLISHER') ? move(c, 'rollback', 'Desfazer') : null)), 'Nenhuma mudança proposta.');
  const form = $('regulatory-form');
  form.hidden = !can('AUTHOR');
  if (!form.dataset.ready) {
    form.dataset.ready = '1';
    $('regulatory-allergens').append(...d.allergens.map(a => el('label', {className: 'check'}, el('input', {type: 'checkbox', name: 'allergens', value: a}), ' ' + a)));
    form.onsubmit = guard(async () => {
      const f = new FormData(form);
      await api('POST', '/regulatory', {title: f.get('title'), analysis: f.get('analysis'), notice: f.get('notice'), allergens: f.getAll('allergens'), itemId: f.get('itemId') || null});
      form.reset();
      form.elements.itemId.value = '';
      $('regulatory-origin').hidden = true;
      await load();
      say('Proposta registrada.');
    });
  }
}

async function load() {
  data = await api('GET', '');
  const names = data.me.roles.map(r => ROLES.find(([k]) => k === r)[1]);
  $('mine').textContent = `Seu perfil: ${{ADMIN: 'administrador', ANALYST: 'analista', VIEWER: 'leitura'}[data.me.profile]}. Funções editoriais: ${names.join(', ') || 'nenhuma'}.`;
  $('new-topic').hidden = !can('AUTHOR');
  $('source-form').closest('details').hidden = !can('AUTHOR', 'REVIEWER_LEGAL', 'REVIEWER_TECHNICAL');
  $('gap-form').hidden = !can(...ROLES.map(r => r[0]));
  list('topics', data.topics, t => el('li', {className: 'shop'},
    el('div', {className: 'shop-main'}, el('strong', {textContent: t.title || t.slug}), el('small', {textContent: `${t.slug} · ${THEMES[t.theme]}${t.published ? ` · versão ${t.published} publicada` : ''}`})),
    badge(STATES[t.open || t.last], (t.open || t.last) !== 'PUBLISHED'), button('Abrir', () => open(t.id), {ariaLabel: `Abrir ${t.slug}`})), 'Nenhum tópico. Nada é publicado sem revisão.');
  list('sources', data.sources, sourceItem, 'Nenhuma fonte cadastrada.');
  list('feedback', data.feedback, f => el('li', {className: 'shop'},
    el('div', {className: 'shop-main'}, el('strong', {textContent: `${KINDS[f.kind]} · ${f.slug} v${f.version}`}), el('small', {textContent: [when(f.at), f.comment, f.triageNote].filter(Boolean).join(' · ')})),
    f.status === 'NEW' && can(...ROLES.map(r => r[0])) ? button('Marcar como analisado', async () => { await api('PUT', `/feedback/${f.id}`, {note: ''}); await load(); }) : badge(f.status === 'NEW' ? 'Novo' : 'Analisado', true)), 'Nenhum retorno.');
  list('gaps', data.gaps, g => el('li', {className: 'shop'},
    el('div', {className: 'shop-main'}, el('strong', {textContent: g.scope}), el('small', {textContent: g.note})),
    g.closed ? badge('Resolvida', true) : can(...ROLES.map(r => r[0])) ? button('Dar por resolvida', async () => { await api('DELETE', `/gaps/${g.id}`); await load(); }, {ariaLabel: `Dar por resolvida: ${g.scope}`}) : null), 'Nenhuma lacuna registrada. Isso não é cobertura completa.');
  list('stats', data.stats, s => el('li', {textContent: `${s.slug}: ${{OPENED: 'aberturas', FOLLOWED: 'ações abertas', READ: 'leituras', DISMISSED: 'dispensas', SNOOZED: 'adiamentos'}[s.event]} ${s.n}`}), 'Sem registros.');
  $('monitor-failing').hidden = !data.monitor.failing;
  await radar();
  await regulatory();
  list('people', data.people, p => {
    // Nobody grants a part to themselves.
    const grants = data.me.profile === 'ADMIN' && p.id !== data.me.id;
    const boxes = ROLES.map(([k, label]) => el('label', {className: 'check'}, el('input', {type: 'checkbox', value: k, checked: p.roles.includes(k), disabled: !grants || p.profile === 'VIEWER'}), ' ' + label));
    const form = el('form', {className: 'sub-form', onsubmit: guard(async () => {
      await api('PUT', `/people/${p.id}/roles`, {roles: [...form.querySelectorAll('input:checked')].map(i => i.value)});
      await load();
      say('Funções atualizadas.');
    })}, ...boxes, grants && p.profile !== 'VIEWER' ? el('button', {textContent: 'Salvar funções', ariaLabel: `Salvar funções de ${p.email}`}) : null);
    return el('li', {className: 'shop'}, el('div', {className: 'shop-main'}, el('strong', {textContent: p.email}), el('small', {textContent: p.profile})), form);
  }, 'Ninguém.');
}

$('source-form').onsubmit = guard(async event => {
  const form = event.target, body = Object.fromEntries(new FormData(form));
  body.uf = body.uf.toUpperCase();
  await api('POST', '/sources', body);
  form.reset();
  await load();
  say('Fonte cadastrada, a verificar.');
});
$('gap-form').onsubmit = guard(async event => {
  await api('POST', '/gaps', Object.fromEntries(new FormData(event.target)));
  event.target.reset();
  await load();
});

guard(async () => {
  await load();
  $('center').hidden = false;
  AdminShell.start();
})();
