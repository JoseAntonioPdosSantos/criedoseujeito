'use strict';
// The sections of the person's space that exist only where the platform turned them on (decisions 0068 to 0072).
// It uses the helpers of conta.js; everything is decided by the server.
(() => {
  const button = (text, onclick, props = {}) => el('button', {type: 'button', className: 'button', textContent: text, onclick, ...props});
  const guard = (where, action) => async event => {
    event?.preventDefault?.();
    try { await action(event); } catch (e) { fail(where, e); }
  };
  const note = text => el('p', {className: 'hint', textContent: text});
  const message = id => el('p', {id, className: 'message', role: 'status'});
  const field = (label, props) => el('label', {}, label, el(props.tag || 'input', {...props, tag: undefined}));
  const check = (label, props) => el('label', {className: 'check'}, el('input', {type: 'checkbox', ...props}), ` ${label}`);
  const cents = text => { const v = Number(String(text).replace(/\./g, '').replace(',', '.')); return text.trim() && v > 0 ? Math.round(v * 100) : null; };
  const reais = v => v ? (v / 100).toFixed(2).replace('.', ',') : '';
  const list = (rows, empty) => rows.length ? el('ul', {className: 'sessions'}, ...rows) : note(empty);
  const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

  // A section of the menu and its page: made only when its function is on.
  function section(name, menu, title, paint) {
    const nav = $('space-nav').querySelector('ul');
    if (!nav.querySelector(`a[href="#${name}"]`)) {
      nav.insertBefore(el('li', {}, el('a', {href: `#${name}`, textContent: menu})), nav.querySelector('a[href="#perfil"]').parentNode);
      $('view-privacidade').after(el('section', {id: `view-${name}`, 'data-view': '', 'aria-labelledby': `h-${name}`, hidden: true},
        el('h2', {id: `h-${name}`, tabIndex: -1, textContent: title}), el('div', {id: `${name}-body`})));
    }
    VIEWS[name] = (...args) => paint($(`${name}-body`), ...args);
  }

  // Preferences, favorites and dates (decision 0068).
  let mine;
  const save = (method, path, body) => call(method, '/personal' + path, body);

  function consent(purpose, title, text, where, repaint, ready = true) {
    const on = mine.consents.includes(purpose);
    const change = granted => guard(where, async () => { await save('PUT', '/consents', {purpose, granted, notice: mine.notice}); await repaint(); });
    return el('div', {className: 'consent'}, el('h3', {textContent: title}), el('p', {textContent: text}),
      el('p', {className: 'consent-state', textContent: on ? 'Autorizado por você.' : 'Não autorizado.'}),
      on ? button('Retirar autorização', change(false), {'aria-label': `Retirar autorização: ${title}`})
        : button('Autorizar', change(true), {disabled: !ready, 'aria-label': `Autorizar: ${title}`}));
  }
  const keep = repaint => consent('PERSONAL', 'Guardar meu espaço', 'Guardamos preferências, favoritos e datas para você. Retirar apaga tudo isso.', 'personal-message', repaint);

  async function paintPreferences(box) {
    mine = await save('GET', '');
    const again = () => paintPreferences(box);
    const p = mine.preferences;
    const words = (id, label, value) => field(label, {id, value: value.join(', '), maxLength: 300, autocomplete: 'off'});
    const typed = id => $(id).value.split(',');
    box.replaceChildren(keep(again), message('personal-message'), mine.consents.includes('PERSONAL') ? el('form', {onsubmit: guard('personal-message', async () => {
      await save('PUT', '/preferences', {flavors: typed('pref-flavors'), styles: typed('pref-styles'), colors: typed('pref-colors'),
        productTypes: typed('pref-types'), budgetCents: cents($('pref-budget').value)});
      await again(); say('personal-message', 'Preferências salvas.');
    })}, note('Separe por vírgulas. Não escreva aqui informação de saúde: alergias têm um lugar próprio e protegido.'),
    words('pref-flavors', 'Sabores', p.flavors), words('pref-styles', 'Estilos', p.styles), words('pref-colors', 'Cores', p.colors),
    words('pref-types', 'Tipos de produto', p.productTypes),
    field('Orçamento habitual (R$)', {id: 'pref-budget', inputMode: 'decimal', value: reais(p.budgetCents)}),
    el('button', {className: 'button', textContent: 'Salvar preferências'})) : note('Autorize para preencher.'));
  }

  async function paintFavorites(box) {
    mine = await save('GET', '');
    const again = () => paintFavorites(box);
    const shops = (await call('GET', '/shops')).shops || [];
    const row = f => el('li', {}, el('strong', {textContent: f.gone ? 'Não está mais disponível' : f.productName || f.name}),
      el('small', {textContent: f.gone ? 'A loja ou o produto saiu do ar.' : `${f.productName ? f.name + ' · ' : ''}${f.list === 'WISH' ? 'Lista de desejos' : 'Favorito'}`}),
      !f.gone && f.slug ? el('a', {href: `/${f.slug}${f.product ? `?produto=${encodeURIComponent(f.product)}` : ''}`, textContent: f.product ? 'Ver o produto na loja' : 'Ver a loja',
        'aria-label': f.product ? `Ver ${f.productName} na loja ${f.name}` : `Ver a loja ${f.name}`}) : null,
      button('Remover', guard('personal-message', async () => { await save('DELETE', `/favorites/${f.id}`); await again(); }), {'aria-label': `Remover: ${f.productName || f.name}`}));
    box.replaceChildren(keep(again), message('personal-message'), list(mine.favorites.map(row), 'Nada guardado ainda.'),
      mine.consents.includes('PERSONAL') && shops.length ? el('form', {onsubmit: guard('personal-message', async () => {
        await save('POST', '/favorites', {list: $('fav-list').value, shop: $('fav-shop').value});
        await again(); say('personal-message', 'Guardado.');
      })}, el('h3', {textContent: 'Guardar uma loja'}),
      el('label', {}, 'Loja', el('select', {id: 'fav-shop'}, ...shops.map(s => el('option', {value: s.slug, textContent: s.name})))),
      el('label', {}, 'Em', el('select', {id: 'fav-list'}, el('option', {value: 'FAVORITE', textContent: 'Favoritos'}), el('option', {value: 'WISH', textContent: 'Lista de desejos'}))),
      el('button', {className: 'button', textContent: 'Guardar'})) : null);
  }

  async function paintOccasions(box, editing) {
    mine = await save('GET', '');
    const again = () => paintOccasions(box);
    const o = mine.occasions.find(x => x.id === editing) || {label: '', day: '', month: 1, year: null, budgetCents: null, leadDays: 14, remind: false, paused: false};
    const reminding = mine.consents.includes('REMINDERS');
    const row = x => el('li', {}, el('strong', {textContent: x.label}),
      el('small', {textContent: [x.next ? `Próxima: ${calendarDay(x.next)}` : 'Data que já passou', x.budgetCents ? `orçamento ${brl(x.budgetCents)}` : '',
        x.remind ? (x.paused ? 'aviso pausado' : `aviso ${x.leadDays} dias antes`) : 'sem aviso'].filter(Boolean).join(' · ')}),
      button('Editar', () => void paintOccasions(box, x.id), {'aria-label': `Editar: ${x.label}`}),
      x.remind ? button(x.paused ? 'Retomar aviso' : 'Pausar aviso', guard('personal-message', async () => {
        await save('PUT', '/occasions', {...x, paused: !x.paused}); await again();
      }), {'aria-label': `${x.paused ? 'Retomar' : 'Pausar'}: ${x.label}`}) : null,
      button('Apagar', guard('personal-message', async () => { await save('DELETE', `/occasions/${x.id}`); await again(); }), {'aria-label': `Apagar: ${x.label}`}));
    box.replaceChildren(keep(again),
      mine.consents.includes('PERSONAL') ? consent('REMINDERS', 'Avisos por e-mail', 'Antes das datas que você marcar, enviamos um e-mail. Nada é comprado sozinho.', 'personal-message', again) : null,
      message('personal-message'), list(mine.occasions.map(row), 'Nenhuma data guardada.'),
      mine.consents.includes('PERSONAL') ? el('form', {onsubmit: guard('personal-message', async () => {
        const year = $('occ-year').value.trim();
        await save('PUT', '/occasions', {id: o.id || '', version: o.version || 0, label: $('occ-label').value, day: Number($('occ-day').value),
          month: Number($('occ-month').value), year: year ? Number(year) : null, budgetCents: cents($('occ-budget').value),
          leadDays: Number($('occ-lead').value) || 14, remind: $('occ-remind').checked, paused: o.paused});
        await again(); say('personal-message', 'Data salva.');
      })}, el('h3', {textContent: o.id ? 'Editar data' : 'Nova data'}),
      field('Nome (ex.: aniversário da mãe)', {id: 'occ-label', value: o.label, required: true, maxLength: 60, autocomplete: 'off'}),
      field('Dia', {id: 'occ-day', type: 'number', min: 1, max: 31, required: true, value: o.day}),
      el('label', {}, 'Mês', el('select', {id: 'occ-month'}, ...MONTHS.map((m, i) => el('option', {value: i + 1, textContent: m, selected: o.month === i + 1})))),
      field('Ano (em branco: todo ano)', {id: 'occ-year', inputMode: 'numeric', value: o.year || ''}),
      field('Orçamento (R$)', {id: 'occ-budget', inputMode: 'decimal', value: reais(o.budgetCents)}),
      field('Avisar quantos dias antes', {id: 'occ-lead', type: 'number', min: 1, max: 90, value: o.leadDays}),
      check('Avisar por e-mail', {id: 'occ-remind', checked: o.remind, disabled: !reminding}),
      el('button', {className: 'button', textContent: 'Salvar data'}),
      o.id ? button('Cancelar edição', again) : null) : null);
  }

  // Buying again: what changed since, before going to the shop (decision 0068).
  function compare() {
    const show = VIEWS.pedido;
    if (show.compares) return;
    VIEWS.pedido = async (slug, protocol) => {
      await show(slug, protocol);
      const again = [...$('order').querySelectorAll('button')].find(b => b.textContent === 'Pedir de novo');
      if (!again) return;
      const box = el('div', {id: 'repeat-box'});
      again.before(button('Comparar com hoje', guard('space-message', async () => {
        const d = await call('GET', `/orders/${encodeURIComponent(slug)}/${encodeURIComponent(protocol)}/repeat`);
        box.replaceChildren(el('p', {role: 'status', textContent: !d.available ? 'Parte deste pedido não está disponível como antes.'
          : d.changed ? 'O preço mudou desde o pedido.' : 'Está disponível pelo mesmo preço.'}),
        el('ul', {className: 'order-items'}, ...d.items.map(i => el('li', {}, el('span', {}, el('strong', {textContent: i.title}),
          el('small', {textContent: i.available ? `antes ${brl(i.thenCents)}` : i.reason || 'Indisponível'})),
        el('span', {textContent: i.available ? `hoje ${brl(i.nowCents)}` : 'indisponível'})))));
      })), box);
    };
    VIEWS.pedido.compares = true;
  }

  // Which shops may write (decision 0070). The yes is shop by shop and starts off.
  async function paintNews(box) {
    const d = await call('GET', '/marketing');
    const again = () => paintNews(box);
    const row = s => el('li', {}, el('strong', {textContent: s.name}), el('small', {textContent: s.on ? 'Pode escrever para você.' : 'Não escreve para você.'}),
      button(s.on ? 'Parar de receber' : 'Quero receber', guard('news-message', async () => {
        await call('PUT', '/marketing', {shop: s.shop, granted: !s.on, notice: d.notice});
        await again();
      }), {'aria-label': `${s.on ? 'Parar de receber' : 'Quero receber'}: ${s.name}`}));
    box.replaceChildren(note('Cada loja que você conhece só pode enviar novidades se você aceitar aqui. A loja vê quantas pessoas aceitaram, não quem.'),
      message('news-message'), list((d.shops || []).map(row), 'Você ainda não tem lojas.'));
  }

  // Requests for a quote between shops (decision 0071). Nobody learns who asks until an offer is accepted.
  const OFFER = {SENT: 'Aguardando você', ACCEPTED: 'Aceita: aguardando a loja confirmar', NOT_CHOSEN: 'Não escolhida', CONFIRMED: 'A loja confirmou que atende', DECLINED: 'A loja não vai atender'};
  const QUOTE = {DRAFT: 'Rascunho: ninguém vê', OPEN: 'Publicado', EXPIRED: 'Venceu', ACCEPTED: 'Proposta escolhida', CLOSED: 'Encerrado', HELD: 'Em análise da plataforma'};
  async function paintQuotes(box, prefill) {
    const {quotes} = await call('GET', '/quotes');
    const again = () => paintQuotes(box);
    let from = {};
    try { from = JSON.parse(prefill || '{}'); } catch { /* an address somebody cut short */ }
    const offer = (q, o) => el('li', {}, el('strong', {textContent: `${o.shop}: ${brl(o.priceCents)}${o.deliveryCents ? ` + entrega ${brl(o.deliveryCents)}` : ''}`}),
      el('small', {textContent: `${o.description} · ${OFFER[o.status] || o.status}`}),
      el('a', {href: `/${o.slug}`, textContent: 'Ver a loja', 'aria-label': `Ver a loja ${o.shop}`}),
      q.status === 'OPEN' && o.status === 'SENT' ? el('div', {}, check(`Enviar meu nome e telefone para ${o.shop}`, {id: `share-${o.id}`}),
        button('Escolher esta proposta', guard('quote-message', async () => {
          await call('POST', `/quotes/${q.id}/accept`, {offer: o.id, shareContact: $(`share-${o.id}`).checked});
          await again(); say('quote-message', 'Proposta escolhida. A loja vai confirmar se atende.');
        }), {'aria-label': `Escolher a proposta de ${o.shop}`})) : null);
    const row = q => el('li', {}, el('strong', {textContent: `${q.category} · ${calendarDay(q.day)}`}),
      el('small', {textContent: `${q.city}/${q.uf} · quantidade ${q.quantity} · ${QUOTE[q.status] || q.status}`}), el('p', {textContent: q.description}),
      q.status === 'DRAFT' ? button('Publicar para as lojas', guard('quote-message', async () => {
        await call('POST', `/quotes/${q.id}/publish`); await again(); say('quote-message', 'Publicado. As propostas aparecem aqui.');
      }), {'aria-label': `Publicar: ${q.category}`}) : null,
      ['DRAFT', 'OPEN', 'HELD'].includes(q.status) ? button(q.status === 'DRAFT' ? 'Apagar' : 'Encerrar', guard('quote-message', async () => {
        await call('DELETE', `/quotes/${q.id}`); await again();
      }), {'aria-label': `${q.status === 'DRAFT' ? 'Apagar' : 'Encerrar'}: ${q.category}`}) : null,
      q.offers.length ? el('ul', {className: 'sessions'}, ...q.offers.map(o => offer(q, o))) : null);
    box.replaceChildren(note('Descreva o que quer. Lojas da cidade que participam podem propor. Não é pedido nem pagamento.'), message('quote-message'),
      list(quotes.map(row), 'Nenhum pedido de orçamento.'),
      el('form', {onsubmit: guard('quote-message', async () => {
        await call('POST', '/quotes', {category: $('q-category').value, description: $('q-description').value, city: $('q-city').value, uf: $('q-uf').value,
          day: $('q-day').value, quantity: Number($('q-quantity').value), budgetCents: cents($('q-budget').value), delivery: $('q-delivery').checked});
        await again(); say('quote-message', 'Rascunho salvo. Confira e publique.');
      })}, el('h3', {textContent: 'Novo pedido de orçamento'}),
      note('Não escreva nome, telefone, endereço nem informação de saúde.'),
      field('Tipo de produto', {id: 'q-category', required: true, maxLength: 60, value: from.category || ''}),
      field('O que você quer', {tag: 'textarea', id: 'q-description', required: true, maxLength: 500, rows: 4, value: from.description || ''}),
      field('Cidade', {id: 'q-city', required: true, maxLength: 80, value: from.city || ''}),
      field('Estado (UF)', {id: 'q-uf', required: true, maxLength: 2, value: from.uf || ''}),
      field('Data', {id: 'q-day', type: 'date', required: true, value: from.day || ''}),
      field('Quantidade', {id: 'q-quantity', type: 'number', min: 1, required: true, value: from.quantity || 1}),
      field('Valor máximo (R$, opcional)', {id: 'q-budget', inputMode: 'decimal', value: reais(from.budgetCents)}),
      check('Preciso de entrega', {id: 'q-delivery', checked: Boolean(from.delivery)}),
      el('button', {className: 'button', textContent: 'Salvar rascunho'})));
  }

  // Party plans (decision 0072): each item says only what its own order or quote proves.
  const STATE = {SEM_FORNECEDOR: 'Sem fornecedor', AGUARDANDO: 'Aguardando confirmação', CONFIRMADO: 'Confirmado pela loja', NAO_CONFIRMADO: 'Não confirmado'};
  async function paintParties(box, id) {
    const {plans} = await call('GET', '/parties');
    const plan = plans.find(p => p.id === id);
    const view = plan ? await call('GET', `/parties/${id}`) : null;
    const quotes = (await call('GET', '/quotes').catch(() => ({quotes: []}))).quotes;
    const orders = (await call('GET', '/orders')).orders || [];
    const save = (p, items) => call('PUT', '/parties', {...p, items});
    const links = [['', 'Sem ligação'],
      ...orders.map(o => [`o:${o.shop.slug}:${o.protocol}`, `Pedido ${o.protocol} (${o.shop.name})`]),
      ...quotes.map(q => [`q:${q.id}`, `Orçamento: ${q.category}, ${calendarDay(q.day)}`])];
    const linkOf = i => i.protocol ? `o:${i.shop}:${i.protocol}` : i.quoteId ? `q:${i.quoteId}` : '';
    const linked = (item, value) => {
      const [kind, a, b] = value.split(':');
      return {category: item.category, ...(kind === 'o' ? {shop: a, protocol: b} : kind === 'q' ? {quoteId: a} : {})};
    };
    const item = (s, n) => {
      const select = el('select', {id: `link-${n}`}, ...links.map(([v, t]) => el('option', {value: v, textContent: t, selected: v === linkOf(s)})));
      select.onchange = guard('party-message', async () => {
        await save(plan, plan.items.map((x, i) => i === n ? linked(x, select.value) : x));
        await paintParties(box, id);
      });
      const found = view.suggestions[s.category] || [];
      return el('li', {}, el('strong', {textContent: s.category}),
        el('small', {textContent: `${STATE[s.state]}${s.valueCents ? ` · ${brl(s.valueCents)}` : ' · valor desconhecido'}${s.partial ? ' e itens a calcular' : ''}`}),
        el('label', {}, `Ligar ${s.category} a`, select),
        s.state === 'SEM_FORNECEDOR' && found.length ? el('ul', {}, ...found.map(f => el('li', {},
          el('a', {href: `/${f.shop}`, textContent: `${f.name}: ${f.product}${f.fromCents ? ` (preço base ${brl(f.fromCents)})` : ' (preço sob consulta)'}`})))) : null);
    };
    if (view) {
      const t = view.totals;
      box.replaceChildren(el('p', {}, el('a', {href: '#festas', textContent: 'Voltar aos planos'})), el('h3', {textContent: `${plan.name} · ${calendarDay(plan.day)}`}),
        note('Este plano não reserva nem pede nada. Cada loja confirma o seu item.'), message('party-message'),
        el('ul', {className: 'sessions'}, ...view.items.map(item)),
        el('p', {}, el('strong', {textContent: `Confirmado: ${brl(t.confirmedCents)}. Aguardando: ${brl(t.pendingCents)}.`}),
          ` Entrega informada à parte: ${brl(t.deliveryCents)}. Itens sem valor definido: ${t.unknown}.${plan.budgetCents ? ` Orçamento: ${brl(plan.budgetCents)}.` : ''}`),
        button('Apagar este plano', guard('party-message', async () => { await call('DELETE', `/parties/${id}`); location.hash = '#festas'; })));
      return;
    }
    box.replaceChildren(note('Reúna o que a sua festa precisa e acompanhe cada item.'), message('party-message'),
      list(plans.map(p => el('li', {}, el('a', {href: `#festas/${p.id}`, textContent: `${p.name} · ${calendarDay(p.day)}`}),
        el('small', {textContent: p.items.map(i => i.category).join(', ')}))), 'Nenhum plano ainda.'),
      el('form', {onsubmit: guard('party-message', async () => {
        const items = $('p-items').value.split(',').map(s => s.trim()).filter(Boolean).map(category => ({category}));
        const saved = await call('PUT', '/parties', {name: $('p-name').value, city: $('p-city').value, uf: $('p-uf').value, day: $('p-day').value,
          budgetCents: cents($('p-budget').value), items});
        location.hash = `#festas/${saved.id}`;
      })}, el('h3', {textContent: 'Novo plano'}),
      field('Nome', {id: 'p-name', required: true, maxLength: 80}), field('Cidade', {id: 'p-city', required: true, maxLength: 80}),
      field('Estado (UF)', {id: 'p-uf', maxLength: 2}), field('Data', {id: 'p-day', type: 'date', required: true}),
      field('O que precisa, separado por vírgulas', {id: 'p-items', required: true, maxLength: 300, placeholder: 'bolo, salgados, doces'}),
      field('Orçamento total (R$, opcional)', {id: 'p-budget', inputMode: 'decimal'}),
      el('button', {className: 'button', textContent: 'Criar plano'})));
  }

  const parts = {rfq: () => section('orcamentos', 'Orçamentos', 'Pedidos de orçamento', paintQuotes),
    events: () => section('festas', 'Festas', 'Planos de festa', paintParties),
    growth: () => section('novidades', 'Novidades', 'Novidades das lojas', paintNews), personal: () => {
    section('datas', 'Datas', 'Datas para lembrar', paintOccasions);
    section('favoritos', 'Favoritos', 'Favoritos e desejos', paintFavorites);
    section('preferencias', 'Preferências', 'Minhas preferências', paintPreferences);
    compare();
  }};

  window.Pessoal = {
    parts, button, guard, note, message, field, check, cents, reais, list, section,
    async setup() {
      let on = {};
      try { on = await call('GET', '/features'); } catch { return; }
      if (!me.emailVerified) return;
      for (const [name, add] of Object.entries(parts)) if (on[name]) add();
    },
  };
})();
