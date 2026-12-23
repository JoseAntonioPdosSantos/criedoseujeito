'use strict';
const $ = id => document.getElementById(id);
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(c => c !== null && c !== undefined && c !== false)); // a missing child is nothing, never the word "null"
  return node;
}

// The guide: what a new shop does to start taking orders, in the order that
// works. Each step says why, whether it is done, and where to do it.
function stepsOf(s) {
  const pending = s.problemCount;
  // One way into each product on sale; step 1 is the list, this one is each product.
  const onSale = s.onSale || [];
  const todo = onSale.find(p => p.pending);
  const items = onSale.map(p => ({href: `/painel/modelos/editar?id=${encodeURIComponent(p.id)}`,
    text: `${p.pending ? 'Completar' : 'Revisar'} ${p.name}`}));
  return [
    {done: s.products, title: 'Escolha o que você vende', href: '/painel/catalogo', action: 'Escolher produtos',
      why: 'Ligue só o que a sua loja vende. Há modelos prontos de bolos, e você também pode criar um produto do zero.'},
    {done: s.products && s.ready, title: 'Cadastre itens, preços e alergênicos', links: items,
      why: !onSale.length
        ? 'Primeiro ligue no passo 1 os produtos que a sua loja vende.'
        : pending > 0
          ? `Faltam ${pending} ${pending === 1 ? 'pendência' : 'pendências'} para poder publicar (preço de algum item ou conferir alergênicos).${todo ? ` Comece por ${todo.name}.` : ''}`
          : 'Preços e alergênicos conferidos. O cliente vê os alergênicos de cada item, então confira um a um.'},
    {done: s.schedule, title: 'Defina os dias e os horários', href: '/painel/agenda', action: 'Abrir a agenda',
      why: 'Quantos pedidos você aceita por dia e em quais horários entrega ou retira. Sem isso o cliente não consegue escolher a data.'},
    {done: s.published, title: 'Publique o catálogo', href: '/painel/catalogo', action: 'Publicar',
      why: 'Enquanto você não publica, o cliente não vê nada. Publicar não é definitivo: você muda e publica de novo quando quiser.'},
    {done: s.link, title: 'Gere o link e faça um pedido de teste', href: '/painel', action: 'Gerar o link',
      why: 'Crie o link para o seu próprio WhatsApp, abra no celular e faça um pedido como o cliente faria. Em "Pedidos" você aceita ou recusa.'},
    {done: s.whatsapp, optional: true, title: 'Conecte o WhatsApp (opcional)', href: '/painel', action: 'Conectar',
      why: 'Com o WhatsApp conectado, o menu de atendimento responde sozinho e já envia o link do pedido.'},
  ];
}

function draw(s) {
  const steps = stepsOf(s);
  const required = steps.filter(x => !x.optional), done = required.filter(x => x.done).length;
  const next = steps.find(x => !x.done && !x.optional);
  $('title').textContent = s.name ? `Primeiros passos, ${s.name}` : 'Primeiros passos';
  $('sub').textContent = next ? 'Vamos deixar a sua loja pronta para receber pedidos. Faça um passo de cada vez.' : 'Tudo pronto. A sua loja já pode receber pedidos.';
  $('progress').hidden = false;
  $('progress-text').textContent = `${done} de ${required.length} passos concluídos`;
  $('progress-bar').style.width = `${done / required.length * 100}%`;
  $('progress').querySelector('[role=progressbar]').setAttribute('aria-valuemax', String(required.length));
  $('progress').querySelector('[role=progressbar]').setAttribute('aria-valuenow', String(done));
  $('steps').replaceChildren(...steps.map((x, i) => el('li', {className: 'step' + (x.done ? ' done' : '') + (x === next ? ' next' : '')},
    el('span', {className: 'mark', ariaHidden: 'true', textContent: x.done ? '✓' : String(i + 1)}),
    el('div', {className: 'step-body'},
      el('h2', {textContent: x.title}),
      el('p', {textContent: x.why}),
      ...(x.links || [{href: x.href, text: x.done ? 'Revisar' : x.action}]).map((l, n) =>
        el('a', {className: 'button' + (x === next && n === 0 ? ' primary' : ''), href: l.href, textContent: l.text})),
      ...(x.done ? [el('span', {className: 'badge', textContent: 'Concluído'})] : []))))); 
}

(async () => {
  try {
    const res = await fetch('/api/v1/shop/onboarding');
    if (res.status === 401) { location.assign('/painel'); return; }
    if (!res.ok) throw new Error();
    draw(await res.json());
  } catch {
    $('message').textContent = 'Não foi possível carregar os passos. Recarregue a página.';
    $('message').classList.add('error');
  }
})();
