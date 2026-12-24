'use strict';
const $ = id => document.getElementById(id);
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(c => c !== null && c !== undefined && c !== false)); // a missing child is nothing, never the word "null"
  return node;
}

// The guide: what a new shop does to start taking orders, in the order that works. Every state comes from the server;
// a step that depends on another says so.
function stepsOf(s) {
  const pending = s.problemCount;
  // One way into each product on sale; step 1 is the list, this one is each product.
  const onSale = s.onSale || [];
  const todo = onSale.find(p => p.pending);
  const items = onSale.map(p => ({href: `/painel/modelos/editar?id=${encodeURIComponent(p.id)}`,
    text: `${p.pending ? 'Completar' : 'Revisar'} ${p.name}`}));
  const personalized = s.products && s.ready;
  return [
    {done: s.products, icon: 'package', title: 'Construa seu catálogo', href: '/painel/catalogo', action: 'Configurar produtos',
      why: 'Selecione os produtos que deseja oferecer e comece a construir um catálogo alinhado à proposta do seu negócio.'},
    {done: personalized, icon: 'sliders-horizontal', title: 'Personalize seus produtos', links: items, group: 'Personalizar produtos',
      why: 'Defina opções de personalização, preços e informações sobre alergênicos. Ofereça aos seus clientes clareza e liberdade de escolha.',
      locked: !onSale.length && 'Disponível após a configuração dos produtos.',
      doing: onSale.length > 0,
      note: onSale.length && pending > 0 ? `${pending} ${pending === 1 ? 'pendência' : 'pendências'} em preços ou alergênicos.${todo ? ` Comece por ${todo.name}.` : ''}` : ''},
    {done: s.schedule, icon: 'calendar-days', title: 'Organize sua disponibilidade', href: '/painel/agenda', action: 'Configurar agenda',
      why: 'Configure seus dias de atendimento, capacidade de produção e horários de entrega ou retirada.'},
    {done: s.published, icon: 'store', title: 'Apresente seus produtos ao mundo', href: '/painel/catalogo', action: 'Publicar catálogo',
      why: 'Publique seu catálogo e disponibilize seus produtos aos clientes. Você poderá atualizar suas escolhas sempre que precisar.',
      locked: !(onSale.length && s.ready) && 'Disponível após a personalização dos produtos.'},
    {done: s.link, icon: 'shopping-bag', title: 'Experimente a jornada do seu cliente', href: '/painel', action: 'Gerar link de teste',
      why: 'Gere um link de atendimento e simule uma encomenda para conhecer a experiência de compra, da personalização à gestão do pedido.',
      locked: !s.published && 'Disponível após a publicação do catálogo.',
      note: s.published && !s.visible ? 'Com a loja ainda privada, o link abre somente neste aparelho, com a sua conta.' : ''},
    {done: s.whatsapp, optional: true, icon: 'message-circle', title: 'Conecte-se aos seus clientes', href: '/painel', action: 'Conectar WhatsApp',
      why: 'Integre o WhatsApp à sua loja e ofereça um atendimento mais ágil, automatizando o envio de links para novas encomendas.'},
  ];
}

const stateOf = x => x.done ? ['done', 'Concluída'] : x.locked ? ['locked', 'Bloqueada'] : x.doing ? ['doing', 'Em andamento']
  : x.optional ? ['optional', 'Opcional'] : ['open', 'Disponível'];

function stepNode(x, i, next) {
  const [state, label] = stateOf(x);
  const links = x.links || [{href: x.href, text: x.done ? 'Revisar' : x.action}];
  return el('li', {className: `step ${state}${x.optional ? ' extra' : ''}${x === next ? ' next' : ''}`},
    el('span', {className: 'mark'}, MnIcone(x.done ? 'package-check' : x.icon)),
    el('div', {className: 'step-body'},
      el('p', {className: 'step-head'},
        el('span', {className: 'eyebrow', textContent: x.optional ? 'Integração opcional' : `Etapa ${String(i + 1).padStart(2, '0')}`}),
        el('span', {className: `badge ${state}`, textContent: x.optional && state !== 'done' ? 'Opcional' : label})),
      el('h3', {textContent: x.title}),
      el('p', {textContent: x.why}),
      !x.done && x.locked ? el('p', {className: 'step-note', textContent: x.locked}) : null,
      x.note ? el('p', {className: 'step-note', textContent: x.note}) : null,
      x.group && links.length ? el('p', {className: 'step-group', textContent: x.group}) : null,
      ...links.map((l, n) => el('a', {className: 'button' + (x === next && n === 0 ? ' primary' : ''), href: l.href, textContent: l.text}))));
}

// "Ready" is said only when a customer can really order: every required step, the shop visible and something on sale.
function conclude(s, allDone) {
  const box = $('conclusion');
  box.hidden = !allDone;
  if (!allDone) return;
  const selling = (s.onSale || []).length > 0;
  if (s.visible && selling && s.ready) {
    box.replaceChildren(
      el('p', {className: 'eyebrow', textContent: 'Um novo capítulo'}),
      el('h2', {id: 'conclusion-title', textContent: 'Você deu forma ao seu negócio.'}),
      el('p', {textContent: 'Sua loja está pronta para receber encomendas, criar novas experiências e transformar escolhas em possibilidades.'}),
      el('p', {className: 'lede', textContent: 'O próximo passo é seu.'}),
      el('p', {className: 'actions'},
        el('a', {className: 'button primary', href: `/${s.slug}`, target: '_blank', rel: 'noopener', textContent: 'Ir para minha loja'}),
        el('a', {className: 'button', href: '/painel', textContent: 'Acessar painel de gestão'})));
    return;
  }
  const [why, href, action] = !s.visible ? ['A loja ainda não está visível ao público. Veja a situação em Identidade e segurança.', '#publication', 'Ver a publicação']
    : !selling ? ['Nenhum produto está à venda. Ative ao menos um no catálogo para receber encomendas.', '/painel/catalogo', 'Abrir o catálogo']
      : ['Há pendências nos produtos. Resolva-as para receber encomendas.', '/painel/catalogo', 'Abrir o catálogo'];
  box.replaceChildren(el('h2', {id: 'conclusion-title', textContent: 'Configuração concluída.'}), el('p', {textContent: why}),
    el('p', {className: 'actions'}, el('a', {className: 'button primary', href, textContent: action})));
}

function draw(s) {
  const steps = stepsOf(s);
  const required = steps.filter(x => !x.optional), done = required.filter(x => x.done).length;
  const next = required.find(x => !x.done && !x.locked);
  $('progress').hidden = false;
  $('progress-text').textContent = `${done} de ${required.length} etapas concluídas`;
  $('progress-bar').style.width = `${done / required.length * 100}%`;
  const bar = $('progress').querySelector('[role=progressbar]');
  bar.setAttribute('aria-valuemax', String(required.length));
  bar.setAttribute('aria-valuenow', String(done));
  bar.setAttribute('aria-valuetext', $('progress-text').textContent);
  $('steps').replaceChildren(...steps.map((x, i) => stepNode(x, i, next)));
  $('journey').hidden = false;
  conclude(s, done === required.length);
}

// Ready models for what the shop sells: offered to who has not chosen products yet, never added by itself.
async function suggest() {
  $('suggested').hidden = false;
  const res = await fetch('/api/v1/shop/onboarding/suggestions').catch(() => null);
  const list = $('suggested-list');
  const toggle = () => {
    $('suggested-box').hidden = !$('suggested-box').hidden;
    $('explore').setAttribute('aria-expanded', String(!$('suggested-box').hidden));
  };
  $('explore').onclick = toggle;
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

let offered = false;
async function load() {
  $('retry').hidden = true;
  $('message').classList.remove('error');
  try {
    const res = await fetch('/api/v1/shop/onboarding');
    if (res.status === 401) { location.assign('/painel'); return; }
    if (res.status === 403) { $('message').textContent = 'Os primeiros passos são configurados por quem responde pela loja.'; return; }
    if (!res.ok) throw new Error();
    const shop = await res.json();
    $('message').textContent = '';
    draw(shop);
    if (!shop.products && !offered) { offered = true; void suggest(); }
  } catch {
    $('message').textContent = 'Não foi possível carregar os seus primeiros passos. Tente novamente.';
    $('message').classList.add('error');
    $('retry').hidden = false;
  }
}
$('retry').onclick = load;
// Publishing the shop changes what is ready.
document.addEventListener('publicacao', load);
void load();
