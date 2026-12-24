'use strict';
// The shop's products, each edited in the visual editor. Shares the helpers of catalogo.js.
const typesOn = () => (doc.productTypes || []).filter(t => t.active).length;

// What still stops a product from being published: options without a price or with allergens to check.
function typeIssues(t) {
  let n = 0;
  // The columns of the price tables: each size sold by the unit, and the kilo.
  const columns = [...new Set(t.attributes.filter(a => a.active && a.interaction === 'size')
    .flatMap(a => a.options.filter(o => o.active).map(o => o.byWeight ? '*' : o.id)))];
  const filled = c => !!c && (c.off || c.onRequest || (c.cents !== null && c.cents !== undefined));
  for (const a of t.attributes) {
    if (!a.active) continue;
    for (const o of a.options) {
      if (!o.active) continue;
      if (o.charge === 'by_size') { if (!columns.length || columns.some(c => !filled(o.prices?.[c]))) n++; }
      else if (a.interaction !== 'split' && o.charge !== 'on_request' && o.priceCents == null) n++;
      if (o.edible && !o.allergensReviewed) n++;
    }
  }
  if (t.baseCents == null && t.basePerKgCents == null && !t.priceOnRequest && !t.attributes.some(a => a.options.some(o => o.active && (o.priceCents > 0 || Object.values(o.prices || {}).some(c => c.cents > 0))))) n++;
  return n;
}

const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const nameKey = s => fold(s).replace(/[^a-z0-9]+/g, '');
const slugOf = s => fold(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 34).replace(/-+$/, '') || 'produto';

// The shop's own photo when it has one; the stock drawing otherwise.
function cardPicture(t, photos) {
  const ph = photos[t.id];
  if (!ph || ph.removed || !ph.url) return drawingPicture(t);
  const img = el('img', {className: 'kind-photo', src: window.Contexto ? window.Contexto.url(ph.url) : ph.url, alt: '', width: 56, height: 56, loading: 'lazy'});
  img.onerror = () => img.replaceWith(drawingPicture(t));
  return img;
}

// What the shop must confirm before a product with allergens to check can go out.
const pendingAllergens = t => t.attributes.flatMap(a => a.active ? a.options.filter(o => o.active && o.edible && !o.allergensReviewed).map(o => ({a, o})) : []);

function reviewDialog(t, done) {
  const rows = pendingAllergens(t);
  const names = list => (list?.length ? list.join(', ') : 'nenhum marcado');
  const ok = el('input', {type: 'checkbox', id: 'review-ok'});
  const go = el('button', {type: 'button', className: 'primary', textContent: `Marcar ${rows.length} como revisadas`, disabled: true});
  ok.onchange = () => { go.disabled = !ok.checked; };
  const dlg = el('dialog', {className: 'review', ariaLabel: `Conferir alergênicos de ${t.name}`},
    el('h2', {textContent: 'Conferir alergênicos'}),
    el('p', {className: 'hint', textContent: `${t.name}: confira o que cada opção leva. Quem compra com restrição confia nesta lista.`}),
    el('ul', {className: 'review-list'}, ...rows.map(({a, o}) => el('li', {}, el('strong', {textContent: `${a.name}: ${o.name}`}),
      el('small', {textContent: ` · contém: ${names(o.contains)} · pode conter: ${names(o.mayContain)}`})))),
    el('label', {className: 'review-confirm'}, ok, ' Conferi o que cada opção leva. Opções com "nenhum marcado" serão apresentadas como sem alergênicos.'),
    el('div', {className: 'actions'}, go, el('button', {type: 'button', textContent: 'Cancelar', onclick: () => dlg.close()})));
  dlg.onclose = () => dlg.remove();
  go.onclick = () => { for (const {o} of rows) o.allergensReviewed = true; dlg.close(); done(); };
  document.body.append(dlg);
  dlg.showModal();
}

function duplicateDialog(t, done) {
  const input = el('input', {type: 'text', maxLength: 80, value: `${t.name} (cópia)`, id: 'dup-name'});
  const msg = el('p', {className: 'message', role: 'alert'});
  const go = el('button', {type: 'button', className: 'primary', textContent: 'Duplicar'});
  const dlg = el('dialog', {className: 'review', ariaLabel: `Duplicar ${t.name}`},
    el('h2', {textContent: 'Duplicar produto'}),
    el('p', {className: 'hint', textContent: 'A cópia leva as mesmas etapas e opções, nasce desligada e sem foto. Dê um nome diferente.'}),
    el('label', {}, 'Nome da cópia', input), msg,
    el('div', {className: 'actions'}, go, el('button', {type: 'button', textContent: 'Cancelar', onclick: () => dlg.close()})));
  dlg.onclose = () => dlg.remove();
  go.onclick = () => {
    const name = input.value.trim();
    if (!name || !nameKey(name)) { msg.textContent = 'Dê um nome com letras ou números.'; return; }
    if ((doc.productTypes || []).some(x => nameKey(x.name) === nameKey(name))) { msg.textContent = 'Já existe um produto com esse nome.'; return; }
    const ids = new Set(doc.productTypes.map(x => x.id));
    let id = slugOf(name), n = 2;
    while (ids.has(id)) id = `${slugOf(name).slice(0, 36)}-${n++}`;
    const copy = JSON.parse(JSON.stringify(t));
    Object.assign(copy, {id, name, active: false, featured: false, position: Math.max(0, ...doc.productTypes.map(x => x.position || 0)) + 1});
    delete copy.origin;
    dlg.close();
    done(copy);
  };
  document.body.append(dlg);
  dlg.showModal();
  input.select();
}

function productPanes() {
  return [{id: 'produtos', node: productsPane()}];
}

// Switching a product on or off is kept in the draft at once, so it can be configured right away.
// One save at a time: the switches stay locked while it runs, and go back if it fails.
async function keepSwitch(cards, draw, apply, undo) {
  apply();
  if (!owner) { changed(); draw(); return; }
  for (const box of cards.querySelectorAll('.kind-switch input')) box.disabled = true;
  try {
    await save(); // redraws the page from what the server kept
    say('Salvo no rascunho. Os clientes veem depois de "Salvar e publicar".');
  } catch (e) {
    undo(); draw(); say(e.message, true);
  }
}

// Leaving for another page with something unsaved saves it first, instead of the browser's warning.
function saveThenGo(event) {
  if (!dirty || !owner || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  const to = event.currentTarget.href;
  guard(async () => { await save(); location.assign(to); })();
}

// The page the catalogue opens on: one card per product, with what it holds, what is missing and the way in.
function productsPane() {
  const cards = el('div', {className: 'kinds'});
  const commands = el('div', {className: 'kind-commands', ariaLabel: 'Outros comandos do catálogo', role: 'group'});
  let photos = {}, filter = '', onlyPending = false, plan = null;
  const search = el('input', {type: 'search', id: 'kind-search', placeholder: 'Buscar produto pelo nome', ariaLabel: 'Buscar produto pelo nome', oninput: e => { filter = fold(e.target.value.trim()); draw(); }});
  const pendingBox = el('input', {type: 'checkbox', id: 'kind-pending', onchange: e => { onlyPending = e.target.checked; draw(); }});
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const live = list => list.filter(o => o.active).length;
  const draw = () => {
    cards.replaceChildren(
      ...(!typesOn() ? [el('p', {className: 'message', textContent: 'Nenhum produto ligado: o cliente não tem o que pedir.'})] : []),
      ...(doc.productTypes || []).filter(t => (!filter || fold(t.name).includes(filter)) && (!onlyPending || (t.active && typeIssues(t) > 0))).map(t => {
        const issues = t.active ? typeIssues(t) : 0;
        const allergens = t.active ? pendingAllergens(t).length : 0;
        const steps = t.attributes.filter(a => a.active).length;
        const presets = (t.presets || []).length;
        const report = (last?.readiness || []).find(r => r.productId === t.id);
        const published = report?.state === 'published';
        const canDuplicate = owner && (!plan || (doc.productTypes || []).length < plan.plan.limits.maxProducts);
        const more = [
          ...(owner ? [el('a', {className: 'button', href: `/painel/modelos-predefinidos?produto=${encodeURIComponent(t.id)}`, ariaLabel: `Modelos prontos de ${t.name}`,
            textContent: presets ? `Modelos prontos (${presets})` : 'Modelos prontos', onclick: saveThenGo})] : []),
          ...(owner && allergens ? [el('button', {type: 'button', ariaLabel: `Conferir alergênicos de ${t.name}`, textContent: `Conferir alergênicos (${allergens})`,
            onclick: () => reviewDialog(t, () => keepSwitch(cards, draw, () => {}, () => {}))})] : []),
          ...(canDuplicate ? [el('button', {type: 'button', ariaLabel: `Duplicar ${t.name}`, textContent: 'Duplicar',
            onclick: () => duplicateDialog(t, copy => keepSwitch(cards, draw, () => { doc.productTypes.push(copy); }, () => { doc.productTypes.pop(); }))})] : [])];
        return el('div', {className: 'kind' + (t.active ? ' on' : ''), id: 'kind-' + t.id},
          el('label', {className: 'kind-switch'}, el('input', {type: 'checkbox', checked: t.active, onchange: e => {
            if (!e.target.checked && typesOn() === 1) { e.target.checked = true; say('Mantenha pelo menos um produto ligado.', true); return; }
            const on = e.target.checked;
            keepSwitch(cards, draw, () => { t.active = on; }, () => { t.active = !on; });
          }}), cardPicture(t, photos), el('span', {}, el('strong', {textContent: t.name}), el('small', {className: 'kind-about', textContent: t.summary || ''}))),
          el('ul', {className: 'kind-meta', ariaLabel: `Resumo de ${t.name}`},
            el('li', {textContent: plural(steps, 'grupo/etapa', 'grupos/etapas')}),
            el('li', {textContent: presets ? plural(presets, 'modelo pronto', 'modelos prontos') : 'Sem modelos prontos'}),
            el('li', {className: 'kind-chip' + (t.active ? (published ? ' ok' : '') : ' off'), textContent: !t.active ? 'Desligado' : published ? 'Publicado' : 'Rascunho'}),
            ...(issues ? [el('li', {className: 'kind-chip warn', textContent: plural(issues, 'pendência', 'pendências')})] : [])),
          el('p', {className: 'kind-state' + (issues ? ' warn' : ''), textContent: !t.active ? 'Desligado: não aparece para o cliente.' : issues ? `${issues} a resolver antes de publicar` : ''}),
          el('div', {className: 'kind-actions'},
            el('a', {className: 'button primary', href: `/painel/modelos/editar?id=${encodeURIComponent(t.id)}`, ariaLabel: `Gerenciar ${t.name}`, textContent: 'Gerenciar', onclick: saveThenGo}),
            ...(more.length ? [el('details', {className: 'kind-more'}, el('summary', {ariaLabel: `Mais ações de ${t.name}`, textContent: 'Mais ações'}), el('div', {className: 'kind-more-list'}, ...more))] : [])));
      }));
    // Not products: where a new one comes from and what is shared by all. Apart from the grid, so that the grid is only products.
    commands.replaceChildren(
      el('div', {className: 'kind-command', id: 'kind-modelos'},
        el('div', {}, el('strong', {textContent: 'Biblioteca de modelos de produto'}),
          el('small', {textContent: 'Para começar um produto novo: bolo caseiro, bolo no pote, salgados… ou criar do zero. Não é o mesmo que os "modelos prontos" de cada produto.'})),
        el('a', {className: 'button', href: '/painel/modelos', textContent: 'Modelos de produto', onclick: saveThenGo})),
      el('div', {className: 'kind-command', id: 'kind-general'},
        el('div', {}, el('strong', {textContent: 'Entrega e regras gerais'}),
          el('small', {textContent: `Onde você entrega e quanto cobra. Vale para todos os produtos · ${plural(live(doc.zones), 'região de entrega', 'regiões de entrega')}.`})),
        el('button', {type: 'button', ariaLabel: 'Configurar entrega', textContent: 'Configurar', onclick: () => { location.hash = 'entrega'; }})));
  };
  draw();
  if (owner) api('GET', '/storefront-edit').then(r => { photos = r.photos || {}; draw(); }).catch(() => {});
  const usage = el('p', {className: 'hint', id: 'plan-usage'});
  const showUsage = () => {
    if (!plan) return;
    const n = (doc.productTypes || []).length, max = plan.plan.limits.maxProducts, photoMax = plan.plan.limits.maxProductPhotos;
    usage.textContent = `Plano ${plan.plan.name}: ${n} de ${max} produtos` + (n > max ? ' (acima do limite: você mantém o que tem, mas não cria novos)' : '') +
      ` · ${plan.usage.productPhotos} de ${photoMax} produtos com foto.`;
  };
  if (owner) api('GET', '/plan').then(r => { plan = r; showUsage(); draw(); }).catch(() => {});
  const node = el('div', {className: 'pane-list'}, el('div', {className: 'group-head'}, el('div', {},
    el('h2', {}, 'Meus produtos'),
    el('p', {className: 'blurb', textContent: 'Escolha com o que sua loja trabalha. Cada produto ligado tem suas próprias configurações e aparece no cardápio do cliente depois de publicar.'}))),
    usage, el('div', {className: 'kind-tools'}, search, el('label', {className: 'kind-only'}, pendingBox, ' Só com pendências')), cards, commands);
  node.refresh = () => { showUsage(); draw(); };
  return node;
}
