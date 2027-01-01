'use strict';
// The owner's 30 days (decision 0065). Every number comes from the server; what it cannot stand behind, it names.
(() => {
  const $ = id => document.getElementById(id);
  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children.filter(c => c !== null && c !== undefined && c !== false));
    return node;
  };
  const money = cents => (cents / 100).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});
  const day = v => v.split('-').reverse().join('/');
  const say = (text, error) => { $('message').textContent = text; $('message').classList.toggle('error', !!error); };
  const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const section = (title, ...children) => el('section', {className: 'card'}, el('h2', {textContent: title}), ...children);
  const p = (textContent, className = '') => el('p', {textContent, className});

  function time(t, orders) {
    if (t.savedMinutes === null) return p('Diga acima quantos minutos um orçamento leva para ver a estimativa. Sem isso, não mostramos número.', 'hint');
    const hours = Math.floor(t.savedMinutes / 60), rest = t.savedMinutes % 60;
    return el('p', {}, 'Tempo poupado estimado: ', el('strong', {textContent: hours ? `${hours} h ${rest} min` : `${rest} min`}),
      ` (${orders.byBuilder} × ${t.minutesPerQuote} min).`);
  }
  function margin(m) {
    const parts = [p(m.caveat, 'hint'), p(`Cobertura: ${m.coverage.withCost} de ${count(m.coverage.orders, 'encomenda confirmada', 'encomendas confirmadas')} com custo registrado.`)];
    if (!m.available) parts.push(p(m.reason));
    else {
      parts.push(el('ul', {className: 'plan-list'}, ...m.products.map(x => el('li', {},
        el('span', {textContent: `${x.name} (${x.salesWithCost} de ${count(x.sales, 'venda', 'vendas')})`}),
        el('strong', {textContent: `${x.loss ? 'no prejuízo: ' : ''}${money(x.contributionCents)} (${(x.contributionBps / 100).toLocaleString('pt-BR', {maximumFractionDigits: 1})}%)`})))),
      p('Do menor para o maior: valor vendido menos custo das fichas e taxas, em estimativa.', 'hint'));
    }
    if (m.excluded.length) {
      parts.push(el('h3', {textContent: 'Sem número, e por quê'}), el('ul', {className: 'plan-list'}, ...m.excluded.map(x => el('li', {textContent: `${x.name}: ${x.reason}.`}))));
    }
    return parts;
  }
  function agenda(a) {
    if (!a.limited) return [p('A sua agenda não tem limite de capacidade: nenhum dia fecha por lotação.')];
    return [p(a.fullDays.length ? `Dias de entrega lotados: ${a.fullDays.map(day).join(', ')}.` : 'Nenhum dia de entrega lotou.'),
      p(`${count(a.refusals, 'envio recusado', 'envios recusados')} porque o dia lotou antes da confirmação de quem pedia.`),
      p('A montagem já esconde os dias lotados; quem nem chegou a pedir não é contado.', 'hint')];
  }

  async function load(minutes) {
    say('Carregando…');
    const res = await fetch(`/api/v1/shop/pilot-report?days=30${minutes ? `&minutes=${minutes}` : ''}`).catch(() => null);
    if (res?.status === 401) return void (location.href = '/painel');
    if (res?.status === 403) return void say('Só quem é responsável pela loja vê este relatório.', true);
    if (!res?.ok) return void say('Não foi possível carregar o relatório. Tente de novo.', true);
    const r = await res.json(), o = r.orders;
    say('');
    $('report').replaceChildren(p(`De ${day(r.from)} a ${day(r.to)}.`),
      section('Pedidos pela montagem',
        el('p', {}, el('strong', {textContent: count(o.byBuilder, 'encomenda fechada', 'encomendas fechadas')}), ' sem você digitar preço.'),
        p(`${count(o.received, 'pedido recebido', 'pedidos recebidos')}, ${count(o.confirmed, 'confirmado', 'confirmados')}${o.toAgree ? `, ${o.toAgree} com valor ainda a combinar` : ''}.`),
        time(r.time, o), p(r.time.method, 'hint')),
      section('Custo e margem por produto', ...margin(r.margin)),
      section('Agenda protegida', ...agenda(r.agenda)),
      el('button', {type: 'button', textContent: 'Imprimir ou salvar em PDF', onclick: () => print()}));
  }
  $('pilot-form').onsubmit = e => { e.preventDefault(); load(e.target.elements.minutes.value); };
  load();
})();
