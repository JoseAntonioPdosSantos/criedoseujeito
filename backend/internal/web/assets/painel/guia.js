'use strict';
// The shop's guide (decision 0059): overview, library, a topic and what the shop says of its operation.
(() => {
  const {NATURES, ACTIONS, PENDING, el, api, act, nature, card} = window.Guia;
  const $ = id => document.getElementById(id);
  const view = $('view');
  const SPHERES = {FEDERAL: 'Federal', STATE: 'Estadual', MUNICIPAL: 'Municipal'};
  const UFS = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
  const filters = {q: '', theme: '', sphere: '', authority: ''};
  let overview = null;
  const day = iso => iso ? iso.split('-').reverse().join('/') : '';
  function say(text, error) {
    $('message').textContent = text;
    $('message').classList.toggle('error', !!error);
  }
  const fail = e => say(e.message, true);

  async function home() {
    const o = overview;
    const empty = !o.progress.total;
    const noPlace = !o.profile.uf || !o.profile.city;
    const list = el('ul', {className: 'cards'}, ...o.actions.map(c => card(c, {changed: () => say('Guardado.'), fail})));
    return [
      el('h2', {textContent: 'O que fazer agora'}),
      o.actions.length ? list : el('p', {textContent: 'Nada pendente no Guia agora.'}),
      empty ? el('p', {className: 'guia-warn', textContent: 'Ainda não há orientações aprovadas para a sua operação. Isso não quer dizer que não existam obrigações: consulte a vigilância sanitária da sua cidade ou o órgão competente.'}) : null,
      noPlace ? el('p', {className: 'hint', textContent: 'Sem estado e cidade informados, orientações estaduais e municipais não aparecem. Isso não quer dizer que elas não existam.'}) : null,
      empty ? null : el('h2', {textContent: 'Seu progresso'}),
      empty ? null : el('p', {textContent: `${o.progress.read} de ${o.progress.total} orientações marcadas como lidas.`}),
      empty ? null : el('p', {className: 'hint', textContent: 'Este progresso registra suas atividades no Guia, não comprova atendimento às normas.'}),
      o.updates.length ? el('h2', {textContent: 'O que mudou'}) : null,
      o.updates.length ? el('ul', {}, ...o.updates.map(u => el('li', {},
        el('a', {href: `#topico/${encodeURIComponent(u.slug)}`, textContent: u.title}),
        ` — ${u.withdrawn ? 'uma orientação que você leu foi retirada' : `versão ${u.version}, ${day(u.date)}: ${u.note}`}`))) : null,
      o.themes.length ? el('h2', {textContent: 'Temas'}) : null,
      o.themes.length ? el('ul', {className: 'cards'}, ...o.themes.map(t => el('li', {className: 'guia-card'},
        el('h3', {}, el('a', {href: '#biblioteca', textContent: t.label, onclick: () => { filters.theme = t.key; }})),
        el('p', {textContent: `${t.read} de ${t.count} lidas`})))) : null,
    ];
  }

  async function library() {
    const results = el('div');
    const count = el('p', {className: 'hint', role: 'status'});
    let authorities = null;
    const select = (label, key, options) => el('label', {}, label, el('select', {onchange: e => { filters[key] = e.target.value; void load(); }},
      ...options.map(([value, text]) => el('option', {value, textContent: text, selected: filters[key] === value}))));
    const authority = el('select', {onchange: e => { filters.authority = e.target.value; void load(); }});
    let timer;
    async function load() {
      try {
        const data = await api('GET', '/topics?' + new URLSearchParams(filters));
        if (!authorities) {
          authorities = data.authorities;
          authority.replaceChildren(el('option', {value: '', textContent: 'Todas'}), ...authorities.map(a => el('option', {value: a, textContent: a, selected: filters.authority === a})));
        }
        count.textContent = data.items.length === 1 ? '1 orientação' : `${data.items.length} orientações`;
        results.replaceChildren(data.items.length ? el('ul', {className: 'cards'}, ...data.items.map(i => el('li', {className: 'guia-card'},
          el('h3', {}, el('a', {href: `#topico/${encodeURIComponent(i.slug)}`, textContent: i.title})),
          ...i.categories.map(nature),
          el('p', {textContent: i.question}),
          el('p', {className: 'hint', textContent: [`cerca de ${i.minutes} min`, i.spheres.map(s => SPHERES[s]).join(', '), i.read ? 'lida' : '', i.aside ? 'guardada para depois' : '', i.updated ? 'atualizada' : ''].filter(Boolean).join(' · ')}),
          i.applicability === 'UNKNOWN' ? el('p', {className: 'guia-warn', textContent: PENDING}) : null,
        ))) : el('p', {textContent: data.total ? 'Nada encontrado com esses filtros.' : 'Ainda não há orientações aprovadas para a sua operação. Isso não quer dizer que não existam obrigações.'}));
        say('');
      } catch (e) { fail(e); }
    }
    const search = el('input', {type: 'search', maxLength: 80, value: filters.q, oninput: e => { filters.q = e.target.value; clearTimeout(timer); timer = setTimeout(load, 250); }});
    const form = el('form', {className: 'guia-filters', role: 'search', onsubmit: e => { e.preventDefault(); void load(); }},
      el('label', {}, 'Buscar', search),
      select('Tema', 'theme', [['', 'Todos'], ['ALERGENICOS', 'Alergênicos'], ['FORNECEDORES', 'Compras e fornecedores'], ['BOAS_PRATICAS', 'Boas práticas'], ['REVISAO_CATALOGO', 'Revisão de catálogo'], ['ROTULAGEM', 'Rotulagem'], ['OPERACAO', 'Sua operação']]),
      select('Abrangência', 'sphere', [['', 'Todas'], ...Object.entries(SPHERES)]),
      el('label', {}, 'Autoridade', authority));
    await load();
    return [el('h2', {textContent: 'Biblioteca'}), form, count, results];
  }

  async function topic(slug) {
    const t = await api('GET', `/topics/${encodeURIComponent(slug)}`);
    const back = el('p', {}, el('a', {href: '#biblioteca', textContent: '← Biblioteca'}));
    if (!t.available) return [back, el('p', {className: 'guia-warn', textContent: t.message})];
    const c = t.content;
    void act(t.item, 'open', t.version).catch(() => {});
    const sources = Object.fromEntries((c.sources || []).map(s => [s.id, s]));
    const block = (title, text) => text ? [el('h3', {textContent: title}), el('p', {textContent: text})] : [];
    const action = ACTIONS[c.action];
    const state = async (what, done) => { try { await act(t.item, what, t.version); await render(); say(done); } catch (e) { fail(e); } };
    const feedback = el('form', {onsubmit: async e => {
      e.preventDefault();
      const kind = e.submitter.value;
      try {
        await api('POST', `/topics/${encodeURIComponent(slug)}/feedback`, {version: t.version, kind, comment: comment.value});
        comment.value = '';
        say('Obrigado. Seu retorno vai para a equipe que cuida do conteúdo.');
      } catch (err) { fail(err); }
    }});
    const comment = el('textarea', {rows: 3, maxLength: 500});
    feedback.append(el('label', {}, 'Comentário (opcional). Não informe nomes, telefones nem dados de clientes.', comment),
      el('div', {className: 'guia-actions'}, el('button', {value: 'USEFUL', textContent: 'Foi útil'}), el('button', {value: 'NOT_USEFUL', textContent: 'Não ajudou'}),
        el('button', {value: 'OUTDATED', textContent: 'Informação desatualizada ou incorreta'})));
    return [back, el('article', {},
      el('h2', {textContent: c.title}),
      el('p', {}, el('strong', {textContent: c.question})),
      el('p', {textContent: c.summary}),
      t.applicability === 'UNKNOWN' ? el('p', {className: 'guia-warn', textContent: 'A aplicação ao seu caso está pendente de confirmação. ' + PENDING}) : null,
      t.updated ? el('p', {className: 'guia-warn', textContent: `Mudou desde a sua leitura: ${c.changeNote}`}) : null,
      c.legalFrom ? el('p', {className: 'guia-warn', textContent: c.legalFrom > new Date().toLocaleDateString('en-CA') ? `Mudança futura: passa a valer em ${day(c.legalFrom)}.` : `Vale desde ${day(c.legalFrom)}.`}) : null,
      ...block('Contexto', c.context),
      ...block('O que fazer agora', c.todo),
      action ? el('p', {}, el('a', {className: 'button primary', href: action[1], textContent: action[0], onclick: () => { void act(t.item, 'follow', t.version).catch(() => {}); }})) : null,
      ...block('Por que isso importa', c.reason),
      ...block('Exemplo ilustrativo', c.example),
      c.checklist.length ? el('h3', {textContent: 'Perguntas para você'}) : null,
      c.checklist.length ? el('p', {className: 'hint', textContent: 'Só para ajudar a pensar: marcar não registra revisão nenhuma.'}) : null,
      ...c.checklist.map(q => el('label', {className: 'check'}, el('input', {type: 'checkbox'}), ' ' + q)),
      el('h3', {textContent: 'Fontes e a quem se aplica'}),
      el('p', {textContent: c.caveat}),
      el('ul', {}, ...c.claims.map(claim => el('li', {}, nature(claim.category), el('span', {textContent: ' ' + claim.text}),
        el('br'), el('span', {className: 'hint', textContent: NATURES[claim.category][1]}),
        el('ul', {}, ...claim.sources.map(ref => {
          const s = sources[ref.id];
          return el('li', {},
            el('span', {textContent: [s.authority, s.title, s.docRef, ref.provision, s.publishedOn && `publicada em ${day(s.publishedOn)}`, s.checkedOn && `conferida em ${day(s.checkedOn)}`].filter(Boolean).join(' · ') + ' '}),
            el('a', {href: s.url, target: '_blank', rel: 'noopener noreferrer', textContent: 'Ver fonte oficial', ariaLabel: `Ver fonte oficial: ${s.title} (abre em outra aba)`}));
        }))))),
      el('p', {className: 'hint', textContent: `Versão ${t.version}, publicada no Guia em ${day(t.publishedOn)}. Revisar até ${day(c.reviewBy)}. Leitura de cerca de ${t.minutes} min.`}),
      el('div', {className: 'guia-actions'},
        t.read ? el('button', {type: 'button', textContent: 'Marcar como não lida', onclick: () => state('unread', 'Marcada como não lida.')})
          : el('button', {type: 'button', className: 'primary', textContent: 'Li esta orientação', onclick: () => state('read', 'Leitura registrada. Isso não revisa o seu catálogo.')}),
        t.aside ? el('button', {type: 'button', textContent: 'Voltar a sugerir', onclick: () => state('reopen', 'Vai voltar a aparecer.')})
          : el('button', {type: 'button', textContent: 'Depois', onclick: () => state('snooze', 'Guardada por 7 dias.')})),
      el('h3', {textContent: 'Foi útil?'}), feedback)];
  }

  async function operation() {
    const p = overview.profile;
    const owner = overview.owner;
    const select = (name, label, options) => el('label', {}, label, el('select', {name, disabled: !owner},
      ...options.map(([value, text]) => el('option', {value, textContent: text, selected: p[name] === value}))));
    const form = el('form', {onsubmit: async e => {
      e.preventDefault();
      try {
        await api('PUT', '/profile', Object.fromEntries(new FormData(form)));
        overview = await api('GET', '');
        say('Guardado. O Guia passa a considerar essas respostas.');
      } catch (err) { fail(err); }
    }},
      select('activity', 'O que a loja faz', [['NAO_SEI', 'Não sei'], ['ALIMENTO_PREPARADO', 'Prepara alimentos'], ['ALIMENTO_REVENDA', 'Revende alimentos industrializados'], ['NAO_ALIMENTO', 'Não vende alimentos']]),
      select('packaging', 'Como o alimento é embalado', [['NAO_SEI', 'Não sei'], ['EMBALADO_ANTES', 'Embalado antes, sem o cliente presente'], ['EMBALADO_NA_HORA', 'Embalado na hora, a pedido'], ['SEM_EMBALAGEM', 'Servido sem embalagem'], ['VARIA', 'Varia conforme o produto']]),
      select('uf', 'Estado', [['', 'Não informar'], ...UFS.map(u => [u, u])]),
      el('label', {}, 'Cidade', el('input', {name: 'city', maxLength: 80, value: p.city, disabled: !owner, autocomplete: 'off'})),
      owner ? el('button', {className: 'primary', textContent: 'Salvar'}) : el('p', {className: 'hint', textContent: 'Só a dona ou o dono da loja muda estas respostas.'}));
    return [el('h2', {textContent: 'Sua operação'}), el('p', {textContent: 'Usamos estas respostas só para escolher o que mostrar no Guia. “Não sei” é uma resposta válida, e entrega ou loja online não definem sozinhas nenhuma exigência.'}), form];
  }

  async function render() {
    const [tab, slug] = location.hash.slice(1).split('/');
    const name = tab === 'topico' ? 'biblioteca' : ['biblioteca', 'operacao'].includes(tab) ? tab : 'inicio';
    for (const a of document.querySelectorAll('[data-tab]')) {
      if (a.dataset.tab === name) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
    try {
      overview = await api('GET', '');
      $('notice').textContent = overview.notice;
      const nodes = await (tab === 'topico' ? topic(decodeURIComponent(slug || '')) : {inicio: home, biblioteca: library, operacao: operation}[name]());
      view.replaceChildren(...nodes.filter(Boolean));
    } catch (e) {
      if (e.status === 404 && !overview) { view.replaceChildren(el('p', {textContent: 'O Guia da Loja não está disponível.'})); return; }
      say(e.message, true);
      view.replaceChildren(el('button', {type: 'button', textContent: 'Tentar de novo', onclick: () => { say(''); void render(); }}));
    }
  }
  addEventListener('hashchange', () => { say(''); scrollTo(0, 0); void render(); });
  void render();
})();
