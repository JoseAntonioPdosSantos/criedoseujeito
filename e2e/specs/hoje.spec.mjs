// The shop says what is ready today and the customer reserves it by their link.
import {test, expect} from '@playwright/test';
import {confirmEmail} from './signup-helper.mjs';
import AxeBuilder from '@axe-core/playwright';

test('what is ready today is registered, reserved and answered', async ({page, browser}) => {
  const problems = [];
  page.on('pageerror', e => problems.push(e.message));
  const stamp = Date.now().toString(36);
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/cadastro');
  await page.getByLabel('Nome da sua loja').fill(`Vitrine ${stamp}`);
  await page.getByLabel('E-mail').fill(`hoje-${stamp}@exemplo.test`);
  await page.getByLabel('Senha').fill('uma-senha-bem-longa');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await confirmEmail(page);
  await expect(page).toHaveURL(/\/painel\/comecar$/);

  // On a phone: add an item, say how many, open the sales.
  await page.goto('/painel/hoje');
  await page.getByLabel('Nome', {exact: true}).fill('Bolo de chocolate (M)');
  await page.getByLabel('Preço (R$)').fill('60');
  await page.locator('#c-gluten').check();
  await page.locator('#c-ovos').check();
  await page.getByLabel('Conferi os alergênicos deste item').check();
  await page.getByRole('button', {name: 'Salvar item'}).click();
  await expect(page.locator('#items')).toContainText('Bolo de chocolate (M)');
  await page.getByRole('button', {name: '+5 de Bolo de chocolate (M)'}).click();
  await expect(page.locator('#items')).toContainText('restam 5');
  await page.getByLabel('Vendo até').fill('23:59');
  await page.getByRole('button', {name: 'Abrir as vendas de hoje'}).click();
  await expect(page.locator('#state')).toHaveText('Aberta até 23:59');
  await page.setViewportSize({width: 320, height: 800});
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  const panel = await new AxeBuilder({page}).analyze();
  expect(panel.violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).join(', '))).toEqual([]);
  // The name keeps a readable width beside or above the buttons.
  expect((await page.locator('#items strong').first().boundingBox()).width).toBeGreaterThan(120);
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/hoje.png`, fullPage: true});

  const link = await page.evaluate(async () => {
    const res = await fetch('/api/v1/shop/links', {method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({phone: '(81) 90000-0004', name: 'Bia'})});
    const url = new URL((await res.json()).url);
    return url.pathname + url.hash;
  });

  // The customer, on another device; the shop has published no menu at all.
  const customer = await (await browser.newContext({viewport: {width: 390, height: 844}})).newPage();
  customer.on('pageerror', e => problems.push(e.message));
  await customer.goto(new URL(link, page.url()).href);
  await customer.getByRole('button', {name: /Pronta entrega hoje/}).click();
  const sheet = customer.locator('#ready');
  await expect(sheet).toContainText('restam 5');
  await sheet.getByRole('button', {name: 'Aumentar Bolo de chocolate (M)'}).click();
  await sheet.getByRole('button', {name: 'Aumentar Bolo de chocolate (M)'}).click();
  await expect(sheet.locator('#ready-total')).toContainText('120,00');
  await expect(sheet).toContainText(/glúten/i);
  await sheet.getByRole('button', {name: 'Reservar para buscar'}).click();
  await expect(sheet.getByRole('alert')).toContainText('confirme');
  await sheet.getByLabel('Li o valor e os alergênicos').check();
  const sheetCheck = await new AxeBuilder({page: customer}).include('#ready').analyze();
  expect(sheetCheck.violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id)).toEqual([]);
  if (process.env.SHOTS) await customer.screenshot({path: `${process.env.SHOTS}/reserva.png`});
  await sheet.getByRole('button', {name: 'Reservar para buscar'}).click();
  await expect(sheet.locator('#ready-done')).toContainText('Protocolo');

  // The shop: two are reserved, and the order is answered with the others.
  await page.goto('/painel/hoje');
  await expect(page.locator('#items')).toContainText('restam 3 · 2 reservado(s)');
  await page.goto('/painel/pedidos');
  const order = page.locator('fieldset.order').first();
  await expect(order).toContainText('Pronta entrega');
  await expect(order).toContainText('Bolo de chocolate (M): 2');
  await order.getByRole('button', {name: 'Confirmar'}).click();
  await expect(page.locator('#orders')).toContainText('Confirmado');
  expect(problems).toEqual([]);
});
