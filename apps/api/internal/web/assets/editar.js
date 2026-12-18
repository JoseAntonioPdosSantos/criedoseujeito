'use strict';
const $ = id => document.getElementById(id);
const id = new URLSearchParams(location.search).get('id');
let revision = 0, doc = null, type = null, dirty = false;

function say(text, error) {
  $('message').textContent = text;
  $('message').classList.toggle('error', !!error);
}
async function api(method, path, body) {
  const res = await fetch('/api/v1/shop' + path, {method,
    headers: body ? {'Content-Type': 'application/json'} : {}, body: body && JSON.stringify(body)});
  const data = res.status === 204 ? null : await res.json();
  if (res.status === 401) { location.assign('/painel'); throw new Error('Entre novamente.'); }
  if (!res.ok) {
    const e = new Error(data.errors?.map(x => x.message).join(' ') || data.title || 'Não foi possível salvar.');
    e.status = res.status;
    throw e;
  }
  return data;
}
function setDirty(v) {
  dirty = v;
  $('save').disabled = !v;
  $('dirty').textContent = v ? 'Alterações não salvas' : 'Tudo salvo';
}
function problems(list) {
  // What still blocks selling this product, as the server says it (only when it is on).
  const mine = (list || []).filter(p => type.name && p.startsWith(type.name));
  $('problems').hidden = mine.length === 0;
  if (!mine.length) { $('problems').replaceChildren(); return; }
  const ul = document.createElement('ul');
  ul.append(...mine.map(p => Object.assign(document.createElement('li'), {textContent: p})));
  $('problems').replaceChildren(Object.assign(document.createElement('strong'), {textContent: 'Falta para vender este produto'}), ul);
}
function load(view) {
  revision = view.draft.revision;
  doc = view.draft.document;
  type = doc.productTypes.find(t => t.id === id);
  return view;
}

async function save() {
  try {
    const view = await api('PUT', '/catalog', {revision, document: doc});
    revision = view.draft.revision; // the editor keeps working on the same objects
    setDirty(false);
    say('Rascunho salvo. O cliente só vê depois de publicar.');
    problems(view.problems);
  } catch (e) {
    say(e.status === 409 ? 'O catálogo mudou em outra tela. Recarregue a página para não perder nada do que já foi salvo.' : e.message, true);
  }
}
$('save').onclick = save;
addEventListener('beforeunload', e => { if (dirty) e.preventDefault(); });

(async () => {
  try {
    const [view, lib] = await Promise.all([api('GET', '/catalog'), api('GET', '/library')]);
    load(view);
    if (!type) { say('Produto não encontrado. Volte à lista de modelos.', true); return; }
    $('title').textContent = type.name;
    $('presets-link').href = `/painel/modelos-predefinidos?produto=${encodeURIComponent(type.id)}`;
    const photoPath = `/api/v1/shop/products/${encodeURIComponent(type.id)}/photo`;
    const photo = {
      url: () => `${photoPath}?t=${Date.now()}`,
      async upload(file) {
        const res = await fetch(photoPath, {method: 'PUT', body: file});
        if (!res.ok) throw new Error((await res.json().catch(() => null))?.title || 'Não foi possível enviar a foto.');
      },
      async remove() {
        const res = await fetch(photoPath, {method: 'DELETE'});
        if (!res.ok) throw new Error('Não foi possível remover a foto.');
      },
    };
    const categories = (doc.productTypes || []).filter(t => t.id !== type.id).map(t => t.category).filter(Boolean);
    ProductEditor.mount($('editor'), type, {vocab: lib.vocab, notify: say, photo, categories, onChange: () => { setDirty(true); say(''); }});
    setDirty(false);
    problems(view.problems);
  } catch (e) { say(e.message, true); }
})();
