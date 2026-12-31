// Choosing the plan right after the signup, when the platform asks for it.
import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {fillSignup} from './cadastro-helper.mjs';

const stamp = Date.now().toString(36);
const settings = async (browser, on) => {
  const admin = await (await browser.newContext()).newPage();
  admin.setDefaultTimeout(15_000);
  await admin.goto('/admin');
  const login = admin.locator('#login-form');
  await login.getByLabel('E-mail').fill('chefe@exemplo.test');
  await login.getByLabel('Senha', {exact: true}).fill(process.env.MC_SHOP_PASSWORD);
  await login.getByRole('button', {name: 'Entrar'}).click();
  await expect(admin.getByRole('heading', {name: 'Visão geral'})).toBeVisible();
  await admin.goto('/admin#contratos');
  await admin.getByRole('tab', {name: 'Regras comerciais'}).click();
  const box = admin.getByLabel('Quem cria uma loja escolhe e aceita o plano antes dos primeiros passos');
  await box.setChecked(on);
  await admin.locator('#commercial-form').getByRole('button', {name: /Salvar/}).click();
  await expect(admin.locator('#message')).toContainText('salvas');
  await admin.context().close();
};

test('where the platform asks, a new shop chooses, accepts and goes on', async ({page, browser}) => {
  test.setTimeout(120_000);
  page.setDefaultTimeout(15_000);
  await settings(browser, true);
  try {
    await page.goto('/cadastro');
    await fillSignup(page, {shop: `Plano ${stamp}`, email: `plano-${stamp}@exemplo.test`});
    await page.getByRole('checkbox').check();
    await page.getByRole('button', {name: 'Criar minha loja'}).click();
    await expect(page).toHaveURL(/\/painel\/plano\?escolher=1$/);
    await expect(page.getByRole('heading', {level: 1})).toHaveText('Escolha como deseja começar.');
    await expect(page.locator('#history')).toBeHidden();
    const go = page.getByRole('button', {name: /^Continuar com /});
    await expect(go).toHaveCount(1);
    expect((await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa']).analyze()).violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await go.click();
    await page.getByRole('button', {name: 'Confirmar'}).click(); // nothing is accepted by itself
    await expect(page.locator('#confirm-error')).not.toBeEmpty();
    await page.getByLabel('Li e aceito as condições').check();
    await page.getByRole('button', {name: 'Confirmar'}).click();
    await expect(page).toHaveURL(/\/painel\/comecar$/);
    const contract = await (await page.request.get('/api/v1/shop/contract')).json();
    expect(contract.acceptances).toHaveLength(1);
  } finally {
    await settings(browser, false);
  }
});
