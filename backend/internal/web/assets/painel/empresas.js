'use strict';
(() => {
  const {$, el, say, api, guard, fail, field, input, select, money, day, ROLE, SHOP_STATE, badge, invited, confirmed, invitationList} = Org;
  const TABS = [['visao', 'Visão geral'], ['lojas', 'Lojas'], ['equipe', 'Equipe'], ['dados', 'Dados'], ['assinaturas', 'Assinaturas']];
  const params = new URLSearchParams(location.search);
  let data, company, tab = params.get('aba') || 'visao';

  const shopsOf = c => data.shops.filter(s => s.companyId === c.id);
  const title = s => [s.name, s.unit].filter(Boolean).join(' · ');
  const allowed = c => c.role === 'OWNER' ? TABS : c.role === 'MANAGER' ? TABS.slice(0, 2) : [TABS[1]];

  function address() {
    const url = new URL(location.href);
    url.searchParams.delete('loja');
    url.searchParams.set('empresa', company.id);
    url.searchParams.set('aba', tab);
    history.replaceState(null, '', url);
  }

  function companyList() {
    $('companies').replaceChildren(...data.companies.map(c => {
      const count = shopsOf(c).length;
      const button = el('button', {type: 'button', className: 'company-card'}, el('strong', {textContent: c.name}),
        el('small', {textContent: `${count} ${count === 1 ? 'loja' : 'lojas'}${c.role ? ' · ' + ROLE[c.role] : ''}`}));
      if (c.id === company.id) button.setAttribute('aria-current', 'true');
      button.onclick = () => { company = c; if (!allowed(c).some(([k]) => k === tab)) tab = allowed(c)[0][0]; render(); };
      return button;
    }));
    $('companies').hidden = data.companies.length < 2;
  }

  function render() {
    companyList();
    const tabs = allowed(company);
    if (!tabs.some(([k]) => k === tab)) tab = tabs[0][0];
    $('company-name').textContent = company.name;
    $('tabs').replaceChildren(...tabs.map(([key, label]) => {
      const b = el('button', {type: 'button', role: 'tab', id: `aba-${key}`, textContent: label});
      b.setAttribute('aria-selected', String(key === tab));
      b.setAttribute('aria-controls', 'panel');
      b.tabIndex = key === tab ? 0 : -1;
      b.onclick = () => { tab = key; render(); $(`aba-${key}`).focus(); };
      b.onkeydown = e => {
        const move = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!move) return;
        const next = tabs[(tabs.findIndex(([k]) => k === key) + move + tabs.length) % tabs.length][0];
        tab = next; render(); $(`aba-${next}`).focus();
      };
      return b;
    }));
    $('panel').setAttribute('aria-labelledby', `aba-${tab}`);
    address();
    say('');
    ({visao: overview, lojas: shops, equipe: team, dados: details, assinaturas: subscriptions})[tab]().catch(fail);
  }

  // Cada carga tem um número: a resposta de uma aba que já não está na tela não é desenhada.
  let turn = 0;
  function panel() {
    const mine = ++turn;
    $('panel').replaceChildren(el('p', {className: 'hint', textContent: 'Carregando…'}));
    return nodes => { if (mine === turn) $('panel').replaceChildren(...nodes.filter(Boolean)); };
  }

  async function overview() {
    const draw = panel();
    const days = Number($('panel').dataset.dias) || 30;
    const out = await api('GET', `/overview?days=${days}`);
    const mine = new Set(shopsOf(company).map(s => s.id));
    const rows = out.shops.filter(s => mine.has(s.id));
    const sum = key => rows.reduce((n, s) => n + s[key], 0);
    const period = select('days', [['7', 'Últimos 7 dias'], ['30', 'Últimos 30 dias'], ['90', 'Últimos 90 dias']], String(days));
    period.onchange = () => { $('panel').dataset.dias = period.value; overview().catch(fail); };
    draw([
      el('div', {className: 'filtro', 'data-efemero': ''}, field('Período', period)),
      el('ul', {className: 'facts'}, ...[['Pedidos recebidos', sum('orders')], ['Aguardando resposta', sum('waiting')], ['Confirmados', sum('confirmed')],
        ['Valor dos confirmados', money(sum('confirmedCents'))]].map(([label, value]) => el('li', {}, el('small', {textContent: label}), el('strong', {textContent: String(value)})))),
      el('p', {className: 'hint', textContent: 'Valores dos pedidos confirmados, não dinheiro recebido: o sistema não recebe pagamentos.'}),
      el('ul', {className: 'linhas'}, ...rows.map(s => el('li', {}, el('strong', {textContent: s.name}),
        el('span', {textContent: `${s.orders} ${s.orders === 1 ? 'pedido' : 'pedidos'} · ${s.waiting} aguardando · ${money(s.confirmedCents)} confirmados`})))),
    ]);
  }

  async function shops() {
    const draw = panel();
    const list = shopsOf(company);
    const rows = list.map(s => el('li', {},
      el('div', {}, el('strong', {textContent: title(s)}), el('small', {textContent: [s.city, s.network && `Rede ${s.network}`].filter(Boolean).join(' · ')})),
      el('div', {className: 'linha-acoes'}, badge(SHOP_STATE(s), !s.published || s.blocked),
        s.open ? el('button', {type: 'button', textContent: 'Abrir', ariaLabel: `Abrir ${title(s)}`, onclick: guard(() => Contexto.go(s.id))})
          : el('span', {className: 'hint', textContent: 'Sem acesso operacional'}))));
    let search = null;
    if (list.length > 6) {
      const field_ = el('input', {type: 'search', autocomplete: 'off', placeholder: 'Nome, unidade ou cidade'});
      const plain = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      field_.oninput = () => rows.forEach((row, i) => { row.hidden = !plain([list[i].name, list[i].unit, list[i].city].join(' ')).includes(plain(field_.value.trim())); });
      search = field('Buscar loja', field_);
    }
    draw([search, el('ul', {className: 'linhas'}, ...rows),
      company.role === 'OWNER' ? el('a', {className: 'button primary', href: `/painel/empresas/nova-loja?empresa=${company.id}`, textContent: 'Adicionar loja'}) : null]);
  }

  async function team() {
    const draw = panel();
    const mine = shopsOf(company).filter(s => s.role === 'OWNER' && s.open);
    const chosen = mine.find(s => s.id === $('panel').dataset.loja) || mine.find(s => s.id === Contexto.shop) || mine[0];
    const [detail, shopTeam] = await Promise.all([
      api('GET', `/companies/${company.id}`),
      chosen ? api('GET', '/team', undefined, {'X-Shop': chosen.id}) : null,
    ]);
    const nodes = [];
    if (chosen) nodes.push(...shopSection(mine, chosen, shopTeam));
    else nodes.push(el('p', {textContent: 'Você não é responsável por nenhuma loja desta empresa.'}));
    nodes.push(companySection(detail.team));
    draw(nodes);
  }

  function shopSection(mine, chosen, shopTeam) {
    const header = {'X-Shop': chosen.id};
    const picker = select('shop', mine.map(s => [s.id, title(s)]), chosen.id);
    picker.onchange = () => { $('panel').dataset.loja = picker.value; team().catch(fail); };
    const members = el('ul', {className: 'pessoas'}, ...shopTeam.members.map(m => {
      const who = `${m.name || m.email}${m.you ? ' (você)' : ''}`;
      const row = el('li', {}, el('span', {textContent: `${who} · ${m.name ? m.email + ' · ' : ''}${ROLE[m.role]}`}));
      if (m.role !== 'OWNER') {
        const role = select('role', [['ATTENDANT', 'Atendimento'], ['PRODUCTION', 'Produção']], m.role);
        role.setAttribute('aria-label', `Perfil de ${who}`);
        role.onchange = guard(async () => { await api('PUT', `/team/${m.id}`, {role: role.value}, header); say('Perfil alterado.'); await team(); });
        row.append(role, confirmed('Remover acesso', `Remover o acesso de ${who} a ${chosen.name}?`, async () => {
          await api('DELETE', `/team/${m.id}`, undefined, header);
          say('Acesso removido.');
          await team();
        }));
      }
      return row;
    }));
    const email = input('email', {type: 'email', required: true, maxLength: 254, autocomplete: 'off'});
    const role = select('role', [['ATTENDANT', 'Atendimento (pedidos, agenda e conversas)'], ['PRODUCTION', 'Produção']]);
    const result = el('div', {className: 'link-result', hidden: true});
    const invite = el('form', {className: 'bloco'}, el('h3', {textContent: 'Convidar para a equipe'}), field('E-mail', email), field('Perfil', role),
      el('p', {className: 'hint', textContent: 'O perfil de produção ainda não tem telas próprias: hoje ele só entra na loja.'}),
      el('button', {className: 'primary', textContent: 'Convidar'}), result);
    invite.onsubmit = guard(async () => {
      const out = await api('POST', '/team/invitations', {email: email.value, role: role.value}, header);
      invite.reset();
      invited(result, out);
    });
    const to = input('email', {type: 'email', required: true, maxLength: 254, autocomplete: 'off'});
    const password = input('password', {type: 'password', required: true, autocomplete: 'current-password'});
    const sent = el('div', {className: 'link-result', hidden: true});
    const transfer = el('form', {}, field('E-mail de quem vai receber', to), field('Sua senha', password),
      el('button', {textContent: 'Enviar transferência'}), sent);
    transfer.onsubmit = guard(async () => {
      const out = await api('POST', '/team/transfer', {email: to.value, password: password.value}, header);
      transfer.reset();
      invited(sent, out);
    });
    return [el('h3', {textContent: 'Equipe da loja'}), mine.length > 1 ? el('div', {'data-efemero': ''}, field('Loja', picker)) : el('p', {textContent: title(chosen)}),
      members, invitationList(shopTeam.invited, team), invite,
      el('details', {}, el('summary', {textContent: 'Transferir a loja para outra pessoa'}),
        el('p', {textContent: `${chosen.name} passa a ser de quem aceitar. Você e toda a equipe perdem o acesso, o WhatsApp conectado é desligado, e o seu documento, contatos e endereço saem do cadastro da loja. Pedidos, catálogo e assinatura ficam com a loja. O convite vale 48 horas e pode ser revogado enquanto não for aceito.`}),
        transfer)];
  }

  function companySection(people) {
    const members = el('ul', {className: 'pessoas'}, ...people.members.map(m => {
      const who = `${m.name || m.email}${m.you ? ' (você)' : ''}`;
      const row = el('li', {}, el('span', {textContent: `${who} · ${ROLE[m.role]}`}));
      if (m.role !== 'OWNER') row.append(confirmed('Remover acesso', `Remover o acesso de ${who} à empresa?`, async () => {
        await api('DELETE', `/companies/${company.id}/members/${m.id}`);
        say('Acesso removido.');
        await team();
      }));
      return row;
    }));
    const email = input('email', {type: 'email', required: true, maxLength: 254, autocomplete: 'off'});
    const result = el('div', {className: 'link-result', hidden: true});
    const form = el('form', {className: 'bloco'}, field('E-mail', email), el('button', {textContent: 'Convidar'}), result);
    form.onsubmit = guard(async () => {
      const out = await api('POST', `/companies/${company.id}/invitations`, {email: email.value});
      form.reset();
      invited(result, out);
    });
    return el('section', {}, el('h3', {textContent: 'Gestão da empresa'}),
      el('p', {className: 'hint', textContent: 'Quem é convidado aqui vê a lista das lojas e o resumo de pedidos. Não entra nas lojas nem altera nada.'}),
      members, invitationList(people.invited, team), form);
  }

  async function details() {
    const draw = panel();
    const name = input('name', {value: company.name, required: true, maxLength: 120});
    const form = el('form', {}, field('Nome da empresa', name), el('button', {className: 'primary', textContent: 'Salvar'}));
    form.onsubmit = guard(async () => {
      await api('PUT', `/companies/${company.id}`, {name: name.value});
      data = await Contexto.reload();
      company = data.companies.find(c => c.id === company.id);
      render();
      say('Empresa salva.');
    });
    const cnpjs = (company.establishments || []).map(c => el('li', {textContent: c.replace(/^(..)(...)(...)(....)(..)$/, '$1.$2.$3/$4-$5')}));
    draw([form, el('p', {textContent: company.kind === 'PJ' ? 'Pessoa jurídica' : company.kind === 'PF' ? 'Pessoa física' : 'Tipo não informado'}),
      cnpjs.length ? el('div', {}, el('h3', {textContent: 'Estabelecimentos (CNPJ)'}), el('ul', {}, ...cnpjs)) : null,
      el('p', {className: 'hint', textContent: 'Os dados públicos e de contato de cada loja ficam em “Minha empresa”, dentro da loja.'})]);
  }

  const STATE = {TESTE: 'Em teste', EM_DIA: 'Em dia', EM_ATRASO: 'Em atraso', INADIMPLENTE: 'Inadimplente', CANCELADA: 'Cancelada'};
  async function subscriptions() {
    const draw = panel();
    const {statement} = await api('GET', `/companies/${company.id}`);
    draw([el('ul', {className: 'linhas'}, ...statement.shops.map(s => el('li', {}, el('strong', {textContent: s.shop}),
      el('span', {textContent: `${s.plan} · ${money(s.priceCents)} por mês · ${STATE[s.state]} · até ${day(s.periodEnd)}`})))),
    el('p', {}, el('strong', {textContent: `Soma das mensalidades: ${money(statement.totalCents)}`})),
    statement.percent ? el('p', {textContent: `Condição para várias lojas configurada: ${statement.percent}% (${money(statement.discountCents)} a menos).`}) : null,
    el('p', {className: 'hint', textContent: 'Cada loja tem a sua assinatura. Nada é cobrado pelo sistema.'})]);
  }

  async function start() {
    data = await Contexto.ready();
    if (!data) { location.assign('/painel'); return; }
    company = data.companies.find(c => c.id === params.get('empresa')) ||
      data.companies.find(c => c.id === data.shops.find(s => s.id === Contexto.shop)?.companyId) || data.companies[0];
    $('network-link').hidden = !(data.networks || data.companies.some(c => c.role === 'OWNER'));
    $('new-shop').hidden = !data.companies.some(c => c.role === 'OWNER');
    if (!company) { $('company').hidden = true; say('Você ainda não faz parte de nenhuma empresa.'); return; }
    $('company').hidden = false;
    render();
  }
  start().catch(fail);
})();
