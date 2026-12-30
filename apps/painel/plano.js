'use strict';
// Meu plano (decision 0050): the limits of the shop's plan, how much is used and what it includes.
(async () => {
  const $ = id => document.getElementById(id);
  const item = (label, value) => {
    const li = document.createElement('li'), strong = document.createElement('strong');
    strong.textContent = value;
    li.append(label, strong);
    return li;
  };
  const res = await fetch('/api/v1/shop/plan').catch(() => null);
  if (res?.status === 401) return void (location.href = '/painel');
  if (!res?.ok) return void ($('message').textContent = 'Não foi possível carregar o seu plano. Tente de novo.');
  const {plan, usage} = await res.json(), limits = plan.limits;
  $('plan-name').textContent = plan.name;
  $('plan-price').textContent = plan.priceCents ? `${(plan.priceCents / 100).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})} por mês` : 'Grátis';
  // The high ceilings that stand for unlimited.
  const UNLIMITED = {maxProducts: 1000, maxCategories: 100, maxMonthlyOrders: 5000};
  $('usage').replaceChildren(...[['Produtos ativos', 'maxProducts', 'products'], ['Produtos com foto', 'maxProductPhotos', 'productPhotos'],
    ['Encomendas neste mês', 'maxMonthlyOrders', 'monthlyOrders'], ['Usuários', 'maxUsers', 'users'], ['Conexões de WhatsApp', 'maxWhatsApp', 'whatsApp']]
    .filter(([, , key]) => usage[key] !== undefined).map(([label, max, key]) => {
      const limit = limits[max], unlimited = limit === undefined || (UNLIMITED[max] && limit >= UNLIMITED[max]);
      return item(label, unlimited ? `${usage[key]}, sem limite` : `${usage[key]} de ${limit}`);
    }));
  const f = limits.features;
  $('features-title').hidden = !f;
  $('features').replaceChildren(...(f ? [['Controle de CMV', f.costControl], ['Fichas técnicas', f.sheets], ['Gestão de insumos', f.supplies]] : [])
    .map(([label, has]) => item(label, has ? 'Incluído' : 'Não incluído')));
  $('plan').hidden = false;
  $('message').textContent = '';
})();
