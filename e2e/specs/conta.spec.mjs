// The customer's own account: a link the system sent enters it, the address alone
// needs e-mail and password, and the photo and the shops are there.
import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';

const links = JSON.parse(readFileSync(new URL('../.server/links-conta.json', import.meta.url), 'utf8'));
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

test('the link opens the shop and the account; the address alone asks for e-mail and password', async ({page, browser}) => {
  test.setTimeout(120_000);
  const problems = [];
  page.on('pageerror', e => problems.push(e.message));
  await page.addInitScript(() => localStorage.setItem('cake.renderer', 'svg'));

  // The link goes straight to the shop that asked for it.
  await page.goto(links.one);
  await expect(page.locator('#shop')).toHaveText('Doceria 1');
  await expect(page.locator('#account-link')).toHaveText('Minha conta');

  // The person's account has both shops, a photo can be set and a login registered.
  await page.getByRole('link', {name: 'Minha conta'}).click();
  await expect(page.getByRole('heading', {name: 'Dona Rita'})).toBeVisible();
  await expect(page.locator('.shop')).toHaveCount(2);
  await expect(page.locator('.shop').first()).toContainText('Doceria 1');
  await expect(page.locator('.shop').nth(1)).toContainText('Doceria 2');
  await page.setInputFiles('#photo-input', {name: 'eu.png', mimeType: 'image/png', buffer: Buffer.from(PNG, 'base64')});
  await expect(page.locator('#avatar img')).toBeVisible();
  await page.setInputFiles('#photo-input', {name: 'nota.txt', mimeType: 'text/plain', buffer: Buffer.from('olá')});
  await expect(page.locator('#photo-message')).toContainText('Não foi possível usar esta foto');
  await page.locator('#creds-email').fill('rita@exemplo.test');
  await page.locator('#creds-password').fill('uma-senha-bem-longa');
  await page.getByRole('button', {name: 'Salvar e-mail e senha'}).click();
  await expect(page.locator('#creds-message')).toContainText('Pronto');
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/conta.png`, fullPage: true});
  const results = await new AxeBuilder({page}).analyze();
  expect(results.violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).join(', '))).toEqual([]);

  // From the account into the other shop.
  await page.getByRole('button', {name: 'Abrir loja Doceria 2'}).click();
  await expect(page).toHaveURL(/\/conta2\/a$/);
  await expect(page.locator('#shop')).toHaveText('Doceria 2');
  await expect(page.getByRole('heading', {name: 'Tamanho e formato'}).or(page.locator('.product').first())).toBeVisible();

  // Someone else, on another device, opening the address with no link and no login.
  const stranger = await (await browser.newContext({viewport: {width: 390, height: 844}})).newPage();
  stranger.on('pageerror', e => problems.push(e.message));
  await stranger.goto('/conta1/a');
  await expect(stranger.locator('#shop')).toHaveText('Link indisponível');
  await stranger.getByRole('link', {name: /Já tenho conta/}).click();
  await expect(stranger).toHaveURL(/\/conta\?loja=conta1$/);
  await expect(stranger.getByRole('heading', {name: 'Entrar na minha conta'})).toBeVisible();
  await stranger.locator('#login-email').fill('rita@exemplo.test');
  await stranger.locator('#login-password').fill('senha-errada');
  await stranger.getByRole('button', {name: 'Entrar'}).click();
  await expect(stranger.locator('#login-message')).toContainText('E-mail ou senha incorretos');

  // With the e-mail and password, and the shop they came from opens by itself.
  await stranger.locator('#login-password').fill('uma-senha-bem-longa');
  await stranger.getByRole('button', {name: 'Entrar'}).click();
  await expect(stranger).toHaveURL(/\/conta1\/a$/);
  await expect(stranger.locator('#shop')).toHaveText('Doceria 1');

  // Leaving the account closes the way in.
  await stranger.goto('/conta');
  await stranger.getByRole('button', {name: 'Sair da conta'}).click();
  await expect(stranger.getByRole('heading', {name: 'Entrar na minha conta'})).toBeVisible();
  expect(problems).toEqual([]);
});
