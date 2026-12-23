// A shop sets its agenda on a phone: with no limit first, then one for each production.
import {test, expect} from '@playwright/test';
import {confirmEmail} from './signup-helper.mjs';
import AxeBuilder from '@axe-core/playwright';

test('the agenda takes any quantity until the shop limits each production', async ({page}) => {
  const problems = [];
  page.on('pageerror', e => problems.push(e.message));
  const stamp = Date.now().toString(36);
  await page.goto('/cadastro');
  await page.getByLabel('Nome da sua loja').fill(`Agenda ${stamp}`);
  await page.getByLabel('E-mail').fill(`agenda-${stamp}@exemplo.test`);
  await page.getByLabel('Senha').fill('uma-senha-bem-longa');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await confirmEmail(page);
  await expect(page).toHaveURL(/\/painel\/comecar$/);
  for (const id of ['bolo-tradicional', 'bolo-mini']) {
    await page.goto('/painel/catalogo');
    await page.locator(`#kind-${id} input[type=checkbox]`).check();
    await expect(page.locator(`#kind-${id}`)).toContainText('a resolver');
  }

  await page.setViewportSize({width: 320, height: 800});
  await page.goto('/painel/agenda');
  const save = async () => {
    await page.getByRole('button', {name: 'Salvar agenda'}).click();
    await expect(page.locator('#message')).toHaveText('Agenda salva.');
  };
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  // A new shop starts with no limit.
  await expect(page.getByLabel('Limitar quanto produzo por dia')).not.toBeChecked();
  await expect(page.locator('#lines .line')).toHaveCount(0);
  await page.getByLabel('Segunda', {exact: true}).check();
  await save();
  await expect(page.locator('#preview li').first()).toBeVisible();
  await expect(page.locator('#preview li.open small')).toHaveCount(0);

  await page.getByLabel('Limitar quanto produzo por dia').check();
  const first = page.locator('#lines .line').first();
  await first.getByLabel('Nome da produção').fill('Bolos');
  await page.getByRole('button', {name: 'Adicionar produção'}).click();
  const second = page.locator('#lines .line').nth(1);
  await second.getByLabel('Nome da produção').fill('Minis');
  await second.getByLabel('Bolo Mini').check();
  await second.getByLabel('Minis, Segunda').fill('50');
  await second.getByLabel('Minis, limite da semana').fill('120');
  await save();
  await page.reload();
  await expect(second.getByLabel('Nome da produção')).toHaveValue('Minis');
  await expect(second.getByLabel('Bolo Mini')).toBeChecked();
  await expect(second.getByLabel('Minis, Segunda')).toHaveValue('50');
  await expect(page.locator('#preview')).toContainText('Minis 0/50');

  expect(await fits()).toBeLessThanOrEqual(0);
  const {violations} = await new AxeBuilder({page}).analyze();
  expect(violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id)).toEqual([]);
  if (process.env.SHOTS) {
    await page.setViewportSize({width: 390, height: 844});
    await page.screenshot({path: `${process.env.SHOTS}/agenda.png`, fullPage: true});
  }
  expect(problems).toEqual([]);
});
