import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

let problems;
test.beforeEach(async ({page}) => {
  problems = [];
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) problems.push(m.text()); });
});
test.afterEach(() => expect(problems).toEqual([]));

const count = async page => Number((await page.locator('.pending-count').textContent()).match(/\d+/)[0]);

test('what is missing to sell a product is a short list by step, with a button that goes to the field', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  const stamp = Date.now().toString(36);
  await page.goto('/cadastro');
  await page.getByLabel('Nome da sua loja').fill(`Pendencias ${stamp}`);
  await page.getByLabel('E-mail').fill(`pend-${stamp}@exemplo.test`);
  await page.getByLabel('Senha').fill('uma-senha-bem-longa');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await expect(page).toHaveURL(/\/painel\/comecar$/);

  // A product turned on without prices has things to solve.
  await page.goto('/painel/catalogo');
  await page.locator('.kind', {hasText: 'Bolo Baby'}).first().getByRole('checkbox').check();
  await expect(page.locator('#message')).toContainText('Salvo no rascunho');
  await page.goto('/painel/modelos/editar?id=bolo-baby');
  const box = page.locator('#problems');
  await expect(box).toBeVisible();
  await expect(box).toContainText('Falta para vender este produto');
  const before = await count(page);
  expect(before).toBeGreaterThan(0);
  // By step, with the item and what is wrong, and a way to act on each one.
  await expect(box.locator('.pending-group').first()).toBeVisible();
  // Prices always start at R$ 0,00, so what is left to settle is the allergens.
  await expect(box.getByRole('heading', {name: /Preços/})).toHaveCount(0);
  await expect(box.getByRole('heading', {name: /Alergênicos/})).toBeVisible();
  await expect(box.getByRole('progressbar')).toBeVisible();
  await expect(box.getByRole('button', {name: 'Conferir em lote'})).toBeVisible();
  if (process.env.SHOTS) await box.screenshot({path: `${process.env.SHOTS}/pendencias.png`});
  const fix = box.getByRole('button', {name: /^Corrigir /}).first();
  await expect(fix).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect((await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact))).toEqual([]);

  // "Corrigir" opens the step and the option's allergen block, ready for the answer.
  await fix.click();
  await expect(page.locator('.flash').first()).toBeVisible();
  const none = page.locator('.opt details[open]').getByRole('button', {name: /^Confirmar que .* não contém nenhum alergênico/}).first();
  await expect(none).toBeVisible();
  await none.click(); // a food with no allergens is one click, not tick-then-untick
  await expect(page.locator('.opt details[open]').first()).toContainText('Já conferi');
  await page.getByRole('button', {name: 'Salvar rascunho'}).click();
  await expect(page.locator('#message')).toContainText('Rascunho salvo');
  await expect.poll(() => count(page)).toBeLessThan(before);

  // It can be folded away; the summary keeps the count.
  await page.locator('#problems summary').click();
  await expect(box.locator('.pending-group').first()).toBeHidden();
  await expect(box.locator('.pending-count')).toBeVisible();
});

test('ticking "É um alimento" keeps the allergen block open and the options appear at once', async ({page}) => {
  const stamp = Date.now().toString(36);
  await page.goto('/cadastro');
  await page.getByLabel('Nome da sua loja').fill(`Alergenos ${stamp}`);
  await page.getByLabel('E-mail').fill(`alerg-${stamp}@exemplo.test`);
  await page.getByLabel('Senha').fill('uma-senha-bem-longa');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await expect(page).toHaveURL(/\/painel\/comecar$/);
  await page.goto('/painel/catalogo');
  await page.locator('.kind', {hasText: 'Bolo Baby'}).first().getByRole('checkbox').check();
  await expect(page.locator('#message')).toContainText('Salvo no rascunho');
  await page.goto('/painel/modelos/editar?id=bolo-baby');
  await page.locator('.pstep').first().getByRole('button', {name: 'Editar'}).click();
  const block = page.locator('.opt details', {hasText: 'Alergênicos'}).first();
  await block.locator('summary').click();
  const edible = block.getByLabel('É um alimento (precisa declarar alergênicos)');
  if (await edible.isChecked()) await edible.uncheck();
  await expect(block).toHaveJSProperty('open', true);
  await edible.check();
  // Still open, and the allergen choices are right there.
  await expect(block).toHaveJSProperty('open', true);
  await expect(block.getByLabel('Já conferi os alergênicos desta opção')).toBeVisible();
  await expect(block.getByLabel('Contém', {exact: true}).first()).toBeVisible();
  await block.getByLabel('Contém', {exact: true}).first().check();
  await expect(block.getByLabel('Já conferi os alergênicos desta opção')).not.toBeChecked();
  await block.getByLabel('Já conferi os alergênicos desta opção').check();
  await expect(block).toHaveJSProperty('open', true);
  await expect(block.locator('summary')).toContainText('conferidos');
});
