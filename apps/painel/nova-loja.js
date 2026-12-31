'use strict';
(() => {
  const {$, el, say, api, guard, fail, money} = Org;
  const form = $('shop-form');
  const key = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2)).slice(0, 64);
  const wanted = new URLSearchParams(location.search).get('empresa');
  let options, slugTyped = false;

  const slugOf = name => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '');
  const company = () => options.companies.find(c => c.id === form.companyId.value);
  const kind = () => company()?.kind || form.kind.value;

  function adapt() {
    const c = company();
    $('other-company').hidden = !!c;
    $('kind-box').hidden = !!c?.kind;
    $('cnpj-box').hidden = kind() !== 'PJ';
    const list = c?.establishments || [];
    $('cnpj-hint').textContent = list.length === 1 ? 'Deixe em branco para usar o CNPJ já cadastrado. Para uma filial, informe o CNPJ dela.'
      : 'CNPJ do estabelecimento desta loja.';
    $('current-company').textContent = c ? c.name : 'Outra empresa';
  }

  function step(n) {
    $('step-data').hidden = n !== 1;
    $('step-review').hidden = n !== 2;
    $('steps').textContent = `Etapa ${n} de 2`;
    document.querySelector(n === 1 ? '#step-data h2' : '#step-review h2').focus();
  }
  function mark(name) {
    for (const node of form.elements) node.removeAttribute?.('aria-invalid');
    const node = name && form.elements[name];
    if (node) { node.setAttribute('aria-invalid', 'true'); node.closest('[hidden]')?.removeAttribute('hidden'); node.focus(); }
  }

  form.shopName.oninput = () => { if (!slugTyped) form.slug.value = slugOf(form.shopName.value); };
  form.slug.oninput = () => { slugTyped = form.slug.value !== ''; };
  form.companyId.onchange = adapt;
  form.kind.onchange = adapt;
  $('change-company').onclick = () => { $('company-choice').hidden = false; $('change-company').hidden = true; form.companyId.focus(); };
  $('back').onclick = () => step(1);

  function review() {
    if (!form.shopName.value.trim()) { say('Informe o nome da loja.', true); mark('shopName'); return; }
    if (!company() && !form.kind.value) { say('Escolha pessoa física ou jurídica.', true); mark('kind'); return; }
    say('');
    mark(null);
    const rows = [['Empresa', company()?.name || (form.kind.value === 'PJ' ? 'Nova empresa (pessoa jurídica)' : 'Seu negócio como pessoa física')],
      ['Nome da loja', form.shopName.value.trim()], ['Unidade', form.unit.value.trim() || '—'],
      ['Endereço da loja', `${location.origin}/${form.slug.value || slugOf(form.shopName.value)}`],
      ...(form.cnpj.value && kind() === 'PJ' ? [['CNPJ', form.cnpj.value]] : []),
      ['Plano', options.choosePlan ? 'Você compara os planos e escolhe logo depois de criar a loja.'
        : `${options.offer.plan} · ${money(options.offer.priceCents)} por mês, com ${options.offer.trialDays} dias de teste`]];
    $('review').replaceChildren(...rows.flatMap(([t, d]) => [el('dt', {textContent: t}), el('dd', {textContent: d})]));
    step(2);
  }

  form.onsubmit = guard(async () => {
    if (!$('step-data').hidden) { review(); return; }
    try {
      const made = await api('POST', '/stores', {key, companyId: form.companyId.value, kind: kind() || '', cnpj: kind() === 'PJ' ? form.cnpj.value : '',
        shopName: form.shopName.value, unit: form.unit.value, slug: slugTyped ? form.slug.value : ''});
      form.hidden = true;
      $('done').hidden = false;
      $('go').onclick = guard(() => Contexto.go(made.id, made.next));
      $('go').focus();
    } catch (e) {
      if (e.field) { step(1); mark(e.field); }
      if (e.code === 'SHOP_LIMIT') { await start(); return; }
      throw e;
    }
  });

  $('limit-form').onsubmit = guard(async () => {
    await api('POST', '/limit-requests', {reason: $('limit-form').reason.value});
    await start();
    say('Pedido enviado. Avisamos aqui quando houver resposta.');
  });

  const ANSWER = {PENDING: 'Seu pedido de mais lojas está em análise.', REFUSED: 'O último pedido de mais lojas não foi aceito.'};
  async function start() {
    options = await api('GET', '/stores/new');
    const full = !options.quota.canAdd;
    $('limit').hidden = !full;
    form.hidden = full;
    if (full) {
      const request = options.quota.request;
      $('limit-status').textContent = request ? [ANSWER[request.status], request.answer].filter(Boolean).join(' ') : '';
      $('limit-form').hidden = request?.status === 'PENDING';
      return;
    }
    const current = options.companies.find(c => c.id === wanted) ||
      options.companies.find(c => c.id === Contexto.data?.shops.find(s => s.id === Contexto.shop)?.companyId) || options.companies[0];
    form.companyId.replaceChildren(...options.companies.map(c => el('option', {value: c.id, textContent: c.name})),
      el('option', {value: '', textContent: 'Cadastrar outra empresa'}));
    form.companyId.value = current?.id || '';
    $('company-choice').hidden = !!current;
    $('change-company').hidden = !current;
    adapt();
  }
  Contexto.ready().then(data => data ? start() : location.assign('/painel')).catch(fail);
})();
