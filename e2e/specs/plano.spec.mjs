import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const SHOTS = process.env.SHOTS_PAINEL;

test('a dona vê o plano da loja, o uso e os recursos, no celular', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/painel');
  await page.getByLabel('E-mail').fill('padaria@exemplo.test');
  await page.getByLabel('Senha', {exact: true}).fill('senha-de-teste-e2e');
  await page.getByRole('button', {name: 'Entrar'}).click();
  await expect(page.locator('#login-form')).toBeHidden();
  await page.goto('/painel/plano');
  await expect(page.getByRole('heading', {name: 'Meu plano'})).toBeVisible();
  await expect(page.locator('#plan-name')).not.toBeEmpty();
  await expect(page.locator('#usage')).toContainText('Produtos ativos');
  await expect(page.locator('#usage')).toContainText('Encomendas neste mês');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const serious = (await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact));
  expect(serious.map(v => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
  if (SHOTS) await page.screenshot({path: `${SHOTS}/meu-plano.png`, fullPage: true});
});
