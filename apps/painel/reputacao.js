'use strict';
const $ = id => document.getElementById(id);
function say(text, error) {
  $('message').textContent = text;
  $('message').classList.toggle('error', !!error);
}
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(c => c !== null && c !== undefined && c !== false));
  return node;
}
async function api(method, path, body) {
  const res = await fetch('/api/v1/shop' + path, {method, headers: body ? {'Content-Type': 'application/json'} : {}, body: body && JSON.stringify(body)});
  const data = res.status === 204 ? null : await res.json();
  if (res.status === 401) location.href = '/painel';
  if (!res.ok) throw new Error(data.errors?.[0]?.message || data.title);
  return data;
}
const guard = fn => async event => {
  event?.preventDefault();
  try { await fn(event); } catch (e) { say(e.message, true); }
};

const STATUS = {PUBLISHED: 'Publicada', PENDING: 'Em moderação', HIDDEN: 'Ocultada', REJECTED: 'Recusada'};
const REASONS = {OFENSIVO: 'Ofensiva', DADOS_PESSOAIS: 'Expõe dados pessoais', FALSO: 'Não é verdadeira', SPAM: 'Propaganda', NAO_E_CLIENTE: 'Não é cliente', OUTRO: 'Outro motivo'};
const stars = n => '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n);
const number = n => n.count ? `${n.average.toLocaleString('pt-BR', {minimumFractionDigits: 1})} ★ (${n.count})` : 'Sem avaliações';
let owner = false, page = 0;

function card(r) {
  const box = el('li', {className: 'review'},
    el('p', {}, el('strong', {textContent: stars(r.rating), ariaLabel: `${r.rating} de 5 estrelas`}), ` ${r.name} · ${Fuso.date(r.createdAt)}`),
    el('p', {className: 'tags'},
      el('span', {className: 'badge off', textContent: r.origin === 'EXTERNAL' ? 'Experiência externa' : r.verified ? 'Encomenda confirmada' : 'Vinculada a um pedido'}),
      r.scope === 'PRODUCT' ? el('span', {className: 'badge off', textContent: r.productName}) : null,
      el('span', {className: r.status === 'PUBLISHED' ? 'badge' : 'badge draft', textContent: STATUS[r.status]}),
      r.reports ? el('span', {className: 'badge draft', textContent: `${r.reports} denúncia(s) em análise`}) : null),
    r.comment ? el('p', {textContent: r.comment}) : null,
    r.note ? el('p', {className: 'hint', textContent: `Nota da moderação: ${r.note}`}) : null);
  if (r.reply) box.append(el('p', {className: 'reply', textContent: `Sua resposta: ${r.reply}`}));
  if (!owner) return box;
  if (r.status === 'PUBLISHED') {
    const text = el('textarea', {maxLength: 1000, rows: 3, value: r.reply || ''});
    box.append(el('details', {}, el('summary', {textContent: r.reply ? 'Editar resposta' : 'Responder'}),
      el('label', {}, 'Resposta pública', text),
      el('button', {type: 'button', textContent: 'Publicar resposta', onclick: guard(async () => {
        await api('PUT', `/reputation/${r.id}/reply`, {text: text.value});
        await load(true);
        say('Resposta salva.');
      })})));
  }
  const reason = el('select', {}, ...Object.entries(REASONS).map(([v, t]) => el('option', {value: v, textContent: t})));
  const detail = el('textarea', {maxLength: 500, rows: 2});
  box.append(el('details', {}, el('summary', {textContent: 'Contestar'}),
    el('p', {className: 'hint', textContent: 'A avaliação continua como está até uma pessoa da plataforma analisar.'}),
    el('label', {}, 'Motivo', reason), el('label', {}, 'Explique (opcional)', detail),
    el('button', {type: 'button', textContent: 'Enviar para análise', onclick: guard(async () => {
      await api('POST', `/reputation/${r.id}/report`, {reason: reason.value, detail: detail.value});
      await load(true);
      say('Contestação enviada.');
    })})));
  return box;
}

async function load(reset) {
  if (reset) page = 0;
  const query = new URLSearchParams({page, origin: $('origin').value, status: $('status').value, days: $('days').value, rating: $('rating').value,
    product: $('product').value, waiting: $('waiting').checked ? '1' : ''});
  const d = await api('GET', `/reputation?${query}`);
  const s = d.summary;
  $('numbers').replaceChildren(...[['Geral', s], ['Vinculadas a pedidos', s.linked], ['Externas', s.external]].map(([label, n]) =>
    el('li', {}, el('small', {textContent: label}), el('strong', {textContent: number(n)}))));
  $('distribution').replaceChildren(...[5, 4, 3, 2, 1].map(n => el('li', {}, el('span', {textContent: `${n} ★`}),
    el('meter', {min: 0, max: Math.max(s.count, 1), value: s.distribution[n - 1], ariaLabel: `${s.distribution[n - 1]} com ${n} estrelas`}),
    el('span', {textContent: String(s.distribution[n - 1])}))));
  const link = location.origin + d.external.path;
  $('invite-link').textContent = link;
  $('invite-link').href = link;
  $('invite-note').textContent = d.external.ready ? '' : 'O link passa a funcionar quando a loja estiver publicada e houver como confirmar o contato de quem avalia.';
  $('qr').src = $('download').href = window.Contexto.url('/api/v1/shop/reputation/qr');
  $('qr').hidden = false;
  $('movement').replaceChildren(...d.movement.map(w => el('tr', {}, el('th', {scope: 'row', textContent: w.days === 1 ? '24 horas' : `${w.days} dias`}),
    ...[w.visitors, w.customized, w.orders, w.received, w.reviews].map(v => el('td', {textContent: String(v)})))));
  const i = d.insights, decimal = v => v.toLocaleString('pt-BR', {minimumFractionDigits: 1});
  const rows = (id, list, empty) => $(id).replaceChildren(...(list.length ? list.map(cells => el('tr', {}, el('th', {scope: 'row', textContent: cells[0]}),
    ...cells.slice(1).map(v => el('td', {textContent: String(v)})))) : [el('tr', {}, el('td', {colSpan: 4, textContent: empty}))]));
  rows('by-product', i.products.map(x => [x.name, `${decimal(x.average)} ★`, x.count, x.low]), 'Nenhum produto avaliado ainda.');
  rows('by-month', i.months.map(x => [x.month.split('-').reverse().join('/'), `${decimal(x.average)} ★`, x.count]), 'Sem avaliações ainda.');
  $('waiting-count').textContent = String(i.waiting);
  if ($('product').options.length === 1) $('product').append(...i.products.map(x => el('option', {value: x.id, textContent: x.name})));
  const items = d.reviews.map(card);
  if (reset) $('reviews').replaceChildren(...(items.length ? items : [el('li', {textContent: 'Nenhuma avaliação aqui ainda.'})]));
  else $('reviews').append(...items);
  $('more').hidden = !d.more;
}

$('copy').onclick = guard(async () => { await navigator.clipboard.writeText($('invite-link').href); say('Link copiado.'); });
for (const id of ['origin', 'status', 'days', 'rating', 'product', 'waiting']) $(id).onchange = guard(() => load(true));
// The poster is the code and the address, nothing else of the page.
$('print').onclick = () => window.print();
if (navigator.share) {
  $('share').hidden = false;
  $('share').onclick = () => { navigator.share({title: 'Avalie a nossa loja', url: $('invite-link').href}).catch(() => {}); };
}
$('more').onclick = guard(async () => { page++; await load(false); });

guard(async () => {
  owner = (await api('GET', '/me')).role === 'OWNER';
  await load(true);
  $('panel').hidden = false;
})();
