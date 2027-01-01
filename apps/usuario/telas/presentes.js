'use strict';
// Gifts, tastes and allergies in the person's space (decision 0058). Nothing of this is in the page until the
// server says the function is on: with it off the routes answer 404 and no link, section or field is made.
// It uses the helpers of conta.js ($, el, say, fail, VIEWS), which are there by the time it is called.
window.Presentes = (() => {
  const ALLERGENS = {gluten: 'Glúten', leite: 'Leite', lactose: 'Lactose', ovos: 'Ovos', soja: 'Soja', amendoim: 'Amendoim',
    castanhas: 'Castanhas e nozes', peixes: 'Peixes', crustaceos: 'Crustáceos', latex: 'Látex'};
  const TASTES = {chocolate: 'Chocolate', vanilla: 'Baunilha', strawberry: 'Morango', 'red-fruits': 'Frutas vermelhas',
    brigadeiro: 'Brigadeiro', 'dulce-de-leche': 'Doce de leite', coconut: 'Coco', lemon: 'Limão', orange: 'Laranja',
    carrot: 'Cenoura', 'red-velvet': 'Red velvet', 'milk-powder': 'Leite em pó', mousse: 'Mousse'};

  let state, invite = '', fresh = '', built = false;
  const account = async (method, path, body) => {
    const res = await fetch('/api/v1/account' + path, {method,
      headers: body === undefined ? {} : {'Content-Type': 'application/json'}, body: body === undefined ? undefined : JSON.stringify(body)});
    const data = res.status === 204 ? null : await res.json().catch(() => null);
    if (!res.ok) throw Object.assign(new Error(data?.title || 'Não foi possível concluir.'), {status: res.status, code: data?.code});
    return data;
  };

  const button = (text, onclick, props = {}) => el('button', {type: 'button', className: 'button', textContent: text, onclick, ...props});
  const message = id => el('p', {id, className: 'message', role: 'status'});
  const run = (where, action) => async event => {
    event?.preventDefault?.();
    try { await action(event); } catch (e) { fail(where, e); }
  };
  const has = purpose => state.consents.includes(purpose);
  const date = iso => Fuso.date(iso);

  // One purpose, said and authorised on its own. Nothing is ever on before a touch.
  function consent(purpose, title, text, where, ready = true) {
    const on = has(purpose);
    return el('div', {className: 'consent', 'data-purpose': purpose},
      el('h3', {textContent: title}), el('p', {textContent: text}),
      el('p', {className: 'consent-state', textContent: on ? 'Autorizado por você.' : 'Não autorizado.'}),
      on ? button('Retirar autorização', run(where, () => change(purpose, false)), {'aria-label': `Retirar autorização: ${title}`})
        : button('Autorizar', run(where, () => change(purpose, true)), {disabled: !state.password || !ready, 'aria-label': `Autorizar: ${title}`}));
  }
  async function change(purpose, granted) {
    await account('PUT', '/gifts/consents', {purpose, granted, notice: state.notice});
    await reload();
  }

  const passwordNote = () => state.password ? null : el('p', {className: 'notice'},
    'Para autorizar, convidar ou ver alergias, entre com e-mail e senha: o link do WhatsApp pode ter sido repassado. ',
    el('a', {href: '#seguranca', textContent: 'Cadastrar em Segurança'}), '.');

  function list(title, empty, rows) {
    return el('div', {}, el('h3', {textContent: title}),
      rows.length ? el('ul', {className: 'sessions'}, ...rows) : el('p', {className: 'hint', textContent: empty}));
  }
  const row = (name, note, action, onclick, ...more) => el('li', {}, el('strong', {textContent: name}), el('small', {textContent: note}),
    button(action, run('gift-message', onclick), {'aria-label': `${action}: ${name}`}), ...more);

  function tasteBox(kind, legend, chosen) {
    return el('fieldset', {}, el('legend', {textContent: legend}), el('div', {className: 'checks'},
      ...state.tastes.map(t => el('label', {}, el('input', {type: 'checkbox', name: kind, value: t, checked: chosen.includes(t)}), TASTES[t] || t))));
  }

  function accept() {
    if (!invite) return null;
    const done = () => { invite = ''; };
    return el('div', {className: 'notice', id: 'invite-box'},
      el('strong', {textContent: 'Você recebeu um convite para presentear.'}),
      el('span', {textContent: 'Ao aceitar, quem convidou verá o seu @ ou primeiro nome, e você verá o dessa pessoa. Nenhum dado privado dela é mostrado.'}),
      button('Aceitar convite', run('gift-message', async () => {
        try { await account('POST', '/gifts/redeem', {token: invite}); }
        catch (e) {
          if (e.status !== 404) throw e;
          done(); paintGifts(); say('gift-message', 'Este convite não está disponível.', true); return;
        }
        done(); await reload(); say('gift-message', 'Convite aceito.');
      }), {className: 'primary'}),
      button('Ignorar', () => { done(); paintGifts(); }));
  }

  function paintGifts() {
    const box = $('gift-body');
    if (!box) return;
    const link = fresh ? `${location.origin}/conta#convite=${fresh}` : '';
    box.replaceChildren(...[
      accept(),
      el('p', {textContent: 'Quem você convidar pode escolher um presente com opções ajustadas a você, sem ver o seu perfil nem o motivo de uma sugestão. Não há busca de pessoas: só o convite dá acesso.'}),
      passwordNote(),
      consent('GIFT', 'Receber surpresas', 'Permite criar convites. Quem aceitar pode começar um pedido de presente para você. Convites e autorizações não vencem: valem até você cancelar.', 'gift-message'),
      has('GIFT') ? consent('GIFT_TASTES', 'Usar meus gostos nas surpresas', 'Os sabores que você marcar aparecem primeiro, ou por último, para quem presenteia. A ordem das opções pode dar pistas do que você gosta.', 'gift-message') : null,
      has('GIFT') && state.health ? consent('HEALTH_GIFT', 'Usar minhas alergias em presentes', has('HEALTH_SELF')
        ? 'Opções com o que você declarou, ou sem informação, deixam de ser oferecidas a quem presenteia. A pessoa não vê suas alergias, mas pode deduzir algo comparando opções. Isso não garante ausência de alergênicos.'
        : 'Antes, informe suas alergias em "Alergias".', 'gift-message', has('HEALTH_SELF')) : null,
      el('p', {className: 'hint', textContent: `Texto provisório (${state.notice}), sem revisão jurídica.`}),
      message('gift-message'),
      has('GIFT_TASTES') ? el('form', {id: 'taste-form', onsubmit: run('gift-message', async () => {
        const picked = name => [...document.querySelectorAll(`#taste-form input[name=${name}]:checked`)].map(i => i.value);
        await account('PUT', '/gifts/tastes', {likes: picked('likes'), avoids: picked('avoids')});
        await reload(); say('gift-message', 'Gostos salvos.');
      })}, el('h3', {textContent: 'Meus gostos'}), tasteBox('likes', 'Gosto de', state.likes), tasteBox('avoids', 'Prefiro evitar', state.avoids),
        el('p', {className: 'hint', textContent: 'Gosto não é alergia: nada é retirado por causa destas marcações.'}),
        el('button', {className: 'button', textContent: 'Salvar gostos'})) : null,
      has('GIFT') ? el('form', {id: 'invite-form', onsubmit: run('gift-message', async () => {
        const made = await account('POST', '/gifts/invites', {label: $('invite-label').value});
        fresh = made.token; await reload(); $('invite-link').focus();
      })}, el('h3', {textContent: 'Convidar alguém'}),
        el('label', {}, 'Para quem é o convite (só você vê)', el('input', {id: 'invite-label', maxLength: 40, autocomplete: 'off'})),
        el('button', {className: 'button', textContent: 'Criar convite', disabled: !state.password}),
        link ? el('label', {}, 'Envie este endereço só a essa pessoa. Ele vale até você cancelar, serve uma vez e não aparece de novo.',
          el('input', {id: 'invite-link', readOnly: true, value: link, onfocus: e => e.target.select()})) : null) : null,
      list('Convites em aberto', 'Nenhum convite em aberto.', state.invites.map(i => row(i.label || 'Convite', 'Vale até você cancelar', 'Cancelar', async () => {
        await account('DELETE', `/gifts/invites/${i.id}`); fresh = ''; await reload();
      }))),
      list('Quem pode presentear você', 'Ninguém.', state.given.map(g => row(g.name, `${g.label ? g.label + ' · ' : ''}até você revogar`, 'Revogar', async () => {
        await account('DELETE', `/gifts/grants/${g.id}`); await reload();
      }, button('Bloquear', run('gift-message', async () => {
        await account('POST', `/gifts/grants/${g.id}/block`); await reload(); say('gift-message', 'Pessoa bloqueada. Ela não consegue aceitar novos convites seus.');
      }), {disabled: !state.password, 'aria-label': `Bloquear: ${g.name}`})))),
      state.blocked.length ? list('Bloqueados', '', state.blocked.map(b => row(b.name, b.label || 'Não pode aceitar convites seus', 'Desbloquear', async () => {
        await account('DELETE', `/gifts/blocks/${b.id}`); await reload();
      }))) : null,
      list('Para quem você pode presentear', 'Ninguém ainda.', state.received.map(g => row(g.name, 'Até um dos dois cancelar', 'Remover', async () => {
        await account('DELETE', `/gifts/grants/${g.id}`); await reload();
      }))),
      state.received.length ? el('p', {className: 'hint', textContent: 'Para presentear, abra uma loja em "Minhas lojas" e escolha "Para quem é?" no começo do pedido.'}) : null,
    ].filter(Boolean));
  }

  async function paintHealth() {
    const box = $('health-body');
    if (!box) return;
    const declared = state.password && has('HEALTH_SELF') ? await account('GET', '/health') : null;
    box.replaceChildren(...[
      el('p', {textContent: 'Alergia é informação de saúde. É opcional, fica cifrada, só você vê, e pode ser apagada a qualquer momento.'}),
      passwordNote(),
      consent('HEALTH_SELF', 'Usar minhas alergias nas minhas escolhas', 'Guardamos o que você declarar para retirar, quando você pedir, opções com esses alergênicos ou sem informação. Retirar a autorização apaga o que foi declarado.', 'health-message'),
      el('p', {className: 'notice', textContent: 'A seleção auxilia nas escolhas, mas não garante ausência de alergênicos nem de contato cruzado no preparo. Confirme sempre com a loja.'}),
      state.protect && has('HEALTH_SELF') ? consent('HEALTH_KITCHEN', 'Avisar a cozinha nos meus pedidos', 'Nos pedidos feitos para mim com cuidado (e nos presentes, se você autorizou o uso em presentes), a produção da loja vê o mínimo necessário: os alergênicos declarados. Quem presenteia não vê. Não garante ausência de alergênicos.', 'health-message') : null,
      el('p', {className: 'hint', textContent: `Texto provisório (${state.notice}), sem revisão jurídica.`}),
      message('health-message'),
      declared ? el('form', {id: 'health-form', onsubmit: run('health-message', async () => {
        await account('PUT', '/health', {allergens: [...document.querySelectorAll('#health-form input[name=allergen]:checked')].map(i => i.value), other: $('health-other').checked});
        await reload(); say('health-message', 'Salvo.');
      })}, el('fieldset', {}, el('legend', {textContent: 'Tenho alergia a'}), el('div', {className: 'checks'},
        ...state.allergens.map(a => el('label', {}, el('input', {type: 'checkbox', name: 'allergen', value: a, checked: declared.allergens.includes(a)}), ALLERGENS[a] || a)))),
        el('label', {className: 'check'}, el('input', {type: 'checkbox', id: 'health-other', checked: declared.other}), 'Outra, que não está na lista (nenhuma opção poderá ser indicada)'),
        el('p', {className: 'hint', textContent: declared.told ? `Atualizado em ${date(declared.updatedAt)}.` : 'Você ainda não informou nada. Salvar sem marcar registra que você não declara alergias.'}),
        el('button', {className: 'button', textContent: 'Salvar alergias'})) : null,
    ].filter(Boolean));
  }

  // The invitation shown once, on the overview, to who has not decided yet.
  function paintCard() {
    $('gift-card')?.remove();
    if (!state.gifts || state.later || has('GIFT')) return;
    $('view-visao').prepend(el('div', {id: 'gift-card', className: 'gift-card'},
      el('p', {className: 'gift-mark', 'aria-hidden': 'true', textContent: '🎁'}),
      el('h2', {textContent: 'Uma surpresa do seu jeito'}),
      el('p', {textContent: 'Alguém pode querer criar algo especial para você. Se você autorizar, quem você convidar escolhe opções que combinam com você, sem ver o seu perfil. Você decide e pode mudar depois.'}),
      el('div', {className: 'gift-actions'},
        button('Configurar surpresas', () => { location.hash = '#presentes'; }),
        button('Agora não', run('space-message', async () => { await account('POST', '/gifts/later'); await reload(); })))));
  }

  async function reload() {
    state = await account('GET', '/gifts');
    paintCard();
    paintGifts();
    await paintHealth();
  }

  function section(name, title, menu) {
    VIEWS[name] = reload;
    $('space-nav').querySelector('ul').insertBefore(el('li', {}, el('a', {href: `#${name}`, textContent: menu})),
      $('space-nav').querySelector('a[href="#seguranca"]').parentElement);
    $('view-seguranca').before(el('section', {id: `view-${name}`, 'data-view': '', hidden: true, 'aria-labelledby': `h-${name}`},
      el('h2', {id: `h-${name}`, tabIndex: -1, textContent: title}), el('div', {id: name === 'presentes' ? 'gift-body' : 'health-body'})));
  }

  async function setup(on) {
    // The invitation travels in the fragment, which never reaches server logs; it leaves the address at once.
    const came = location.hash.startsWith('#convite=') ? location.hash.slice('#convite='.length) : '';
    if (came) { invite = came; history.replaceState(null, '', location.pathname + location.search + '#presentes'); }
    if (!on) return;
    try { state = await account('GET', '/gifts'); }
    catch { return; }
    if (!built) {
      built = true;
      if (state.gifts) section('presentes', 'Surpresas', 'Surpresas');
      if (state.health) section('alergias', 'Alergias', 'Alergias');
      $('view-privacidade').querySelector('.danger-zone').before(el('p', {textContent:
        'Autorizações, gostos, alergias e convites também ficam na conta. Retirar uma autorização vale na hora, e excluir a conta apaga tudo isso. A loja não recebe suas alergias.'}));
    }
    paintCard();
  }
  return {setup};
})();
