// The shop sends an order from its own preview: it sees what a customer would,
// and nothing is kept.
import {test, expect} from '@playwright/test';

test('sending from the preview shows the confirmation and keeps nothing', async ({page, browser}) => {
  await page.goto('/painel');
  const url = await page.evaluate(async () => {
    const call = async (method, path, body) => {
      const res = await fetch('/api/v1/shop' + path, {method, headers: {'Content-Type': 'application/json'}, body: body && JSON.stringify(body)});
      if (!res.ok) throw new Error(`${path}: ${res.status} ${await res.text()}`);
      return res.status === 204 ? null : res.json();
    };
    await call('POST', '/auth/login', {email: 'envio@exemplo.test', password: 'senha-de-teste-e2e'});
    const {draft} = await call('GET', '/catalog');
    for (const o of draft.document.productTypes.flatMap(t => t.attributes.flatMap(a => a.options))) {
      if (o.edible) Object.assign(o, {allergensReviewed: true, contains: ['leite'], mayContain: []});
    }
    // Saved and not published: the preview must price and take the draft.
    await call('PUT', '/catalog', {revision: draft.revision, document: draft.document});
    await call('PUT', '/schedule', {capacity: [20, 20, 20, 20, 20, 20, 20], windows: ['09:00-12:00'], horizonDays: 45, holdHours: 48});
    const link = new URL((await call('POST', '/preview')).url);
    return link.pathname + link.hash;
  });

  const phone = await (await browser.newContext({viewport: {width: 390, height: 844}})).newPage();
  const problems = [];
  phone.on('pageerror', e => problems.push(e.message));
  await phone.addInitScript(() => localStorage.setItem('cake.renderer', 'svg'));
  await phone.goto(new URL(url, page.url()).href);
  const step = name => phone.locator('#steps').getByRole('button', {name});
  const radio = name => phone.getByRole('radio', {name});
  await radio(/^1 andar/).check();
  await phone.locator('#weight-more').click();
  await radio('Redondo').check();
  for (const [kind, name] of [['radio', /Chocolate/], ['checkbox', /Brigadeiro/], ['radio', /Chantilly/], ['radio', /Liso/]]) {
    await step(/Montagem/).click();
    await phone.getByRole(kind, {name}).check();
  }
  await step(/Data/).click();
  await phone.locator('.day input:enabled').first().check();
  await radio('09:00 às 12:00').check();
  await step(/Revisão/).click();
  await phone.getByRole('checkbox', {name: /Li o resumo/}).check();
  await phone.getByRole('button', {name: 'Enviar pedido'}).click();

  await expect(phone.getByRole('heading', {name: 'Pedido enviado com sucesso!'})).toBeVisible();
  await expect(phone.locator('.simulated')).toContainText('Nada foi enviado');
  await expect(phone.locator('.simulated-message')).toContainText('Recebemos seu pedido');
  await expect(phone.locator('.protocol')).toHaveText('PRÉVIA');
  if (process.env.SHOTS) await phone.screenshot({path: `${process.env.SHOTS}/envio-simulado.png`, fullPage: true});

  const {orders} = await page.evaluate(async () => (await fetch('/api/v1/shop/orders')).json());
  expect(orders ?? []).toEqual([]);
  expect(problems).toEqual([]);
});
