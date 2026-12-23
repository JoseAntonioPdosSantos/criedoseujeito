import {test, expect} from '@playwright/test';
import {confirmEmail} from './signup-helper.mjs';
import AxeBuilder from '@axe-core/playwright';

let problems;
test.beforeEach(async ({page}) => {
  problems = [];
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) problems.push(m.text()); });
});
test.afterEach(() => expect(problems).toEqual([]));

test('the shop generates an order link, sees it highlighted and copies it', async ({page, context}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({width: 390, height: 844});
  const stamp = Date.now().toString(36);
  await page.goto('/cadastro');
  await page.getByLabel('Nome da sua loja').fill(`Link ${stamp}`);
  await page.getByLabel('E-mail').fill(`link-${stamp}@exemplo.test`);
  await page.getByLabel('Senha').fill('uma-senha-bem-longa');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await confirmEmail(page);
  await expect(page).toHaveURL(/\/painel\/comecar$/);

  await page.goto('/painel');
  await expect(page.getByRole('dialog')).toHaveCount(0); // o link é gerado numa janela, aberta pelo botão do alto
  await page.getByRole('button', {name: 'Gerar link de pedido'}).click();
  await expect(page.getByRole('dialog', {name: 'Gerar link de pedido'})).toBeVisible();
  await expect(page.locator('#link-result')).toBeHidden();
  await page.getByLabel('WhatsApp do cliente').fill('(81) 91234-5678');
  await page.getByLabel('Nome do cliente (opcional)').fill('Maria');
  await page.locator('#link-form').getByRole('button', {name: 'Gerar link de pedido'}).click();

  // The result stands out: the link, a copy button first, then sending by WhatsApp.
  const result = page.locator('#link-result');
  await expect(result).toBeVisible();
  await expect(result).toContainText('Link de pedido pronto');
  const url = (await page.locator('#link-url').textContent()).trim();
  expect(url).toMatch(/^http.+\/.+/);
  await expect(page.getByRole('button', {name: 'Copiar link'})).toBeFocused();
  await expect(page.getByRole('link', {name: 'Enviar pelo WhatsApp'})).toHaveAttribute('href', /wa\.me|whatsapp/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const serious = (await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact));
  expect(serious).toEqual([]);

  await page.getByRole('button', {name: 'Copiar link'}).click();
  await expect(page.locator('#link-note')).toContainText('Link copiado');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(url);
});
