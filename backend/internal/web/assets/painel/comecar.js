'use strict';
// Primeiros passos (decision 0054): six steps, each done only by what the server says is so. Nothing here marks a
// step: visiting one changes nothing.
const $ = id => document.getElementById(id);
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(c => c !== null && c !== undefined && c !== false)); // a missing child is nothing, never the word "null"
  return node;
}
const link = (text, href, primary) => el('a', {className: 'button' + (primary ? ' primary' : ''), href, textContent: text});

let shop = null, publication = null, chosen = null, reviewing = false;

const IDENTITY = ['cpf', 'email', 'phone', 'company'];
function identified() {
  return !!publication && publication.requirements.every(r => !IDENTITY.includes(r.id) || r.done || !r.required);
}
function stepsOf(s) {
  const onSale = s.onSale || [];
  return [
    {key: 'identity', name: 'Identificação', title: 'Confirme sua identidade', text: 'Confirme quem responde pela loja para poder publicá-la.',
      done: identified()},
    {key: 'catalog', name: 'Catálogo', title: 'Construa seu catálogo', text: 'Comece com um modelo ou crie os seus próprios produtos.',
      done: s.products},
    {key: 'products', name: 'Personalização', title: 'Personalize seus produtos', text: 'Defina preços, opções e informações que os seus clientes vão ver.',
      done: s.products && s.ready && onSale.length > 0, needs: !onSale.length && ['Requer catálogo', 'Crie um produto e coloque-o à venda primeiro.', 'catalog']},
    {key: 'schedule', name: 'Disponibilidade', title: 'Organize sua disponibilidade', text: 'Dias de atendimento, capacidade de produção e horários de entrega ou retirada.',
      done: s.schedule},
    {key: 'review', name: 'Revisão e teste', title: 'Experimente sua loja', text: 'Veja a loja como o seu cliente vai ver. É recomendado, não obrigatório.',
      done: s.reviewed || s.reviewSkipped || s.visible, state: s.reviewed ? 'Prévia aberta' : s.reviewSkipped ? 'Revisão dispensada' : s.visible ? 'Sem registro' : ''},
    {key: 'publish', name: 'Publicação', title: 'Publique sua loja', text: 'Confira o que falta e disponibilize o catálogo e a loja ao público.',
      done: s.published && s.visible},
  ];
}

function hero(steps) {
  const done = steps.filter(x => x.done).length, live = shop.visible && shop.published;
  $('shop-name').textContent = shop.name;
  $('hero-title').textContent = live ? 'Sua loja está no ar.' : done === 0 ? 'Sua loja começa aqui.' : done >= 4 ? 'Quase pronto.' : 'Sua loja está ganhando forma.';
  $('hero-text').textContent = live ? 'Compartilhe o seu endereço e receba os seus pedidos.'
    : done >= 4 ? 'Revise o que falta para publicar.' : 'Configure o essencial. Cuide dos detalhes no seu ritmo.';
  $('progress').hidden = false;
  $('progress-percent').textContent = `${Math.round(done / steps.length * 100)}%`;
  $('progress-text').textContent = `${done} de ${steps.length} etapas concluídas${shop.reviewSkipped && !shop.reviewed ? ' · Revisão dispensada' : ''}`;
  const bar = $('progress').querySelector('[role=progressbar]');
  bar.replaceChildren(...steps.map(x => el('span', {className: x.done ? 'done' : ''})));
  bar.setAttribute('aria-valuenow', String(done));
  bar.setAttribute('aria-valuetext', $('progress-text').textContent);
  $('preview').hidden = publication?.state === 'BLOCKED';
}

function overview() {
  const box = $('overview'), live = shop.visible && shop.published;
  box.hidden = !live;
  if (!live) return;
  const address = `${location.origin}/${shop.slug}`;
  const copy = el('button', {type: 'button', textContent: 'Copiar endereço', onclick: async () => {
    try { await navigator.clipboard.writeText(address); copy.textContent = 'Endereço copiado'; } catch { copy.textContent = 'Copie o endereço acima'; }
  }});
  const selling = (shop.onSale || []).length;
  box.replaceChildren(el('h2', {id: 'overview-title', textContent: 'Visão geral'}),
    el('p', {className: 'start-address', textContent: address}),
    el('p', {textContent: selling && shop.ready ? `${selling} ${selling === 1 ? 'produto à venda' : 'produtos à venda'}.`
      : !selling ? 'Nenhum produto está à venda. Ative ao menos um no catálogo para receber encomendas.' : 'Há pendências nos produtos. Resolva-as para receber encomendas.'}),
    el('p', {className: 'actions'}, link('Ir para minha loja', `/${shop.slug}`, true), copy, link('Ver pedidos', '/painel/pedidos'), link('Gerenciar catálogo', '/painel/catalogo'),
      el('button', {type: 'button', id: 'review-setup', textContent: 'Rever configuração', onclick: () => { reviewing = true; draw(); $('panel-title').focus(); }})));
}

function open(key) {
  chosen = key;
  draw();
  $('panel-title').focus({preventScroll: true});
  if (matchMedia('(max-width: 760px)').matches) $('publication').scrollIntoView();
}

function panel(steps, i) {
  const step = steps[i];
  $('panel-title').textContent = step.title;
  $('panel-count').textContent = `${i + 1} de ${steps.length}`;
  $('panel-text').textContent = step.text;
  for (const k of ['identity', 'catalog', 'products', 'review', 'publish']) $('panel-' + k).hidden = k !== step.key;
  $('step-back').hidden = i === 0;
  $('step-back').onclick = () => open(steps[i - 1].key);
  $('publish-shop').style.display = step.key === 'publish' ? '' : 'none';
  const actions = [];
  if (step.key === 'identity') {
    const mine = publication?.requirements.filter(r => IDENTITY.includes(r.id)) || [];
    $('identity-list').replaceChildren(...mine.map(r => el('li', {className: r.done ? 'done' : r.required ? 'missing' : 'optional',
      textContent: `${r.done ? '✓' : r.required ? '○' : '–'} ${r.label}${r.done ? '' : r.required ? ' (pendente)' : ' (não obrigatório)'}`})));
    if (step.done) actions.push(el('button', {type: 'button', className: 'primary', textContent: 'Continuar', onclick: () => open('catalog')}));
  } else if (step.key === 'catalog') {
    $('catalog-state').textContent = shop.products ? `Catálogo salvo, com ${(shop.onSale || []).length} à venda.` : 'Você ainda não salvou o seu catálogo.';
    if (shop.products) actions.push(link('Gerenciar catálogo', '/painel/catalogo', true));
  } else if (step.key === 'products') {
    const onSale = shop.onSale || [];
    $('panel-products').replaceChildren(...onSale.map(p => el('li', {},
      el('span', {}, el('strong', {textContent: p.name}), el('small', {textContent: p.pending ? 'Preço ou alergênicos pendentes' : 'Configurado'})),
      link(`${p.pending ? 'Completar' : 'Revisar'} ${p.name}`, `/painel/modelos/editar?id=${encodeURIComponent(p.id)}`))));
    if (step.needs) actions.push(el('button', {type: 'button', className: 'primary', textContent: 'Ir para o catálogo', onclick: () => open('catalog')}));
    else if (shop.problemCount) $('panel-text').textContent += ` ${shop.problemCount} ${shop.problemCount === 1 ? 'pendência' : 'pendências'} em preços ou alergênicos.`;
    if (step.needs) $('panel-text').textContent = step.needs[1];
  } else if (step.key === 'schedule') {
    actions.push(link(step.done ? 'Revisar agenda' : 'Configurar agenda', '/painel/agenda', true));
  } else if (step.key === 'review') {
    actions.push(el('button', {type: 'button', className: 'primary', textContent: 'Abrir a prévia', onclick: preview}));
    if (!step.done) actions.push(el('button', {type: 'button', textContent: 'Pular por agora', onclick: skip}));
  } else if (step.key === 'publish') {
    if (!shop.reviewed && !shop.reviewSkipped && !shop.visible) $('panel-text').textContent += ' Se publicar sem abrir a prévia, a revisão fica registrada como dispensada.';
    const missing = steps.slice(0, 4).filter(x => !x.done);
    $('missing-steps').replaceChildren(...missing.map(x => el('li', {className: 'missing'},
      el('span', {textContent: `○ ${x.name}`}), el('button', {type: 'button', textContent: `Resolver ${x.name.toLowerCase()}`, onclick: () => open(x.key)}))));
    if (!shop.published) actions.push(link('Publicar catálogo', '/painel/catalogo', !missing.length));
  }
  $('panel-main').replaceChildren(...actions, $('publish-shop'));
}

function draw() {
  if (!shop) return;
  const steps = stepsOf(shop);
  // A shop off the air or under analysis has its answer on the publication step.
  const held = ['BLOCKED', 'IN_REVIEW'].includes(publication?.state);
  const recommended = held ? steps.at(-1) : steps.find(x => !x.done) || steps.at(-1);
  const live = shop.visible && shop.published;
  const current = steps.find(x => x.key === chosen) || recommended;
  hero(steps);
  overview();
  $('journey').hidden = live && !reviewing;
  $('steps').replaceChildren(...steps.map((x, i) => {
    const state = x.state || (x.done ? 'Concluída' : x === recommended ? 'Próximo passo' : x.needs ? x.needs[0] : 'Disponível');
    const button = el('button', {type: 'button', onclick: () => open(x.key)},
      el('span', {className: 'dot', ariaHidden: 'true', textContent: x.done ? '✓' : String(i + 1)}),
      el('span', {className: 'step-name'}, el('strong', {textContent: x.name}), el('small', {textContent: state})));
    if (x === current) button.setAttribute('aria-current', 'step');
    return el('li', {className: x.done ? 'done' : ''}, button);
  }));
  panel(steps, steps.indexOf(current));
}

// The private preview: the shop as a customer sees it, opened only by who entered with this account. It opens
// here, so going back returns to the step; the preview also shows the way back, to the address kept now.
async function preview() {
  try {
    const res = await fetch('/api/v1/shop/preview', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: '{}'});
    const data = await res.json();
    if (!res.ok) throw new Error(data.title);
    sessionStorage.setItem('mc_volta', location.pathname + location.search);
    location.assign(data.url);
  } catch (e) {
    $('publication-message').textContent = e.message || 'Não foi possível abrir a prévia. Tente novamente.';
    $('publication-message').classList.add('error');
  }
}
// Coming back with the browser's button may bring the page as it was left: what the preview changed is read again.
addEventListener('pageshow', e => { if (e.persisted) load(); });
async function skip() {
  const res = await fetch('/api/v1/shop/onboarding/review/skip', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: '{}'}).catch(() => null);
  if (!res?.ok) {
    $('publication-message').textContent = 'Não foi possível salvar. Tente novamente.';
    return;
  }
  chosen = 'publish';
  await load();
}
$('preview').onclick = preview;

// Ready models for what the shop sells: offered, never added by itself.
async function suggest() {
  const res = await fetch('/api/v1/shop/onboarding/suggestions').catch(() => null);
  const list = $('suggested-list');
  $('explore').onclick = () => {
    $('suggested-box').hidden = !$('suggested-box').hidden;
    $('explore').setAttribute('aria-expanded', String(!$('suggested-box').hidden));
  };
  if (!res?.ok) {
    $('segment').closest('label').hidden = true;
    list.replaceChildren(el('li', {textContent: 'Os modelos não puderam ser carregados agora. Recarregue a página ou crie do zero.'}));
    return;
  }
  const d = await res.json();
  const segment = $('segment');
  segment.replaceChildren(...d.segments.map(s => el('option', {value: s.id, textContent: s.name})), el('option', {value: '', textContent: 'Outra coisa / ver todos'}));
  segment.value = d.chosen[0] || '';
  const show = () => {
    const found = d.models.filter(m => !segment.value || m.segments.includes(segment.value));
    list.replaceChildren(...(found.length ? found.map(m => el('li', {className: 'review'},
      el('strong', {textContent: m.name}), el('p', {textContent: m.summary || ''}),
      el('a', {className: 'button', href: '/painel/modelos', textContent: `Ver o modelo ${m.name}`})))
      : [el('li', {textContent: 'Ainda não há modelos prontos para este segmento. Você pode começar do zero ou escolher outro segmento.'})]));
  };
  segment.onchange = show;
  show();
}

// WhatsApp is optional and never counts for the progress.
async function channels() {
  const res = await fetch('/api/v1/shop/whatsapp').catch(() => null);
  const box = $('channels'), text = $('channels-text'), go = $('channels-link');
  box.hidden = false;
  if (!res?.ok) {
    text.textContent = 'O serviço de WhatsApp não respondeu agora. Isso não impede o resto da configuração.';
    return;
  }
  const {items, max} = await res.json();
  if (max === 0 && !items.length) {
    text.textContent = 'O seu plano não inclui conexões WhatsApp.';
    go.textContent = 'Conhecer planos';
    go.href = '/painel/plano';
    return;
  }
  const on = items.filter(c => c.state === 'CONNECTED').length;
  text.textContent = `Conexões do plano: ${items.length} de ${max} utilizadas${items.length ? ` · ${on} conectada${on === 1 ? '' : 's'}` : ''}.`;
  go.textContent = items.length ? 'Gerenciar conexões' : 'Adicionar conexão';
}

let asked = false;
async function load() {
  $('retry').hidden = true;
  $('message').classList.remove('error');
  try {
    const res = await fetch('/api/v1/shop/onboarding');
    if (res.status === 401) { location.assign('/painel'); return; }
    if (res.status === 403) { $('message').textContent = 'Os primeiros passos são configurados por quem responde pela loja.'; return; }
    if (!res.ok) throw new Error();
    shop = await res.json();
    $('message').textContent = '';
    draw();
    if (!asked) { asked = true; void suggest(); void channels(); }
  } catch {
    $('message').textContent = 'Não foi possível carregar os seus primeiros passos. Tente novamente.';
    $('message').classList.add('error');
    $('retry').hidden = false;
  }
}
$('retry').onclick = load;
document.addEventListener('situacao', e => {
  publication = e.detail;
  $('publication-state').textContent = {PUBLISHED: 'Loja publicada', IN_REVIEW: 'Loja em análise', BLOCKED: 'Loja fora do ar'}[publication.state] || 'Loja privada';
  draw();
});
// Publishing the shop changes what is ready.
document.addEventListener('publicacao', load);
void load();
