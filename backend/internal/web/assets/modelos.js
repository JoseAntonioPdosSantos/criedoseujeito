'use strict';
const $ = id => document.getElementById(id);
const STATES = {new: 'Disponível', current: 'Em dia', update: 'Atualização disponível', own: 'Criado por você'};
let reviewing = null;

function say(text, error) {
  $('message').textContent = text;
  $('message').classList.toggle('error', !!error);
}
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(c => c !== null && c !== undefined && c !== false)); // a missing child is nothing, never the word "null"
  return node;
}
async function api(method, path, body) {
  const res = await fetch('/api/v1/shop' + path, {method,
    headers: body ? {'Content-Type': 'application/json'} : {}, body: body && JSON.stringify(body)});
  const data = res.status === 204 || res.status === 201 && !res.headers.get('content-type')?.includes('json') ? null : await res.json();
  if (res.status === 401) { location.assign('/painel'); throw new Error('Entre novamente.'); }
  if (!res.ok) throw new Error(data?.errors?.[0]?.message || data?.title || 'Não foi possível concluir.');
  return data;
}
const guard = fn => async event => {
  event?.preventDefault();
  try { await fn(event); } catch (e) { say(e.message, true); }
};

async function load() {
  const data = await api('GET', '/library');
  $('models').replaceChildren(...data.models.map(m => {
    const actions = [];
    if (m.state === 'new') {
      actions.push(el('button', {type: 'button', className: 'primary', textContent: 'Adicionar à minha loja', onclick: guard(async () => {
        await api('POST', `/library/${m.key}/add`);
        say(`${m.name} adicionado. Ele começa desligado: você define os preços e liga quando estiver pronto.`);
        await load();
      })}));
    }
    if (m.state !== 'new') {
      actions.push(el('a', {className: 'button', href: `/painel/modelos/editar?id=${encodeURIComponent(m.key)}`, textContent: 'Editar'}));
      const remove = el('button', {type: 'button', textContent: 'Remover', onclick: guard(async () => {
        if (!remove.dataset.armed) {
          remove.dataset.armed = '1'; remove.textContent = 'Confirmar: remover';
          setTimeout(() => { if (remove.isConnected) { delete remove.dataset.armed; remove.textContent = 'Remover'; } }, 4000);
          return;
        }
        await editCatalog(doc => { doc.productTypes = doc.productTypes.filter(t => t.id !== m.key); });
        say(`${m.name} removido da sua loja. ${m.state === 'own' ? '' : 'Você pode adicioná-lo de novo quando quiser.'}`);
        await load();
      })});
      actions.push(remove);
    }
    if (m.state === 'update') {
      actions.push(el('button', {type: 'button', className: 'primary', textContent: 'Ver o que mudou', onclick: guard(() => review(m))}));
    }
    return el('li', {className: 'model'},
      drawingPicture(m),
      el('div', {className: 'model-main'}, el('strong', {textContent: m.name}),
        el('small', {textContent: m.summary || m.commercial || ''}),
        m.state === 'current' || m.state === 'update' ? el('small', {textContent: `Sua cópia: versão ${m.shopVersion}${m.state === 'update' ? ` · a biblioteca está na ${m.latestVersion}` : ''}`}) : ''),
      el('span', {className: 'badge' + (m.state === 'update' ? ' warn' : m.state === 'new' ? ' off' : ''), textContent: STATES[m.state]}),
      ...actions);
  }));
}

// Changes the catalogue draft in a read, change, save round trip.
async function editCatalog(change) {
  const view = await api('GET', '/catalog');
  change(view.draft.document);
  return api('PUT', '/catalog', {revision: view.draft.revision, document: view.draft.document});
}
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 36) || 'produto';

$('create-form').onsubmit = guard(async e => {
  const name = $('new-name').value.trim();
  let id;
  await editCatalog(doc => {
    const taken = doc.productTypes.map(t => t.id);
    id = slug(name);
    for (let n = 2; taken.includes(id); n++) id = `${slug(name)}-${n}`;
    doc.productTypes.push({id, name, summary: '', active: false, position: doc.productTypes.length, baseCents: null, basePerKgCents: null,
      quantity: {min: 1, max: 20, step: 1}, groups: [{id: 'geral', name: 'Montagem', position: 0}], attributes: [], rules: []});
  });
  location.assign(`/painel/modelos/editar?id=${encodeURIComponent(id)}`);
});

async function review(m) {
  const data = await api('GET', `/library/${m.key}/changes`);
  reviewing = m;
  $('review').hidden = false;
  $('review-title').textContent = `${m.name}: da versão ${m.shopVersion} para a ${data.latestVersion}`;
  $('changes').replaceChildren(...(data.changes.length ? data.changes.map(c => el('li', {},
    el('label', {className: 'check'}, el('input', {type: 'checkbox', value: c.id, checked: !c.conflict}),
      c.label + (c.conflict ? ' · você mexeu nisto ou já pôs preço: aplicar substitui o que é seu' : '')))) :
    [el('li', {textContent: 'Nada a trazer para o seu modelo. Ao aplicar, ele passa para a versão nova.'})]));
  $('review').scrollIntoView({behavior: 'smooth'});
}

$('review-close').onclick = () => { $('review').hidden = true; };
$('review-form').onsubmit = guard(async () => {
  const ids = [...$('changes').querySelectorAll('input:checked')].map(i => i.value);
  const r = await api('POST', `/library/${reviewing.key}/apply`, {ids});
  say(`${r.applied.length} ${r.applied.length === 1 ? 'mudança aplicada' : 'mudanças aplicadas'}. Seu modelo está na versão nova.`);
  $('review').hidden = true;
  await load();
});

load().catch(e => say(e.message, true));
