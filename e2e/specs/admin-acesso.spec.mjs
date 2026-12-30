// A tela de acesso da administração.
import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const SHOTS = process.env.SHOTS_ADMIN;

test('a administração entra pela tela nova, no computador e no celular', async ({page}) => {
  const problems = [];
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => { if (/Content Security Policy/.test(m.text())) problems.push(m.text()); });
  for (const [width, height] of [[1440, 900], [390, 844], [320, 568]]) {
    await page.setViewportSize({width, height});
    await page.goto('/admin');
    await expect(page.getByRole('heading', {name: 'Acesse sua conta'})).toBeVisible();
    await expect(page.locator('#panel')).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    const serious = (await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact));
    expect(serious.map(v => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
    if (SHOTS) { await page.waitForTimeout(6500); await page.screenshot({path: `${SHOTS}/acesso-${width}.png`}); }
  }

  const password = page.getByLabel('Senha', {exact: true});
  await page.getByRole('button', {name: 'Mostrar senha'}).click();
  await expect(password).toHaveAttribute('type', 'text');
  await page.getByRole('button', {name: 'Ocultar senha'}).click();
  await page.getByRole('button', {name: 'Pausar animação'}).click();
  await expect(page.getByRole('button', {name: 'Continuar animação'})).toBeVisible();

  await page.locator('#login-form').getByLabel('E-mail').fill('chefe@exemplo.test');
  await password.fill('senha-errada-mesmo');
  await page.getByRole('button', {name: 'Entrar'}).click();
  await expect(page.locator('#login-message')).toHaveText('E-mail ou senha incorretos');
  await password.fill('senha-de-teste-e2e');
  await page.getByRole('button', {name: 'Entrar'}).click();
  await expect(page.getByRole('heading', {name: 'Visão geral'})).toBeVisible();
  await expect(page.locator('#login')).toBeHidden();
  await page.getByRole('button', {name: 'Menu'}).click(); // no celular o menu é uma gaveta
  await page.getByRole('button', {name: 'Sair'}).click();
  await expect(page.getByRole('heading', {name: 'Acesse sua conta'})).toBeVisible();
  expect(problems).toEqual([]);
});
