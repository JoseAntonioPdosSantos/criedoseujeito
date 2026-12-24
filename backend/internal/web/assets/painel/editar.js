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
let editorApi = null, readiness = null;
function load(view) {
  revision = view.draft.revision;
  doc = view.draft.document;
  type = doc.productTypes.find(t => t.id === id);
  return view;
}

// persist saves the draft and returns what the server says now: every indicator on the page, and
// the central, are drawn from that answer and from nothing else.
async function persist() {
  const view = await api('PUT', '/catalog', {revision, document: doc});
  revision = view.draft.revision; // the editor keeps working on the same objects
  setDirty(false);
  readiness.update(view);
  return view;
}
async function save() {
  try {
    await persist();
    say('Rascunho salvo. O cliente só vê depois de publicar.');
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
    $('crumb-name').textContent = type.name;
    const photoPath = `/api/v1/shop/products/${encodeURIComponent(type.id)}/photo`;
    const photo = {
      url: () => window.Contexto.url(`${photoPath}?t=${Date.now()}`),
      async upload(file) {
        const res = await fetch(photoPath, {method: 'PUT', body: await Foto.reduzir(file)});
        if (!res.ok) throw new Error((await res.json().catch(() => null))?.title || 'Não foi possível enviar a foto.');
      },
      async remove() {
        const res = await fetch(photoPath, {method: 'DELETE'});
        if (!res.ok) throw new Error('Não foi possível remover a foto.');
      },
    };
    const categories = (doc.productTypes || []).filter(t => t.id !== type.id).map(t => t.category).filter(Boolean);
    readiness = Prontidao.center({productId: id, host: $('readiness'), getType: () => type, editor: () => editorApi, persist, publishHref: '/painel/catalogo', allergens: ProductEditor.allergens});
    const params = new URLSearchParams(location.search);
    const presetsHref = `/painel/modelos-predefinidos?produto=${encodeURIComponent(type.id)}`;
    const review = (await api('GET', '/catalog/presets-review').catch(() => ({review: {}}))).review[type.id] || {};
    const tabs = {presetsHref, presetReview: review, current: params.get('aba'), onTab: k => { params.set('aba', k); history.replaceState(null, '', `${location.pathname}?${params}`); }};
    editorApi = ProductEditor.mount($('editor'), type, {vocab: lib.vocab, notify: say, photo, categories, readiness, tabs, onChange: () => { setDirty(true); say(''); }});
    $('publish-top').onclick = async e => { const from = e.currentTarget; if (dirty) await save(); readiness.publish(from); };
    setDirty(false);
    readiness.update(view);
    if (editorApi.zeroed) { setDirty(true); await save(); } // prices that were empty now are R$ 0,00, and kept
    if (new URLSearchParams(location.search).get('central')) readiness.open();
  } catch (e) { say(e.message, true); }
})();
