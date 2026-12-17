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
let editorApi = null;
const mk = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
// The server says each pending item as "Product › Step › Option: what is wrong". Here it becomes
// a short list by step, each item with a button that goes straight to the field.
function parsePending(text) {
  let rest = text.slice(type.name.length);
  let path = [];
  if (rest.startsWith(' › ')) {
    const cut = rest.indexOf(': ');
    path = (cut < 0 ? rest : rest.slice(0, cut)).slice(3).split(' › ');
    rest = cut < 0 ? '' : rest.slice(cut);
  }
  let msg = rest.replace(/^: /, '').trim();
  const kind = /alergên/i.test(msg) ? 'allergen' : /preço|valor/i.test(msg) ? 'price' : 'other';
  const nice = [[/^falta o preço$/i, 'sem preço'], [/^falta o preço em (\d+) tamanho\(s\)$/i, (_, n) => `sem preço em ${plural(Number(n), 'tamanho', 'tamanhos')}`],
    [/^revise os alergênicos$/i, 'alergênicos por conferir'], [/^é obrigatório e não tem opções ativas$/i, 'é obrigatória, mas não tem opções ativas']];
  for (const [re, to] of nice) if (re.test(msg)) { msg = msg.replace(re, to); break; }
  return {step: path[0] || '', option: path[1] || '', msg: msg ? msg[0].toLowerCase() + msg.slice(1) : '', kind, raw: text};
}

// Where each kind of pending is solved, said plainly, and the shortcut that clears many at once.
const KINDS = {
  price: {title: 'Preços', how: 'Digite o valor de cada opção. Se quiser começar por R$ 0,00 e ajustar depois, use o atalho em lote.',
    bulk: {label: 'Resolver em lote', section: 'lote'}},
  allergen: {title: 'Alergênicos', how: 'Abra a opção, confira o que ela contém e marque “Já conferi”. Só você pode afirmar o que há na receita.',
    bulk: {label: 'Conferir em lote', section: 'lote'}},
  other: {title: 'Ajustes da montagem', how: 'Corrija a etapa ou a regra indicada.'},
};
// Pendings that belong to the whole shop, not to this product, are solved on the catalogue page.
const ELSEWHERE = /modelo de preço|ao menos um produto|zona|entrega|plano|limite/i;

function problems(list) {
  const box = $('problems');
  // What still blocks selling this product, as the server says it (only when it is on).
  const mine = (list || []).filter(p => type.name && p.startsWith(type.name));
  const shop = type.active ? (list || []).filter(p => !p.startsWith(type.name) && ELSEWHERE.test(p)) : [];
  box.hidden = mine.length + shop.length === 0;
  if (box.hidden) { box.replaceChildren(); sessionStorage.removeItem(`pend-${id}`); return; }
  const items = mine.map(parsePending);
  const first = Math.max(Number(sessionStorage.getItem(`pend-${id}`)) || 0, items.length);
  sessionStorage.setItem(`pend-${id}`, String(first));
  const done = first - items.length;
  const wasOpen = box.querySelector('details')?.open;
  const go = it => {
    const section = it.step ? '' : it.kind === 'price' ? 'produto' : /regra/i.test(it.raw) ? 'regras' : /andar|peso/i.test(it.raw) ? 'montagem' : 'produto';
    if (!editorApi?.reveal({step: it.step, option: it.option, price: it.kind === 'price', allergens: it.kind === 'allergen', section})) say('Não consegui localizar este item na tela. Confira as etapas e as opções do produto.', true);
  };
  const order = ['price', 'allergen', 'other'].map(k => [k, items.filter(i => i.kind === k)]).filter(([, l]) => l.length);
  const bar = mk('div', {className: 'pending-progress', role: 'progressbar', ariaLabel: 'Pendências resolvidas',
    ariaValueMin: '0', ariaValueMax: String(first), ariaValueNow: String(done)}, mk('span', {style: `width:${first ? Math.round(done * 100 / first) : 0}%`}));
  const details = mk('details', {open: wasOpen ?? true},
    mk('summary', {}, mk('strong', {textContent: 'Falta para vender este produto'}),
      mk('span', {className: 'pending-count', textContent: plural(items.length + shop.length, 'pendência', 'pendências')})),
    first > items.length ? mk('p', {className: 'hint', textContent: `${done} de ${first} resolvidas. Salve o rascunho para atualizar a lista.`}) : mk('p', {className: 'hint', textContent: 'Resolva abaixo e salve o rascunho: a lista se atualiza sozinha.'}),
    bar,
    items.length ? mk('div', {className: 'pending-bar'}, mk('button', {type: 'button', className: 'primary', textContent: 'Corrigir a próxima', onclick: () => go(items[0])})) : null,
    ...order.map(([k, list]) => {
      const info = KINDS[k];
      const steps = new Map();
      for (const it of list) (steps.get(it.step || 'Produto') || steps.set(it.step || 'Produto', []).get(it.step || 'Produto')).push(it);
      return mk('section', {className: 'pending-group'},
        mk('h3', {}, info.title, mk('small', {textContent: ` · ${plural(list.length, 'item', 'itens')}`})),
        mk('p', {className: 'pending-how', textContent: info.how}),
        info.bulk ? mk('button', {type: 'button', className: 'pending-bulk', textContent: info.bulk.label, onclick: () => editorApi?.reveal({section: info.bulk.section})}) : null,
        ...[...steps].map(([step, rows]) => mk('div', {className: 'pending-step'},
          mk('h4', {textContent: step}),
          mk('ul', {}, ...rows.map(it => mk('li', {},
            mk('span', {className: 'pending-text'}, ...(it.option ? [mk('strong', {textContent: it.option}), ` ${it.msg}`] : [it.msg || it.raw])),
            mk('button', {type: 'button', textContent: 'Corrigir', ariaLabel: `Corrigir ${[it.step, it.option].filter(Boolean).join(' › ') || 'produto'}: ${it.msg}`, onclick: () => go(it)})))))));
    }),
    shop.length ? mk('section', {className: 'pending-group pending-elsewhere'},
      mk('h3', {}, 'Resolva em outra tela'),
      mk('p', {className: 'pending-how', textContent: 'Estes itens são da loja toda e não se resolvem aqui.'}),
      mk('ul', {}, ...shop.map(t => mk('li', {}, mk('span', {className: 'pending-text', textContent: t}),
        mk('a', {className: 'button', href: '/painel/catalogo', textContent: 'Ir ao catálogo'}))))) : null);
  box.replaceChildren(details);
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
    editorApi = ProductEditor.mount($('editor'), type, {vocab: lib.vocab, notify: say, photo, categories, onChange: () => { setDirty(true); say(''); }});
    setDirty(false);
    problems(view.problems);
    if (editorApi.zeroed) { setDirty(true); await save(); } // prices that were empty now are R$ 0,00, and kept
  } catch (e) { say(e.message, true); }
})();
