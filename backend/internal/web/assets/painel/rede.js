'use strict';
(() => {
  const {$, el, say, api, guard, fail, field, input, select, when, badge, invited, confirmed, invitationList} = Org;
  const STATUS = {REQUESTED: 'Em análise pela plataforma', ACTIVE: 'Validada', REJECTED: 'Não aceita', REVOKED: 'Encerrada'};
  let data;

  function unit(u, after) {
    const label = [u.shop, u.unit].filter(Boolean).join(' · ');
    return el('li', {}, el('div', {}, el('strong', {textContent: label}), el('small', {textContent: [u.city, `Operada por ${u.operator}`, `na rede desde ${when(u.since)}`].filter(Boolean).join(' · ')})),
      el('div', {className: 'linha-acoes'}, u.slug ? el('a', {className: 'button', href: `/loja/${u.slug}`, target: '_blank', rel: 'noopener', textContent: 'Ver página pública'}) : null,
        confirmed('Desvincular', `Tirar ${label} da rede? A loja continua funcionando.`, async () => {
          await api('DELETE', `/networks/links/${u.linkId}`);
          say('Loja desvinculada.');
          await after();
        })));
  }

  function network(n) {
    const box = el('section', {}, el('div', {className: 'group-head'}, el('div', {}, el('h2', {textContent: n.name}), el('p', {className: 'blurb', textContent: n.company})),
      badge(STATUS[n.status], n.status !== 'ACTIVE')), n.answer ? el('p', {textContent: n.answer}) : null);
    if (n.status !== 'ACTIVE') return box;
    box.append(el('h3', {textContent: 'Unidades'}),
      el('p', {className: 'hint', textContent: 'A rede vê só o nome, a unidade, a cidade, quem opera e a página pública. Pedidos, clientes, preços, custos e equipe são de cada loja.'}),
      n.units.length ? el('ul', {className: 'linhas'}, ...n.units.map(u => unit(u, load))) : el('p', {textContent: 'Nenhuma unidade ainda.'}));
    const own = data.shops.filter(s => s.role === 'OWNER' && s.open && s.network !== n.name);
    if (own.length) {
      const pick = select('shopId', own.map(s => [s.id, [s.name, s.unit].filter(Boolean).join(' · ')]));
      const form = el('form', {className: 'bloco'}, field('Incluir uma loja minha', pick), el('button', {textContent: 'Incluir'}));
      form.onsubmit = guard(async () => { await api('POST', `/networks/${n.id}/units`, {shopId: pick.value}); data = await Contexto.reload(); await load(); say('Loja incluída.'); });
      box.append(form);
    }
    const email = input('email', {type: 'email', required: true, maxLength: 254, autocomplete: 'off'});
    const result = el('div', {className: 'link-result', hidden: true});
    const form = el('form', {className: 'bloco'}, el('h3', {textContent: 'Convidar um franqueado'}), field('E-mail', email), el('button', {className: 'primary', textContent: 'Convidar'}), result,
      el('p', {className: 'hint', textContent: 'Quem aceitar escolhe a própria loja. O convite não dá acesso a nada de nenhum dos lados.'}));
    form.onsubmit = guard(async () => {
      const out = await api('POST', `/networks/${n.id}/invitations`, {email: email.value});
      form.reset();
      invited(result, out);
    });
    box.append(invitationList(n.invited, load) || '', form);
    return box;
  }

  async function load() {
    const out = await api('GET', '/networks');
    $('owned').replaceChildren(...out.owned.map(network));
    $('links').hidden = !out.links.length;
    $('link-list').replaceChildren(...out.links.map(l => el('li', {}, el('div', {}, el('strong', {textContent: l.shop}),
      el('small', {textContent: `Rede ${l.network}, de ${l.franchisor} · desde ${when(l.since)}`})),
    confirmed('Sair da rede', `Tirar ${l.shop} da rede ${l.network}? A loja, o endereço e os pedidos continuam.`, async () => {
      await api('DELETE', `/networks/links/${l.linkId}`);
      data = await Contexto.reload();
      await load();
      say('Sua loja saiu da rede.');
    }))));
    // Uma empresa tem no máximo um pedido ou rede em andamento.
    const busy = new Set(out.owned.filter(n => n.status === 'REQUESTED' || n.status === 'ACTIVE').map(n => n.company));
    const free = data.companies.filter(c => c.role === 'OWNER' && !busy.has(c.name));
    $('request').hidden = !free.length;
    $('request-form').companyId.replaceChildren(...free.map(c => el('option', {value: c.id, textContent: c.name})));
    $('nothing').hidden = !!(out.owned.length || out.links.length || free.length);
  }

  $('request-form').onsubmit = guard(async () => {
    const f = $('request-form');
    await api('POST', '/networks', {companyId: f.companyId.value, name: f.elements.name.value, evidence: f.evidence.value});
    f.reset();
    await load();
    say('Pedido enviado. A rede aparece como validada depois da análise.');
  });

  Contexto.ready().then(value => {
    if (!value) return location.assign('/painel');
    data = value;
    return load();
  }).catch(fail);
})();
