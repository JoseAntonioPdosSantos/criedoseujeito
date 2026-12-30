'use strict';
// Theme Studio: a biblioteca global de temas de identidade (decisão 0035). Só a administração da plataforma
// escreve; cada tema são quatro cores validadas pelo servidor, com a mesma conta que vale para as lojas.
// Usa $, el, api, say e guard de admin.js (carregado antes). Nada daqui vira CSS que não seja #RRGGBB.
(() => {
  const COLORS = [
    ['primary', 'Cor principal', 'Textos, botões e menu. Precisa contrastar com o fundo.', '#29132F'],
    ['secondary', 'Cor secundária', 'Item ativo do menu e contorno de foco.', '#713453'],
    ['accent', 'Cor de destaque', 'Detalhes e marcações.', '#C58B68'],
    ['background', 'Cor de fundo', 'Precisa ser clara.', '#FAF7F5'],
  ];
  const STATUS = {DRAFT: 'Rascunho', PUBLISHED: 'Publicado', ARCHIVED: 'Arquivado'};
  const HEX = /^#[0-9A-Fa-f]{6}$/;
  const P = '/theme-templates';
  let open = null;      // o tema aberto no editor (null: nenhum; {id:null}: novo)
  let timer = 0, seq = 0;

  const colorsOf = () => Object.fromEntries(COLORS.map(([k]) => [k, $(`tc-t-${k}`).value.trim().toUpperCase()]));
  const swatches = (c) => COLORS.map(([k, , , d]) => {
    const s = el('span', {title: k});
    s.style.setProperty('background', HEX.test(c?.[k] || '') ? c[k] : d);
    return s;
  });

  // ---- lista
  async function list() {
    const q = new URLSearchParams();
    if ($('theme-q').value.trim()) q.set('q', $('theme-q').value.trim());
    if ($('theme-status').value) q.set('status', $('theme-status').value);
    const out = await api('GET', P + (q.size ? '?' + q : ''));
    const c = out.counts;
    $('theme-metrics').replaceChildren(metric('Publicados', c.published, 'check', 'Disponíveis para escolha'),
      metric('Rascunhos', c.draft, 'case', 'Aguardam publicação'), metric('Arquivados', c.archived, 'books', 'Fora das novas escolhas'));
    $('theme-counts').textContent = `${c.total} temas: ${c.published} publicados, ${c.draft} rascunhos, ${c.archived} arquivados.`;
    $('theme-empty').hidden = out.templates.length > 0;
    $('theme-list').replaceChildren(...out.templates.map(card));
  }

  function card(t) {
    const shown = t.published || {name: t.draft.name, colors: t.draft.colors};
    const edit = el('button', {type: 'button', textContent: 'Abrir', ariaLabel: `Abrir o tema ${t.draft.name}`});
    edit.onclick = guard(() => openTheme(t.id));
    const badges = el('span', {className: 'theme-badges'},
      el('span', {className: 'badge' + (t.status === 'PUBLISHED' ? '' : ' warn'), textContent: STATUS[t.status]}),
      t.origin === 'import' ? el('span', {className: 'badge warn', textContent: 'proposto por importação: revise antes de publicar', title: 'Cores sugeridas por um agente de importação de uma loja'}) : null,
      t.published ? el('span', {className: 'badge', textContent: `versão ${t.published.version}`}) : null,
      t.published && t.pending && t.status !== 'ARCHIVED' ? el('span', {className: 'badge warn', textContent: 'alterações não publicadas'}) : null);
    const sw = el('div', {className: 'swatches', ariaHidden: 'true'}, ...swatches(shown.colors));
    return el('li', {className: 'theme-card'}, sw, el('div', {className: 'theme-meta'},
      el('strong', {textContent: t.draft.name}), el('small', {textContent: t.slug}),
      t.draft.description ? el('p', {textContent: t.draft.description}) : null, badges), edit);
  }

  // ---- editor
  function buildEditor() {
    $('theme-colors').replaceChildren(...COLORS.map(([key, label, help, d]) => {
      const picker = el('input', {type: 'color', id: `tc-c-${key}`, ariaLabel: `${label}: seletor`});
      const text = el('input', {type: 'text', id: `tc-t-${key}`, maxLength: 7, placeholder: d, autocomplete: 'off', spellcheck: false, ariaLabel: `${label} em hexadecimal`});
      const note = el('span', {className: 'field-note', id: `tc-n-${key}`});
      picker.oninput = () => { text.value = picker.value.toUpperCase(); changed(); };
      text.oninput = () => { if (HEX.test(text.value.trim())) picker.value = text.value.trim().toLowerCase(); changed(); };
      return el('div', {className: 'color'}, picker, el('div', {className: 'cname'}, label, el('small', {textContent: help})), el('div', {className: 'row2'}, text, note));
    }));
    for (const id of ['theme-name', 'theme-desc']) $(id).oninput = changed;
  }

  function fillEditor(t) {
    open = t;
    $('theme-form').hidden = false;
    $('theme-title').textContent = t.id ? `Tema: ${t.draft.name}` : 'Novo tema';
    $('theme-name').value = t.draft.name;
    $('theme-desc').value = t.draft.description;
    $('theme-slug').value = t.slug || '';
    $('theme-slug').readOnly = !!t.id; // o identificador é estável: não muda depois de criado
    for (const [k, , , d] of COLORS) {
      const v = t.draft.colors[k] || '';
      $(`tc-t-${k}`).value = v;
      $(`tc-c-${k}`).value = HEX.test(v) ? v.toLowerCase() : d.toLowerCase();
    }
    const saved = !!t.id;
    $('theme-publish').hidden = $('theme-duplicate').hidden = $('theme-archive').hidden = !saved;
    $('theme-state').textContent = !saved ? 'Novo, ainda não salvo' :
      t.status === 'ARCHIVED' ? 'Arquivado: as lojas não veem este tema' :
      !t.published ? 'Rascunho: ainda não publicado' :
      t.pending ? `Publicado (versão ${t.published.version}) com alterações não publicadas` : `Publicado (versão ${t.published.version}), sem alterações`;
    const archived = t.status === 'ARCHIVED';
    $('theme-archive').textContent = archived ? 'Restaurar' : 'Arquivar';
    $('theme-archive').dataset.action = archived ? 'restore' : 'archive';
    for (const id of ['theme-name', 'theme-desc', 'theme-slug', ...COLORS.map(([k]) => `tc-t-${k}`), ...COLORS.map(([k]) => `tc-c-${k}`), 'theme-save'])
      $(id).disabled = archived && id !== 'theme-slug';
    $('theme-publish').disabled = archived || (!!t.published && !t.pending);
    showChecks({findings: t.findings || [], tokens: t.tokens, pairs: t.pairs});
    history(t);
  }

  // As achadas, a prévia e os contrastes vêm do servidor: a mesma verificação que vale para publicar.
  function changed() {
    $('theme-state-edit').textContent = 'Alterações não salvas';
    clearTimeout(timer);
    timer = setTimeout(guard(validate), 250);
  }
  async function validate() {
    const mine = ++seq;
    const out = await api('POST', P + '/validate', {colors: colorsOf()}).catch(() => null);
    if (mine === seq && out) showChecks(out);
  }

  function showChecks(out) {
    const found = out.findings || [];
    for (const [k] of COLORS) {
      const f = found.filter(x => x.field === `colors.${k}`);
      const n = $(`tc-n-${k}`);
      n.textContent = f.map(x => (x.level === 'error' ? 'Erro: ' : 'Atenção: ') + x.message).join(' ');
      n.className = 'field-note' + (f.some(x => x.level === 'error') ? ' err' : f.length ? ' warn' : '');
    }
    const errors = found.filter(x => x.level === 'error').length;
    $('theme-blocked').textContent = errors ? `${errors === 1 ? 'Há 1 problema' : `Há ${errors} problemas`} que impede a publicação.` : 'As cores podem ser publicadas.';
    $('theme-pairs').replaceChildren(...(out.pairs || []).map(p => el('li', {className: p.ok ? 'ok' : 'low'},
      el('span', {textContent: p.label}), el('span', {textContent: `${String(p.ratio).replace('.', ',')} para 1 (mínimo ${String(p.min).replace('.', ',')})`}))));
    const pv = $('theme-preview');
    for (const p of [...pv.style]) if (p.startsWith('--')) pv.style.removeProperty(p);
    for (const [k, v] of Object.entries(out.tokens || {})) if (/^--[a-z-]+$/.test(k) && HEX.test(v)) pv.style.setProperty(k, v);
    $('theme-preview-name').textContent = $('theme-name').value || 'Nome da loja';
  }

  function history(t) {
    const box = $('theme-versions');
    box.replaceChildren();
    if (!t.id) return;
    api('GET', `${P}/${t.id}/revisions`).then(out => {
      if (open?.id !== t.id) return;
      box.replaceChildren(...out.revisions.map(r => el('li', {},
        el('div', {className: 'swatches', ariaHidden: 'true'}, ...swatches(r.colors)),
        el('span', {textContent: `Versão ${r.version}: ${r.name}, publicada em ${Fuso.date(r.createdAt)}`}))));
      if (!out.revisions.length) box.append(el('li', {textContent: 'Nenhuma versão publicada ainda.'}));
    }).catch(() => {});
  }

  async function openTheme(id) {
    fillEditor(await api('GET', `${P}/${id}`));
    $('theme-state-edit').textContent = '';
  }

  const body = () => ({name: $('theme-name').value, description: $('theme-desc').value, colors: colorsOf()});

  async function save() {
    const out = open.id
      ? await api('PUT', `${P}/${open.id}/draft`, {revision: open.revision, ...body()})
      : await api('POST', P, {slug: $('theme-slug').value.trim(), ...body()});
    fillEditor(out);
    $('theme-state-edit').textContent = '';
    say('Rascunho salvo. As lojas só veem o que for publicado.');
    await list();
  }
  async function act(action, text) {
    const out = await api('POST', `${P}/${open.id}/${action}`, action === 'publish' ? {revision: open.revision} : undefined);
    if (action === 'duplicate') { await list(); fillEditor(out); say(text); return; }
    fillEditor(out);
    say(text);
    await list();
  }

  // Cada operação do editor refaz a lista; um conflito (outra pessoa mexeu) recarrega o tema.
  const run = fn => guard(async () => {
    try { await fn(); } catch (e) {
      if (open?.id && /Outra pessoa|THEME_CHANGED/.test(e.message)) await openTheme(open.id);
      throw e;
    }
  });

  $('new-theme').onclick = () => {
    fillEditor({id: null, slug: '', status: 'DRAFT', revision: 0, pending: true, published: null,
      draft: {name: '', description: '', colors: {primary: '#29132F', secondary: '#713453', accent: '#C58B68', background: '#FAF7F5'}}});
    $('theme-state-edit').textContent = '';
    guard(validate)();
    $('theme-name').focus();
  };
  $('theme-save').onclick = run(save);
  $('theme-publish').onclick = run(async () => {
    if ($('theme-state-edit').textContent) await save(); // publica o que está na tela, depois de salvar
    await act('publish', 'Tema publicado. As lojas já podem escolher esta versão; as que já escolheram um tema não mudam.');
  });
  $('theme-duplicate').onclick = run(() => act('duplicate', 'Cópia criada como rascunho.'));
  $('theme-archive').onclick = run(() => act($('theme-archive').dataset.action,
    $('theme-archive').dataset.action === 'archive' ? 'Tema arquivado. As lojas que já usam as cores dele não mudam.' : 'Tema restaurado.'));
  $('theme-close').onclick = () => { open = null; $('theme-form').hidden = true; };
  $('theme-filter').onsubmit = e => e.preventDefault();
  $('theme-q').oninput = () => { clearTimeout(timer); timer = setTimeout(guard(list), 250); };
  $('theme-status').onchange = guard(list);

  buildEditor();
  // A lista carrega quando a administração entra (admin.js mostra #home); antes disso a API responde 401.
  window.loadThemes = guard(list);
})();
