// A reservation of what is ready today is made again only while there is stock.
import {test, expect} from '@playwright/test';

test('a ready-made reservation is repeated while there is stock', async ({page}) => {
  const problems = [];
  page.on('pageerror', e => problems.push(e.message));
  await page.goto('/painel');
  // The shop: a menu in force, one item with 4, sales open.
  const ids = await page.evaluate(async () => {
    const call = async (method, path, body) => {
      const res = await fetch('/api/v1/shop' + path, {method, headers: {'Content-Type': 'application/json'}, body: body && JSON.stringify(body)});
      if (!res.ok) throw new Error(`${path}: ${res.status} ${await res.text()}`);
      return res.status === 204 ? null : res.json();
    };
    await call('POST', '/auth/login', {email: 'pronta@exemplo.test', password: 'senha-de-teste-e2e'});
    let {draft} = await call('GET', '/catalog');
    for (const o of draft.document.productTypes.flatMap(t => t.attributes.flatMap(a => a.options))) {
      if (o.edible) Object.assign(o, {allergensReviewed: true, contains: ['leite'], mayContain: []});
    }
    ({draft} = await call('PUT', '/catalog', {revision: draft.revision, document: draft.document}));
    await call('POST', '/catalog/publish', {revision: draft.revision});
    const shelf = await call('POST', '/ready/items', {name: 'Torta de limão', priceCents: 3500, contains: ['gluten'], mayContain: [], reviewed: true});
    const item = shelf.items[0].id;
    await call('POST', '/ready/stock', {itemId: item, delta: 4});
    await call('PUT', '/ready/day', {open: true, closes: '23:59', holdMinutes: 60});
    const link = new URL((await call('POST', '/links', {phone: '(81) 90000-0888', name: 'Seu Jorge'})).url);
    return {item, link: link.pathname + link.hash};
  });
  const shop = (method, path, body) => page.evaluate(async ([m, p, b]) => {
    const res = await fetch('/api/v1/shop' + p, {method: m, headers: {'Content-Type': 'application/json'}, body: b && JSON.stringify(b)});
    if (!res.ok) throw new Error(`${p}: ${res.status}`);
  }, [method, path, body]);

  await page.setViewportSize({width: 390, height: 844});
  await page.addInitScript(() => localStorage.setItem('cake.renderer', 'svg'));
  await page.goto(ids.link);
  const sheet = page.locator('#ready');
  const reserve = async () => {
    await sheet.getByLabel('Li o valor e os alergênicos').check();
    await sheet.getByRole('button', {name: 'Reservar para buscar'}).click();
    await expect(sheet.locator('#ready-done')).toContainText('Protocolo');
    const text = await sheet.locator('#ready-done').textContent();
    await sheet.getByRole('button', {name: 'Fechar'}).click();
    return text.match(/Protocolo (\w+)/)[1];
  };

  await page.getByRole('button', {name: /Pronta entrega hoje/}).click();
  await sheet.getByRole('button', {name: 'Aumentar Torta de limão'}).click();
  await sheet.getByRole('button', {name: 'Aumentar Torta de limão'}).click();
  const first = await reserve();

  const open = async () => {
    await page.reload();
    await page.getByText(/Seus pedidos \(\d+\)/).click();
    return page.locator('.past-order').first();
  };
  // 2 of 4 are left: the same reservation is offered whole.
  let card = await open();
  await expect(card).toContainText('Torta de limão');
  await expect(card).toContainText('2 un.');
  await card.getByRole('button', {name: /Pedir de novo/}).click();
  await expect(sheet.locator('.again-note')).toContainText(`Reserva ${first} carregada`);
  await expect(sheet.locator('#ready-total')).toContainText('70,00');
  const second = await reserve();
  expect(second).not.toBe(first);

  // Nothing left: the button says why and cannot be used.
  card = await open();
  await expect(card).toContainText('Hoje não há mais Torta de limão');
  await expect(card.getByRole('button', {name: /Pedir de novo/})).toBeDisabled();

  // One more arrives: less than before, so the amount is cut and the customer is told.
  await shop('POST', '/ready/stock', {itemId: ids.item, delta: 1});
  card = await open();
  await expect(card).toContainText('a quantidade será ajustada');
  await card.getByRole('button', {name: /Pedir de novo/}).click();
  await expect(sheet.locator('.again-note')).toContainText('Hoje restam só 1 de Torta de limão (você reservou 2)');
  await expect(sheet.locator('#ready-total')).toContainText('35,00');
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/pronta-de-novo.png`});

  // Sales closed: no way to reserve again.
  await sheet.getByRole('button', {name: 'Fechar'}).click();
  await shop('PUT', '/ready/day', {open: false, closes: '23:59', holdMinutes: 60});
  card = await open();
  await expect(card).toContainText('estão encerradas');
  await expect(card.getByRole('button', {name: /Pedir de novo/})).toBeDisabled();
  expect(problems).toEqual([]);
});
