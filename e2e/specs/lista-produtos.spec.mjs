import {test, expect} from '@playwright/test';
import {confirmEmail} from './signup-helper.mjs';
import AxeBuilder from '@axe-core/playwright';

let problems;
test.beforeEach(async ({page}) => {
  problems = [];
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => {
    if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) problems.push(m.text());
  });
});
test.afterEach(() => expect(problems).toEqual([]));

const stamp = Date.now().toString(36);
const serious = async page => (await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact));

test('the product list is searchable, duplicates a product, and allergens are confirmed on purpose', async ({page}) => {
  await page.goto('/cadastro');
  await page.getByLabel('Nome da sua loja').fill(`Lista ${stamp}`);
  await page.getByLabel('E-mail').fill(`lista-${stamp}@exemplo.test`);
  await page.getByLabel('Senha').fill('uma-senha-bem-longa');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await confirmEmail(page);
  await expect(page).toHaveURL(/\/painel\/comecar$/);

  await page.goto('/painel/catalogo');
  const cards = page.locator('#pane-produtos .kind[id^="kind-"]:not(#kind-modelos):not(#kind-general)');
  // The list is drawn after the catalogue loads, and count() does not wait: wait for the cards first.
  await expect.poll(() => cards.count()).toBeGreaterThan(2);
  const total = await cards.count();

  // Search by name, with no care for case or accents.
  await page.getByLabel('Buscar produto pelo nome').fill('BOLO BAB');
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText('Bolo Baby');
  await page.getByLabel('Buscar produto pelo nome').fill('');
  await expect(cards).toHaveCount(total);

  // Duplicate: the same name is refused, a new one makes a copy that starts off.
  await page.locator('summary[aria-label="Mais ações de Bolo Baby"]').click();
  await page.getByRole('button', {name: 'Duplicar Bolo Baby'}).click();
  await page.getByLabel('Nome da cópia').fill('  BOLO   baby ');
  await page.getByRole('button', {name: 'Duplicar', exact: true}).click();
  await expect(page.getByRole('alert').filter({hasText: 'Já existe um produto com esse nome'})).toBeVisible();
  await page.getByLabel('Nome da cópia').fill('Bolo Baby de Menina');
  await page.getByRole('button', {name: 'Duplicar', exact: true}).click();
  await expect(page.locator('#message')).toContainText('Salvo no rascunho');
  await expect(cards).toHaveCount(total + 1);
  const copy = page.locator('.kind', {hasText: 'Bolo Baby de Menina'});
  await expect(copy.getByRole('checkbox')).not.toBeChecked();
  await page.reload();
  await expect(page.locator('.kind', {hasText: 'Bolo Baby de Menina'})).toHaveCount(1);

  // Allergens: switching a product on shows what is left to confirm; confirming takes the dialog and an explicit check.
  const baby = page.locator('.kind', {hasText: 'Bolo Baby de Menina'});
  await baby.getByRole('checkbox').check();
  await expect(page.locator('#message')).toContainText('Salvo no rascunho');
  const review = page.getByRole('button', {name: /^Conferir alergênicos de Bolo Baby de Menina/});
  await page.locator('summary[aria-label="Mais ações de Bolo Baby de Menina"]').click();
  await expect(review).toBeVisible();
  await review.click();
  const dialog = page.getByRole('dialog', {name: /Conferir alergênicos/});
  const go = dialog.getByRole('button', {name: /^Marcar \d+ como revisadas/});
  await expect(go).toBeDisabled();
  expect(await serious(page)).toEqual([]);
  await dialog.getByLabel(/Conferi o que cada opção leva/).check();
  await go.click();
  await expect(page.locator('#message')).toContainText('Salvo no rascunho');
  await expect(page.getByRole('button', {name: /^Conferir alergênicos de Bolo Baby de Menina/})).toHaveCount(0);

  // Only what still has something to solve.
  await page.getByLabel('Só com pendências').check();
  await expect(baby).toHaveCount(1); // still needs prices
  await page.getByLabel('Só com pendências').uncheck();
});

test('how the shop serves (pickup, hours, payment) is edited in the panel and shown on the shop page', async ({page, browser}) => {
  await page.goto('/cadastro');
  await page.getByLabel('Nome da sua loja').fill(`Atende ${stamp}`);
  await page.getByLabel('E-mail').fill(`atende-${stamp}@exemplo.test`);
  await page.getByLabel('Senha').fill('uma-senha-bem-longa');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await confirmEmail(page);
  await expect(page).toHaveURL(/\/painel\/comecar$/);
  await page.goto('/painel#loja');
  await page.getByLabel('Entrega e retirada').fill('Retirada na Rua das Flores, 10. Não fazemos entregas.');
  await page.getByLabel('Horário de atendimento').fill('Segunda a sábado, das 9h às 17h');
  await page.getByLabel('Condições de pagamento').fill('Pix e dinheiro');
  await page.getByRole('button', {name: 'Salvar alterações'}).click();
  await expect(page.locator('#about-note')).toContainText('Apresentação salva');
  const visitor = await (await browser.newContext()).newPage();
  await visitor.goto(`/atende-${stamp}`);
  const info = visitor.locator('#foot-info');
  await expect(info).toContainText('Retirada na Rua das Flores, 10. Não fazemos entregas.');
  await expect(info).toContainText('Segunda a sábado, das 9h às 17h');
  await expect(info).toContainText('Pix e dinheiro');
  expect(await serious(visitor)).toEqual([]);
  await visitor.context().close();
});
