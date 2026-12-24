import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';
import {openMenu} from './menu-helper.mjs';

const link = readFileSync(new URL('../.server/link-padaria.txt', import.meta.url), 'utf8').trim();
let problems;
test.beforeEach(async ({page}) => {
  problems = [];
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => {
    if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) problems.push(m.text());
  });
  await page.addInitScript(() => localStorage.setItem('cake.renderer', 'svg'));
});
test.afterEach(() => expect(problems).toEqual([]));

const plus = (page, name) => page.getByRole('button', {name: `Aumentar ${name}`});

test('a product the shop built is asked step by step, priced by the server and sent in the order', async ({page}) => {
  await page.goto(link);
  await page.locator('#product-torta').click();
  await expect(page.getByRole('heading', {name: 'Torta de limão'})).toBeVisible();

  // Only the questions that apply are shown: the syrup comes after the chocolate dough.
  await expect(page.getByRole('group', {name: 'Massa'})).toBeVisible();
  await expect(page.getByRole('group', {name: 'Calda'})).toHaveCount(0);
  await expect(page.locator('#add-line')).toBeDisabled();
  await page.getByRole('radio', {name: 'Tradicional'}).check();
  await expect(page.locator('#line-total')).toContainText('35,00');
  await expect(page.locator('#add-line')).toBeEnabled();
  await expect(page.locator('#line-allergens')).toContainText('GLÚTEN');

  await page.getByRole('radio', {name: 'Chocolate'}).check();
  await expect(page.getByRole('group', {name: 'Calda'})).toBeVisible();
  await expect(page.locator('#line-total')).toContainText('Falta Calda');
  await expect(page.locator('#add-line')).toBeDisabled();
  await page.getByRole('radio', {name: 'Fria'}).check();
  await expect(page.locator('#line-total')).toContainText('39,00'); // 35 + 4

  // Going back to the other dough takes the syrup away with its answer.
  await page.getByRole('radio', {name: 'Tradicional'}).check();
  await expect(page.getByRole('group', {name: 'Calda'})).toHaveCount(0);
  await expect(page.locator('#line-total')).toContainText('35,00');

  await plus(page, 'Vela de aniversário').click();
  await plus(page, 'Vela de aniversário').click();
  await plus(page, 'quantidade').click();
  await expect(page.locator('#line-total')).toContainText('78,00'); // 2 × (35 + 2 × 2)
  await page.getByLabel('Recado').fill('Parabéns, Ana!');

  await expect(page).toHaveTitle(/Faça seu pedido|Monte seu bolo/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const results = await new AxeBuilder({page}).analyze();
  expect(results.violations.filter(v => ['serious', 'critical'].includes(v.impact))).toEqual([]);

  await page.locator('#add-line').click();
  await expect(page.getByText('1 item no pedido')).toBeVisible();
  await page.locator('#to-cart').click();
  await expect(page.locator('.cart-lines')).toContainText('2 × Torta de limão');
  await expect(page.locator('.cart-lines')).toContainText('Massa: Tradicional');
  await expect(page.locator('.cart-total')).toContainText('78,00');

  // The cart survives a reload, then the order goes out.
  await page.reload();
  await page.locator('#to-cart').click();
  await expect(page.locator('.cart-total')).toContainText('78,00');
  await page.locator('.day:not(:has(input:disabled))').first().click();
  await page.getByRole('radio', {name: /09:00/}).check();
  await page.getByLabel('Seu nome').fill('Ana');
  await page.locator('#accept').check();
  await page.locator('#send').click();
  await expect(page.getByRole('heading', {name: 'Pedido enviado com sucesso!'})).toBeVisible();

  // The shop sees what was chosen, in words.
  await page.goto('/painel');
  await page.getByLabel('E-mail').fill('padaria@exemplo.test');
  await page.getByLabel('Senha', {exact: true}).fill('senha-de-teste-e2e');
  await page.getByRole('button', {name: 'Entrar'}).click();
  await openMenu(page);
  await page.getByRole('link', {name: 'Pedidos', exact: true}).click();
  const order = page.locator('fieldset.order', {hasText: 'Torta de limão'}).first();
  await expect(order).toContainText('Torta de limão: Massa');
  await expect(order).toContainText('Tradicional');
  await expect(order).toContainText('Parabéns, Ana!');
});
