'use strict';
// The reputation of the storefront: what customers say (of the shop and of each product), the review of who
// bought outside the platform, and the reports. Text written by people is only ever set as text.
(() => {
  // The link and the QR code a shop hands out end in #avaliar.
  const asked = location.hash === '#avaliar' && !askedDraft;
  const node = id => document.getElementById(id);
  const stars = n => '★★★★★'.slice(0, Math.round(n)) + '☆☆☆☆☆'.slice(0, 5 - Math.round(n));
  const average = n => n.toLocaleString('pt-BR', {minimumFractionDigits: 1, maximumFractionDigits: 1});
  const times = n => `${n} ${n === 1 ? 'avaliação' : 'avaliações'}`;
  const day = iso => new Date(iso).toLocaleDateString('pt-BR');
  const CHANNELS = {PRESENCIAL: 'pessoalmente', WHATSAPP: 'pelo WhatsApp', REDES: 'pelas redes sociais', OUTRO: 'direto com a loja'};
  const REASONS = {OFENSIVO: 'É ofensiva', DADOS_PESSOAIS: 'Expõe dados pessoais', FALSO: 'Não é verdadeira', SPAM: 'É propaganda', NAO_E_CLIENTE: 'Não é de um cliente', OUTRO: 'Outro motivo'};
  const COMPLAINTS = {NAO_ENTREGOU: 'Não entregou', PRODUTO_DIFERENTE: 'Entregou diferente do combinado', COBRANCA: 'Problema com cobrança', LOJA_FALSA: 'A loja parece falsa', DADOS_PESSOAIS: 'Uso indevido dos meus dados', SEGURANCA_ALIMENTAR: 'Problema de segurança alimentar', OUTRO: 'Outro motivo'};
  const FOLLOW = {OPEN: 'Recebida, aguardando análise.', IN_REVIEW: 'Em análise.', RESOLVED: 'Resolvida.', DISMISSED: 'Encerrada sem medidas.', CONTESTED: 'Em nova análise.'};
  const say = (id, text, error = true) => { node(id).textContent = text; node(id).classList.toggle('error', !!text && error); };
  let data, filter = '', page = 0, product = null, productPage = 0;

  async function read(query) {
    const res = await fetch(`${api}/reputation?${new URLSearchParams(query)}`, {headers: {Accept: 'application/json'}});
    if (!res.ok) throw new Error();
    return res.json();
  }

  function card(r) {
    const origin = r.origin === 'EXTERNAL' ? 'Experiência externa — compra não verificada pela plataforma' : r.verified ? 'Encomenda feita pela plataforma e confirmada' : 'Vinculada a um pedido';
    return el('li', {className: 'sf-review'},
      el('p', {className: 'sf-review-head'}, el('span', {className: 'sf-stars', textContent: stars(r.rating), role: 'img', 'aria-label': `${r.rating} de 5 estrelas`}), el('strong', {textContent: r.name}), el('small', {textContent: day(r.createdAt)})),
      el('p', {className: 'sf-origin', textContent: origin + (r.origin === 'EXTERNAL' && CHANNELS[r.channel] ? ` · comprou ${CHANNELS[r.channel]}` : '')}),
      r.productName && !product ? el('p', {className: 'sf-hint', textContent: r.productName}) : null,
      r.options?.length ? el('p', {className: 'sf-hint', textContent: r.options.join(' · ')}) : null,
      r.comment ? el('p', {className: 'sf-comment', textContent: r.comment}) : null,
      r.reply ? el('p', {className: 'sf-reply'}, el('strong', {textContent: 'Resposta da loja: '}), r.reply) : null,
      el('button', {type: 'button', className: 'sf-text', textContent: 'Denunciar avaliação', onclick: () => openReport(r)}));
  }

  function summary(s) {
    if (!s.count) return [el('p', {className: 'sf-hint', textContent: 'Esta loja ainda não tem avaliações. Uma loja nova não é uma loja ruim: ela só está começando aqui.'})];
    const origin = (label, n) => el('li', {textContent: n.count ? `${label}: ${average(n.average)} ★ em ${times(n.count)}` : `${label}: nenhuma`});
    return [el('p', {className: 'sf-rep-big'}, el('strong', {textContent: average(s.average)}), el('span', {className: 'sf-stars', 'aria-hidden': 'true', textContent: stars(s.average)}), el('small', {textContent: times(s.count)})),
      el('ul', {className: 'sf-rep-origins'}, origin('Vinculadas a pedidos', s.linked), origin('Externas', s.external)),
      el('ol', {className: 'sf-rep-bars', 'aria-label': 'Avaliações por número de estrelas'}, ...[5, 4, 3, 2, 1].map(n => el('li', {},
        el('span', {textContent: `${n} ★`}), el('meter', {min: 0, max: s.count, value: s.distribution[n - 1], 'aria-label': `${s.distribution[n - 1]} com ${n} estrelas`}), el('span', {textContent: String(s.distribution[n - 1])}))))];
  }

  async function list(reset) {
    if (reset) page = 0;
    data = await read({filter, page});
    node('rep-summary').replaceChildren(...summary(data.summary));
    node('rep-seals').replaceChildren(...data.seals.map(s => el('li', {textContent: s})));
    node('rep-seals').hidden = !data.seals.length;
    node('rep-filters').hidden = !data.summary.count;
    const items = data.reviews.map(card);
    if (reset) node('rep-list').replaceChildren(...(items.length || !data.summary.count ? items : [el('li', {className: 'sf-hint', textContent: 'Nenhuma avaliação deste tipo.'})]));
    else node('rep-list').append(...items);
    node('rep-more').hidden = !data.more;
  }

  // ---- products ----
  async function productList(reset) {
    if (reset) { productPage = 0; node('pr-list').replaceChildren(); }
    const d = await read({product: product.id, page: productPage});
    node('pr-summary').textContent = `${product.name}: ${average(d.summary.average)} ★ em ${times(d.summary.count)}`;
    node('pr-list').append(...d.reviews.map(card));
    node('pr-more').hidden = !d.more;
  }
  async function openProduct(p) {
    product = p;
    node('pr-summary').textContent = 'Carregando…';
    node('product-reviews').showModal();
    try { await productList(true); } catch { node('pr-summary').textContent = 'Não foi possível carregar as avaliações.'; }
  }
  node('product-reviews').addEventListener('close', () => { product = null; });
  node('pr-more').onclick = () => { productPage++; void productList(false); };

  // ---- the challenge against robots ----
  const widgets = {};
  let loading;
  function challenge(box, action) {
    if (!data.turnstileSiteKey) return;
    loading ||= new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.onload = resolve;
      script.onerror = () => { loading = null; reject(new Error()); };
      document.head.append(script);
    });
    loading.then(() => {
      // One box per form; the action is part of what the server checks.
      if (widgets[box]?.action === action) { turnstile.reset(widgets[box].id); return; }
      if (widgets[box]) turnstile.remove(widgets[box].id);
      widgets[box] = {action, id: turnstile.render(node(box), {sitekey: data.turnstileSiteKey, action})};
    }).catch(() => {});
  }
  const token = box => widgets[box] ? turnstile.getResponse(widgets[box].id) || '' : '';

  // ---- review of who bought outside ----
  const note = id => node(id).replaceChildren(el('option', {value: '0', textContent: 'Sem nota'}), ...[5, 4, 3, 2, 1].map(n => el('option', {value: String(n), textContent: `${n} ★`})));
  for (const id of ['review-quality', 'review-service', 'review-deadline']) note(id);
  node('review-stars').replaceChildren(...[1, 2, 3, 4, 5].map(n => el('label', {},
    el('input', {type: 'radio', name: 'rating', value: String(n)}), el('span', {textContent: `${n} ★`}))));
  function openReview() {
    const can = data.channels;
    node('review-contact').hidden = false;
    node('review-form').hidden = true;
    node('review-closed').hidden = !!can.length;
    node('review-contact-label').hidden = node('review-send').hidden = !can.length;
    node('review-contact-label').firstChild.textContent = can.length > 1 ? 'Seu e-mail ou celular com DDD' : can[0] === 'phone' ? 'Seu celular com DDD' : 'Seu e-mail';
    say('review-contact-message', '');
    node('review-dialog').showModal();
    challenge('review-captcha', 'review');
  }
  node('rep-write').onclick = openReview;
  node('review-contact').onsubmit = async e => {
    e.preventDefault();
    node('review-send').disabled = true;
    say('review-contact-message', 'Enviando o código…', false);
    try {
      await post('/reviews/code', {contact: node('review-to').value, captcha: token('review-captcha')});
      node('review-contact').hidden = true;
      node('review-form').hidden = false;
      say('review-message', 'Enviamos um código para o seu contato. Ele vale por 10 minutos.', false);
      node('review-code').focus();
    } catch (err) {
      say('review-contact-message', err.message);
      challenge('review-captcha', 'review');
    } finally { node('review-send').disabled = false; }
  };
  node('review-form').onsubmit = async e => {
    e.preventDefault();
    const rating = Number(node('review-form').querySelector('input[name=rating]:checked')?.value || 0);
    if (!rating) { say('review-message', 'Escolha a sua nota.'); return; }
    try {
      const out = await post('/reviews', {contact: node('review-to').value, code: node('review-code').value, channel: node('review-channel').value, rating,
        aspects: {quality: Number(node('review-quality').value), service: Number(node('review-service').value), deadline: Number(node('review-deadline').value)},
        comment: node('review-comment').value, name: node('review-name').value});
      node('review-dialog').close();
      node('review-form').reset();
      await list(true);
      node('rep-title').scrollIntoView({block: 'start'});
      say('notice', out.status === 'PENDING' ? 'Recebemos a sua avaliação. Ela aparece depois de uma conferência.' : 'Obrigado! Sua avaliação foi publicada.', false);
      node('notice').hidden = false;
    } catch (err) { say('review-message', err.message); }
  };

  // ---- reports ----
  let target = null; // a review, or the shop (null)
  function openReport(review) {
    target = review || null;
    node('report-title').textContent = target ? 'Denunciar avaliação' : 'Denunciar esta loja';
    node('report-help').textContent = target ? 'A avaliação continua no ar até uma pessoa da plataforma analisar.' : 'A denúncia vai para a plataforma, não para a loja. Ela é analisada por uma pessoa.';
    node('report-reason').replaceChildren(...Object.entries(target ? REASONS : COMPLAINTS).map(([value, text]) => el('option', {value, textContent: text})));
    node('report-contact-label').hidden = !!target;
    node('report-detail').value = node('report-contact').value = '';
    node('report-send').hidden = false;
    say('report-message', '');
    node('report-dialog').showModal();
    challenge('report-captcha', target ? 'report' : 'complaint');
  }
  node('complain-open').onclick = () => openReport(null);
  node('report-form').onsubmit = async e => {
    e.preventDefault();
    node('report-send').disabled = true;
    const body = {reason: node('report-reason').value, detail: node('report-detail').value, captcha: token('report-captcha')};
    try {
      if (target) await post(`/reviews/${target.id}/report`, body);
      const out = target ? null : await post('/complaints', {...body, contact: node('report-contact').value});
      node('report-send').hidden = true;
      say('report-message', out ? `Denúncia enviada. Guarde o código para acompanhar: ${out.code}` : 'Denúncia enviada. Obrigado.', false);
    } catch (err) {
      say('report-message', err.message);
      challenge('report-captcha', target ? 'report' : 'complaint');
    } finally { node('report-send').disabled = false; }
  };
  node('follow-open').onclick = () => { say('follow-message', ''); node('follow-dialog').showModal(); };
  node('follow-form').onsubmit = async e => {
    e.preventDefault();
    try {
      const out = await post('/complaints/status', {code: node('follow-code').value});
      say('follow-message', FOLLOW[out.status] + (out.resolution ? ` ${out.resolution}` : ''), false);
    } catch (err) { say('follow-message', err.status === 404 ? 'Não encontramos uma denúncia com esse código.' : err.message); }
  };

  for (const button of node('rep-filters').children) button.onclick = () => {
    filter = button.dataset.filter;
    for (const b of node('rep-filters').children) b.setAttribute('aria-pressed', String(b === button));
    void list(true);
  };
  node('rep-more').onclick = () => { page++; void list(false); };

  void (async () => {
    if (!slug) return;
    try { await list(true); } catch { return; } // a shop not found says so by itself
    node('reputacao').hidden = node('rep-write').hidden = false;
    const numbers = data.products;
    ratingOf = p => numbers[p.id] ? el('button', {type: 'button', className: 'sf-text sf-rating', textContent: `★ ${average(numbers[p.id].average)} (${numbers[p.id].count})`,
      'aria-label': `${average(numbers[p.id].average)} de 5 em ${times(numbers[p.id].count)}: ver o que os clientes dizem de ${p.name}`,
      onclick: e => { e.stopPropagation(); void openProduct(p); }}) : null;
    if (Object.keys(numbers).length && shop) repaint();
    if (asked) {
      // The storefront may still be loading; the form waits for it.
      const wait = () => {
        if (node('shop').hidden) { setTimeout(wait, 100); return; }
        history.replaceState(history.state, '', location.pathname + location.search); // a reload does not ask again
        openReview();
      };
      wait();
    }
  })();
})();
