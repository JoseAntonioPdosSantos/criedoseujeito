'use strict';
// "Modelos predefinidos" de um produto (decisão 0031): sugestões de montagem. Um modelo só guarda
// nome, descrição, fotos e as escolhas iniciais; opções, preços e alergênicos são do produto.
const $ = id => document.getElementById(id);
const productId = new URLSearchParams(location.search).get('produto');
const MAX_PHOTOS = 5;
let revision = 0, doc = null, type = null, review = {}, dirty = false;
let editing = null, isNew = false, original = null; // o modelo em edição e a cópia para cancelar

const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const say = (text, bad) => { $('message').textContent = text; $('message').classList.toggle('error', !!bad); };
async function api(method, path, body, raw) {
  const res = await fetch('/api/v1/shop' + path, {method, headers: body && !raw ? {'Content-Type': 'application/json'} : {}, body: raw || (body && JSON.stringify(body))});
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (res.status === 401) { location.assign('/painel'); throw new Error('Entre novamente.'); }
  if (!res.ok) { const e = new Error(data?.errors?.map(x => x.message).join(' ') || data?.title || 'Não foi possível concluir.'); e.status = res.status; throw e; }
  return data;
}
const setDirty = v => { dirty = v; $('save').disabled = !v; $('dirty').textContent = v ? 'Alterações não salvas' : 'Tudo salvo'; };
const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'modelo';
const uniqueId = base => { let id = slug(base), n = 2; while (type.presets.some(p => p.id === id)) id = `${slug(base).slice(0, 36)}-${n++}`; return id; };
const photoKey = (p, n = 1) => `${type.id}.${p.id}${n > 1 ? '.' + n : ''}`;
const photoUrl = (p, n = 1) => window.Contexto.url(`/api/v1/shop/products/${encodeURIComponent(photoKey(p, n))}/photo?t=${Date.now()}`);

async function load() {
  const view = await api('GET', '/catalog');
  revision = view.draft.revision; doc = view.draft.document;
  type = (doc.productTypes || []).find(t => t.id === productId);
  if (!type) { say('Produto não encontrado. Volte ao catálogo.', true); return false; }
  type.presets = type.presets || [];
  review = (await api('GET', '/catalog/presets-review')).review[type.id] || {};
  $('title').textContent = `Modelos de ${type.name}`;
  $('back').href = `/painel/modelos/editar?id=${encodeURIComponent(type.id)}&aba=modelos`;
  $('crumb-product').href = `/painel/modelos/editar?id=${encodeURIComponent(type.id)}`;
  $('crumb-product').textContent = type.name;
  return true;
}

async function save() {
  try {
    const view = await api('PUT', '/catalog', {revision, document: doc});
    revision = view.draft.revision; setDirty(false);
    review = (await api('GET', '/catalog/presets-review')).review[type.id] || {};
    say('Rascunho salvo. O cliente só vê depois de publicar.'); draw();
    return true;
  } catch (e) {
    say(e.status === 409 ? 'O catálogo mudou em outra tela. Recarregue a página.' : e.message, true);
    return false;
  }
}
$('save').onclick = save;
addEventListener('beforeunload', e => { if (dirty) e.preventDefault(); });

function move(p, delta) {
  const sorted = [...type.presets].sort((a, b) => a.position - b.position);
  const i = sorted.indexOf(p), j = i + delta;
  if (j < 0 || j >= sorted.length) return;
  [sorted[i], sorted[j]] = [sorted[j], sorted[i]];
  sorted.forEach((x, k) => { x.position = k; });
  setDirty(true); draw();
}
function armedDelete(p) {
  const b = el('button', {type: 'button', textContent: 'Excluir'});
  let armed = false;
  b.onclick = () => {
    if (!armed) { armed = true; b.textContent = 'Confirmar exclusão'; setTimeout(() => { armed = false; b.textContent = 'Excluir'; }, 4000); return; }
    type.presets = type.presets.filter(x => x !== p); setDirty(true); draw(); say('Modelo excluído do rascunho. As fotos dele saem quando você salvar e publicar.');
  };
  return b;
}
function duplicate(p) {
  const copy = structuredClone(p);
  copy.name = `${p.name} (cópia)`.slice(0, 80); copy.id = uniqueId(copy.name); copy.featured = false; copy.active = false;
  copy.position = Math.max(-1, ...type.presets.map(x => x.position)) + 1;
  type.presets.push(copy); setDirty(true); draw();
  say('Cópia criada desligada. As fotos não são copiadas: salve e envie as do novo modelo.');
}

function draw() {
  const list = [...type.presets].sort((a, b) => a.position - b.position);
  $('empty').hidden = list.length > 0;
  $('list').replaceChildren(...list.map(p => {
    const why = review[p.id];
    const pic = el('span', {className: 'nopic', ariaHidden: 'true'});
    const img = el('img', {src: photoUrl(p), alt: '', width: 72, height: 72});
    img.onerror = () => img.replaceWith(pic);
    return el('li', {className: 'pre-card', id: `pre-${p.id}`},
      img,
      el('div', {}, el('h3', {textContent: p.name}),
        ...(p.summary ? [el('p', {textContent: p.summary})] : []),
        el('p', {}, el('span', {className: 'pre-chip' + (p.active ? '' : ' off'), textContent: p.active ? 'Ligado' : 'Desligado'}),
          ...(p.featured ? [el('span', {className: 'pre-chip', textContent: '★ Destaque'})] : []),
          ...(why ? [el('span', {className: 'pre-chip warn', textContent: `Precisa de revisão: ${why}. O cliente não vê este modelo.`})] : []))),
      el('div', {className: 'pre-actions'},
        el('button', {type: 'button', textContent: 'Editar', onclick: () => open(p, false)}),
        el('button', {type: 'button', textContent: 'Duplicar', onclick: () => duplicate(p)}),
        el('button', {type: 'button', textContent: p.active ? 'Desligar' : 'Ligar', onclick: () => { p.active = !p.active; setDirty(true); draw(); }}),
        el('button', {type: 'button', textContent: p.featured ? 'Tirar destaque' : 'Destacar', onclick: () => { p.featured = !p.featured; setDirty(true); draw(); }}),
        el('button', {type: 'button', ariaLabel: `Subir ${p.name}`, textContent: '↑', onclick: () => move(p, -1)}),
        el('button', {type: 'button', ariaLabel: `Descer ${p.name}`, textContent: '↓', onclick: () => move(p, 1)}),
        armedDelete(p)));
  }));
}

// ---- editor de um modelo
const attrs = () => (type.attributes || []).filter(a => a.active && a.interaction !== 'split' && a.options.some(o => o.active)).sort((a, b) => a.position - b.position);
const answerOf = (a, tier = 0) => editing.selection.answers.find(x => x.attr === a.id && (x.tier || 0) === tier);
function setAnswer(a, tier, options, text) {
  const rest = editing.selection.answers.filter(x => !(x.attr === a.id && (x.tier || 0) === tier));
  if (a.interaction === 'text' ? text : options.length) rest.push(a.interaction === 'text' ? {attr: a.id, tier, text} : {attr: a.id, tier, options});
  editing.selection.answers = rest;
  estimate();
}
function answers() {
  const tiers = type.tiers ? Math.max(1, editing.selection.tiers || type.tiers.min) : 1;
  const nodes = [];
  if (type.tiers) {
    const sel = el('select', {id: 'f-tiers'}, ...Array.from({length: type.tiers.max - type.tiers.min + 1}, (_, i) => el('option', {value: type.tiers.min + i, textContent: `${type.tiers.min + i} andar(es)`})));
    sel.value = String(tiers);
    sel.onchange = () => { editing.selection.tiers = Number(sel.value); answers(); estimate(); };
    nodes.push(el('label', {textContent: 'Andares'}, sel));
  }
  for (const a of attrs()) {
    for (let tier = 0; tier < (a.repeat === 'tier' ? tiers : 1); tier++) {
      const legend = a.repeat === 'tier' && tiers > 1 ? `${a.name} (andar ${tier + 1})` : a.name;
      const cur = answerOf(a, tier);
      const chosen = new Set((cur?.options || []).map(o => o.id));
      const fs = el('fieldset', {className: 'pre-q'}, el('legend', {textContent: legend}));
      if (a.interaction === 'text') {
        const input = el('input', {value: cur?.text || '', maxLength: 200, ariaLabel: legend});
        input.oninput = () => setAnswer(a, tier, [], input.value.trim());
        fs.append(input);
      } else {
        const multi = a.interaction === 'multi' || a.interaction === 'layers';
        const name = `q-${a.id}-${tier}`;
        if (!multi) {
          const none = el('input', {type: 'radio', name, checked: chosen.size === 0});
          none.onchange = () => setAnswer(a, tier, []);
          fs.append(el('label', {}, none, 'Deixar para o cliente escolher'));
        }
        for (const o of a.options.filter(o => o.active)) {
          if (o.charge === 'per_unit') continue; // a quantidade é escolhida pelo cliente
          const input = el('input', {type: multi ? 'checkbox' : 'radio', name, checked: chosen.has(o.id)});
          input.onchange = () => {
            const ids = multi ? [...fs.querySelectorAll('input:checked')].map(x => x.dataset.id).filter(Boolean) : input.checked ? [o.id] : [];
            setAnswer(a, tier, ids.map(id => ({id})));
          };
          input.dataset.id = o.id;
          fs.append(el('label', {}, input, o.name));
        }
      }
      nodes.push(fs);
    }
  }
  $('answers').replaceChildren(...(nodes.length ? nodes : [el('p', {className: 'hint', textContent: 'Este produto ainda não tem opções ligadas para escolher.'})]));
}
let asked = 0;
async function estimate() {
  const n = ++asked;
  $('estimate').textContent = 'Calculando…';
  try {
    const r = await api('POST', '/catalog/preset-estimate', {productId: type.id, selection: editing.selection});
    if (n !== asked) return;
    const parts = [];
    if (r.problem) parts.push(el('strong', {textContent: 'Precisa de ajuste: '}), r.problem);
    else {
      parts.push(el('strong', {textContent: r.unitCents != null ? `Estimativa: R$ ${Dinheiro.format(r.unitCents)}` : 'Estimativa ainda incompleta'}));
      if (r.missing.length) parts.push(el('p', {textContent: `O cliente ainda escolhe: ${r.missing.join(', ')}.`}));
      const al = r.allergens;
      if (al) parts.push(el('p', {textContent: al.contains?.length || al.mayContain?.length ? `Alergênicos: contém ${(al.contains || []).join(', ') || '—'}; pode conter ${(al.mayContain || []).join(', ') || '—'}.` : al.unknown ? 'Alergênicos ainda não conferidos.' : 'Sem alergênicos declarados nas opções escolhidas.'}),
        el('p', {className: 'hint', textContent: 'O preço e os alergênicos são do produto e recalculam quando o cliente muda algo. A representação do bolo é aproximada.'}));
    }
    $('estimate').replaceChildren(...parts);
  } catch (e) { if (n === asked) $('estimate').textContent = e.message; }
}
function photos() {
  const saved = type.presets.includes(editing) && !isNew;
  $('photos-hint').hidden = saved;
  $('photos').replaceChildren(...(saved ? Array.from({length: MAX_PHOTOS}, (_, i) => i + 1).map(n => {
    const img = el('img', {src: photoUrl(editing, n), alt: '', width: 104, height: 104});
    const slot = el('figure', {className: 'pre-photo', id: `ph-${n}`});
    const up = el('input', {type: 'file', accept: 'image/jpeg,image/png,image/webp', ariaLabel: n === 1 ? 'Enviar foto principal' : `Enviar foto extra ${n - 1}`});
    up.onchange = async () => {
      if (!up.files[0]) return;
      try { await api('PUT', `/products/${encodeURIComponent(photoKey(editing, n))}/photo`, {}, await Foto.reduzir(up.files[0])); say('Foto enviada. Ela vai para o cliente quando você publicar.'); photos(); draw(); }
      catch (e) { say(e.message, true); }
    };
    const rm = el('button', {type: 'button', textContent: 'Remover', onclick: async () => {
      try { await api('DELETE', `/products/${encodeURIComponent(photoKey(editing, n))}/photo`); photos(); draw(); } catch (e) { say(e.message, true); }
    }});
    img.onerror = () => { img.replaceWith(el('span', {className: 'nopic', ariaHidden: 'true'})); rm.hidden = true; };
    slot.append(img, el('figcaption', {textContent: n === 1 ? 'Foto principal' : `Extra ${n - 1}`}), up, rm);
    return slot;
  }) : []));
}
function open(p, fresh) {
  isNew = fresh; original = structuredClone(p); editing = p;
  if (fresh) type.presets.push(p);
  $('form-title').textContent = fresh ? 'Novo modelo' : `Editar ${p.name}`;
  $('f-name').value = p.name; $('f-summary').value = p.summary || '';
  $('f-active').checked = p.active; $('f-featured').checked = !!p.featured;
  $('form').hidden = false; $('new').disabled = true;
  answers(); photos(); estimate();
  $('f-name').focus();
  $('form').scrollIntoView({block: 'start'});
}
function close() { editing = null; $('form').hidden = true; $('new').disabled = false; draw(); }
$('new').onclick = () => open({id: '', name: '', summary: '', active: false, featured: false, position: Math.max(-1, ...type.presets.map(x => x.position)) + 1,
  selection: {quantity: 0, answers: []}}, true);
$('f-cancel').onclick = () => {
  if (isNew) type.presets = type.presets.filter(x => x !== editing); else Object.assign(editing, original);
  close();
};
$('f-ok').onclick = async () => {
  const name = $('f-name').value.trim();
  if (!name) { say('Dê um nome ao modelo.', true); $('f-name').focus(); return; }
  if (type.presets.some(x => x !== editing && x.name.trim().toLowerCase() === name.toLowerCase())) { say('Já existe um modelo com este nome.', true); return; }
  editing.name = name; editing.summary = $('f-summary').value.trim();
  editing.active = $('f-active').checked; editing.featured = $('f-featured').checked;
  if (!editing.id) editing.id = uniqueId(name);
  setDirty(true);
  if (await save()) { const wasNew = isNew; isNew = false; if (wasNew) { say('Modelo salvo. Agora você pode enviar as fotos dele.'); open(editing, false); } else close(); }
};

(async () => {
  try {
    if (!productId || !(await load())) return;
    draw(); setDirty(false);
    // Coming from the product's tab "Modelos prontos" with one chosen: open it for editing.
    const wanted = decodeURIComponent(location.hash.replace(/^#pre-/, ''));
    const target = location.hash.startsWith('#pre-') && type.presets.find(p => p.id === wanted);
    if (target) open(target, false);
  } catch (e) { say(e.message, true); }
})();
