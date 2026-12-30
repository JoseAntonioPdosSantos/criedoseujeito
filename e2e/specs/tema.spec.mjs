import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';
import {deflateSync} from 'node:zlib';
import {openMenu} from './menu-helper.mjs';

// Shop A is "tela" and shop B is "padaria". They run after the other specs: they publish a palette.
const linkA = readFileSync(new URL('../.server/link.txt', import.meta.url), 'utf8').trim();
const linkB = readFileSync(new URL('../.server/link-padaria.txt', import.meta.url), 'utf8').trim();
const base = 'http://127.0.0.1:8099/api/v1/shop';

// A solid-colour PNG, written by hand so the test needs no image library.
function png(w, h, [r, g, b]) {
  const crc = buf => { let c, t = []; for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    let x = 0xffffffff; for (const v of buf) x = t[(x ^ v) & 255] ^ (x >>> 8); return (x ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const body = Buffer.concat([Buffer.from(type), data]);
    const c = Buffer.alloc(4); c.writeUInt32BE(crc(body)); return Buffer.concat([len, body, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  const row = Buffer.concat([Buffer.from([0]), Buffer.from(Array.from({length: w}, () => [r, g, b]).flat())]);
  const raw = Buffer.concat(Array.from({length: h}, () => row));
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

async function owner(email) {
  const res = await fetch(base + '/auth/login', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({email, password: 'senha-de-teste-e2e'})});
  const cookie = res.headers.get('set-cookie').split(';')[0];
  return async (method, path, body) => {
    const r = await fetch(base + path, {method, headers: {'Content-Type': 'application/json', Cookie: cookie}, body: body && JSON.stringify(body)});
    return {status: r.status, json: await r.json().catch(() => null)};
  };
}
const cfg = (name, [primary, secondary, accent, background], extra = {}) => ({
  schemaVersion: 1, identity: {displayName: name, logoAssetId: null, iconAssetId: null},
  shared: {colors: {primary, secondary, accent, background}}, managementAppearance: {radiusPreset: 'standard', density: 'comfortable', ...extra},
});
// The page is ready when the identity answered (the signature appears with it).
const reopen = async page => { await page.reload(); await expect(page.locator('#assinatura')).toBeVisible(); };
const css = (page, name) => page.evaluate(n => document.documentElement.style.getPropertyValue(n), name);
const nonInstitutional = page => page.evaluate(() => [document.documentElement.style.length, document.documentElement.dataset.raio || '', document.documentElement.dataset.densidade || ''].join('|'));

let problems;
test.beforeEach(async ({page}) => {
  problems = [];
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) problems.push(m.text()); });
  await page.addInitScript(() => localStorage.setItem('cake.renderer', 'svg'));
});
test.afterEach(() => expect(problems).toEqual([]));

test('the login and the global screens carry only the platform identity', async ({page}) => {
  for (const path of ['/painel', '/cadastro', '/admin']) {
    await page.goto(path);
    if (path === '/admin') {
      // Its approved screen writes the platform's name instead of showing the logo.
      await expect(page.locator('#login .wordmark')).toHaveText('Crie do Seu Jeito');
    } else {
      await expect(page.locator('img[src$="/brand/logo.svg"]:visible').first()).toBeVisible();
      await expect(page.locator('img[alt="Crie do Seu Jeito"]:visible').first()).toBeVisible();
    }
    expect(await nonInstitutional(page), `${path} must not carry a shop's tokens`).toBe('0||');
    await expect(page.locator('#assinatura')).toBeHidden();
  }
  await page.goto('/painel');
  await expect(page.locator('#login')).toBeVisible();
  const axe = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
  expect(axe.violations).toEqual([]);
});

test('a shop publishes its identity in the panel; the login never inherits it, nor does another shop', async ({page, browser}) => {
  await page.setViewportSize({width: 1280, height: 900});
  await page.goto('/painel');
  const login = page.locator('#login-form');
  await login.getByLabel('E-mail').fill('tela@exemplo.test');
  await login.getByLabel('Senha', {exact: true}).fill('senha-de-teste-e2e');
  await login.getByRole('button', {name: 'Entrar'}).click();
  await expect(page.locator('#panel')).toBeVisible();
  // Nothing published yet: the shop's space keeps the institutional palette.
  expect(await css(page, '--primary-action')).toBe('');
  await expect(page.locator('#brand')).toContainText('Loja de Teste');

  await openMenu(page);
  await page.getByRole('link', {name: 'Aparência e marca'}).click();
  await expect(page.getByRole('heading', {name: 'Aparência e marca'})).toBeVisible();
  await expect(page.locator('#state')).toContainText('Nada publicado');

  // Invalid choices are explained by field and block publishing; nothing reaches customers.
  await page.getByLabel('Nome da loja').fill('Aurora Confeitaria');
  await page.locator('#t-primary').fill('#CCCCCC');
  await page.locator('#t-background').fill('#FFFFFF');
  await expect(page.locator('#n-primary')).toContainText('Erro:');
  await expect(page.locator('#publish')).toBeDisabled();
  await page.locator('summary', {hasText: 'Verificação de contraste'}).click();
  await expect(page.locator('#pairs .low').first()).toBeVisible();

  await page.locator('#t-primary').fill('#713453');
  await page.locator('#t-secondary').fill('#513048');
  await page.locator('#t-accent').fill('#D7A2B5');
  await page.locator('#t-background').fill('#FFF8FA');
  await expect(page.locator('#n-primary')).toHaveText('');
  await expect(page.locator('#publish')).toBeEnabled();
  await page.locator('#logo-file').setInputFiles({name: 'logo.png', mimeType: 'image/png', buffer: png(600, 200, [113, 52, 83])});
  await expect(page.locator('#logo-img')).toBeVisible();
  await page.locator('input[name=radius][value=soft]').check();
  // The logo goes in a frame the shop chooses, and the name stays beside it: the preview shows both.
  await expect(page.locator('input[name=shape][value=circle]')).toBeChecked();
  await expect(page.locator('#pv .pv-bar .logo-marca[data-forma=circle]')).toBeVisible();
  await expect(page.locator('#pv .pv-bar .nome')).toHaveText('Aurora Confeitaria');
  await page.locator('input[name=shape][value=wide]').check();
  await expect(page.locator('#pv .pv-bar .logo-marca[data-forma=wide]')).toBeVisible();
  await page.locator('input[name=shape][value=rounded]').check();
  await expect(page.locator('#pv .pv-bar .logo-marca[data-forma=rounded]')).toBeVisible();

  // The preview follows the draft, in the panel and in the customer's app, and the app ignores the panel's corners.
  await expect(page.locator('#pv .pv-bar img')).toBeVisible();
  expect(await page.locator('#pv').evaluate(n => n.style.getPropertyValue('--primary-action'))).toBe('#713453');
  expect(await page.locator('#pv').evaluate(n => n.style.getPropertyValue('--radius-md'))).toBe('18px');
  await page.locator('#tab-cli').click();
  expect(await page.locator('#pv').evaluate(n => n.style.getPropertyValue('--radius-md'))).toBe('12px');
  await page.locator('#width').click();
  await expect(page.locator('#pv.phone')).toBeVisible();

  await page.locator('#save').click();
  await expect(page.locator('#message')).toContainText('Rascunho salvo');
  // A draft is private.
  const customer = await browser.newContext({viewport: {width: 390, height: 844}});
  const shop = await customer.newPage();
  await shop.goto(linkA);
  await expect(shop.locator('#shop')).toHaveText('Loja de Teste');
  expect(await css(shop, '--primary-action')).toBe('');
  await expect(shop.locator('#shop-logo')).toBeHidden();

  await page.locator('#publish').click(); // asks for confirmation: it changes what customers see
  await expect(page.locator('#publish')).toContainText('Confirmar');
  await page.locator('#publish').click();
  await expect(page.locator('#message')).toContainText('Publicado');
  await expect(page.locator('#state')).toContainText('Publicado (versão 1)');

  // The panel now wears the shop's identity, with the platform's discreet signature.
  await expect(page.locator('#brand .logo-marca[data-forma=rounded] img')).toBeVisible();
  await expect(page.locator('#brand .nome')).toBeVisible();
  await expect(page.locator('#brand .nome')).toHaveText('Aurora Confeitaria');
  expect(await css(page, '--primary-action')).toBe('#713453');
  expect(await page.evaluate(() => document.documentElement.dataset.raio)).toBe('suave');
  await expect(page.locator('#assinatura img[alt="Crie do Seu Jeito"]')).toBeVisible();
  const axe = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
  expect(axe.violations).toEqual([]);

  // The customer, on the same link and without a new one, gets the revision on the next open.
  await reopen(shop);
  await expect(shop.locator('#shop')).toHaveText('Aurora Confeitaria');
  await expect(shop.locator('#shop-logo')).toBeVisible();
  await expect(shop.locator('#shop-logo')).toHaveAttribute('data-forma', 'rounded');
  await expect(shop.locator('#shop')).toBeVisible(); // the name stays beside the logo
  expect(await shop.evaluate(() => document.getElementById('shop-logo').naturalWidth)).toBeGreaterThan(0);
  expect(await css(shop, '--primary-action')).toBe('#713453');
  expect(await shop.evaluate(() => document.documentElement.dataset.raio || '')).toBe(''); // the panel's corners do not travel
  expect(await shop.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--radius-md'))).toBe('12px');
  await expect(shop.locator('#assinatura')).toBeVisible();
  const axeShop = await new AxeBuilder({page: shop}).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
  expect(axeShop.violations).toEqual([]);

  // Shop B, in another session, has its own identity and nothing of A's.
  const b = await owner('padaria@exemplo.test');
  const saved = await b('PUT', '/branding/draft', {revision: 0, config: cfg('Brisa Padaria', ['#624026', '#855A38', '#D6A455', '#FFF9EE'])});
  expect(saved.status).toBe(200);
  expect((await b('POST', '/branding/publish', {revision: 1})).status).toBe(200);
  const other = await (await browser.newContext({viewport: {width: 390, height: 844}})).newPage();
  await other.goto(linkB);
  await expect(other.locator('#shop')).toHaveText('Brisa Padaria');
  expect(await css(other, '--primary-action')).toBe('#624026');
  await expect(other.locator('#shop-logo')).toBeHidden();
  expect(await other.content()).not.toContain('Aurora');
  await reopen(shop);
  expect(await css(shop, '--primary-action')).toBe('#713453');

  // Publishing a new palette reaches the same link; changing only the panel's look does not.
  await page.locator('#t-primary').fill('#285B45');
  await page.locator('#t-secondary').fill('#396852');
  await page.locator('#t-accent').fill('#D2AD65');
  await page.locator('#t-background').fill('#F5FBF7');
  await page.locator('#publish').click();
  await page.locator('#publish').click();
  await expect(page.locator('#state')).toContainText('Publicado (versão 2)');
  await reopen(shop);
  expect(await css(shop, '--primary-action')).toBe('#285B45');
  await page.locator('input[name=radius][value=discreet]').check();
  await page.locator('input[name=density][value=compact]').check();
  await page.locator('#publish').click();
  await page.locator('#publish').click();
  await expect(page.locator('#state')).toContainText('Publicado (versão 3)');
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.raio)).toBe('discreto');
  await reopen(shop);
  expect(await css(shop, '--primary-action')).toBe('#285B45');
  expect(await shop.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--radius-md'))).toBe('12px');

  // Restoring the first version publishes it as a new one.
  const first = page.locator('#history li', {hasText: 'Versão 1'});
  await first.getByRole('button', {name: 'Restaurar'}).click();
  await first.getByRole('button', {name: /Confirmar/}).click();
  await expect(page.locator('#state')).toContainText('Publicado (versão 4)');
  await reopen(shop);
  expect(await css(shop, '--primary-action')).toBe('#713453');

  // Logging out, or opening the login again, never keeps the shop's identity.
  await page.goto('/painel');
  await openMenu(page);
  await page.locator('#nav-logout').click();
  await expect(page.locator('#login')).toBeVisible();
  expect(await nonInstitutional(page)).toBe('0||');
  // The panel is put away behind the sign-in, and both carry the platform's mark.
  await expect(page.locator('#brand img[alt="Crie do Seu Jeito"]')).toHaveCount(1);
  await expect(page.locator('#login .showcase img.logo')).toBeVisible();
  await expect(page.locator('#assinatura')).toBeHidden();
  await page.reload();
  await expect(page.locator('#login')).toBeVisible();
  expect(await nonInstitutional(page)).toBe('0||');
  await page.goto('/painel/aparencia'); // an old link to a shop screen, without a session, ends at the login
  await expect(page).toHaveURL(/\/painel$/);
  expect(await nonInstitutional(page)).toBe('0||');
});

test('a link that does not open shows no identity at all', async ({page}) => {
  await page.goto('/ninguem/a#token-que-nao-existe');
  await expect(page.locator('#shop')).toContainText(/Link indisponível|Não foi possível abrir/);
  expect(await nonInstitutional(page)).toBe('0||');
  await expect(page.locator('#shop-logo')).toBeHidden();
});
