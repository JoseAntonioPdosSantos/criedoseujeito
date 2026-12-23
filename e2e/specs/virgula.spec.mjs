import {test, expect} from '@playwright/test';
import {confirmEmail} from './signup-helper.mjs';

let problems;
test.beforeEach(async ({page}) => {
  problems = [];
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) problems.push(m.text()); });
});
test.afterEach(() => expect(problems).toEqual([]));

test('weights and percentages of a product are written and shown with a comma', async ({page}) => {
  const stamp = Date.now().toString(36);
  await page.goto('/cadastro');
  await page.getByLabel('Nome da sua loja').fill(`Virgula ${stamp}`);
  await page.getByLabel('E-mail').fill(`virgula-${stamp}@exemplo.test`);
  await page.getByLabel('Senha').fill('uma-senha-bem-longa');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await confirmEmail(page);
  await expect(page).toHaveURL(/\/painel\/comecar$/);

  await page.goto('/painel/modelos/editar?id=bolo-confeitado');
  await page.getByRole('tab', {name: 'Preços'}).click();
  await expect(page.getByRole('heading', {name: 'Montagem, prazo por peso e pesagem'})).toBeVisible();
  await page.getByRole('tab', {name: 'Regras'}).click();
  const weight = page.getByLabel('Peso mínimo (kg)').first();
  // None of these is a browser number field, which would show a dot in some languages.
  expect(await weight.getAttribute('type')).toBe('text');
  await weight.fill('1.5'); // a dot typed is written as a comma
  await expect(weight).toHaveValue('1,5');
  await weight.fill('2,25');
  await expect(weight).toHaveValue('2,25');
  await weight.fill('abc');
  await expect(weight).toHaveValue('');
  await weight.fill('1,5');

  await page.getByRole('tab', {name: 'Preços'}).click();
  await page.getByLabel('O valor final segue o peso do produto pronto').check();
  const variation = page.getByLabel('Variação aceita no peso (%)');
  await expect(variation).toHaveValue('10');
  await variation.fill('12.5');
  await expect(variation).toHaveValue('12,5');
  await variation.fill('80'); // out of range: refused, with the reason
  expect(await variation.evaluate(n => n.validationMessage)).toContain('1,5');
  await variation.fill('12,5');

  // Saved as numbers, shown again with a comma.
  await page.getByRole('button', {name: 'Salvar rascunho'}).click();
  await expect(page.locator('#message')).toContainText('Rascunho salvo');
  await page.reload();
  await page.getByRole('tab', {name: 'Regras'}).click();
  await expect(page.getByLabel('Peso mínimo (kg)').first()).toHaveValue('1,5');
  await page.getByRole('tab', {name: 'Preços'}).click();
  await expect(page.getByLabel('Variação aceita no peso (%)')).toHaveValue('12,5');
  const saved = (await (await page.request.get('/api/v1/shop/catalog')).json()).draft.document.productTypes.find(t => t.id === 'bolo-confeitado');
  expect(saved.tierFees[0].minG).toBe(1500);
  expect(saved.weighing.toleranceBps).toBe(1250);
});
