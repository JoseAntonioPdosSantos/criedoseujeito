import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';

// Presets (decision 0031): one product, several ready-made starting points. The customer begins
// from scratch or from a preset, in the same builder, and changes anything; the shop manages them in the panel.
const link = readFileSync(new URL('../.server/link-modelos.txt', import.meta.url), 'utf8').trim();
const base = 'http://127.0.0.1:8099/api/v1/shop';
const serious = async page => (await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact));

let problems;
test.beforeEach(async ({page}) => {
  problems = [];
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) problems.push(m.text()); });
  await page.addInitScript(() => localStorage.setItem('cake.renderer', 'svg'));
});
test.afterEach(() => expect(problems).toEqual([]));
test.describe.configure({mode: 'serial'});

async function owner(page) {
  await page.goto('/painel');
  const login = page.locator('#login-form');
  await login.getByLabel('E-mail').fill('modelos@exemplo.test');
  await login.getByLabel('Senha', {exact: true}).fill('senha-de-teste-e2e');
  await login.getByRole('button', {name: 'Entrar'}).click();
  await expect(page.locator('#panel')).toBeVisible();
}

test('the customer begins a pie from scratch or from a preset, and changes anything without touching the preset', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto(link);
  await page.locator('#product-torta').click();

  // Two ways to begin; the highlighted preset comes first, with the server's estimate.
  await expect(page.getByRole('heading', {name: 'Torta de limão'})).toBeVisible();
  await expect(page.locator('#from-scratch')).toBeVisible();
  const cards = page.locator('#presets .preset');
  await expect(cards).toHaveCount(2);
  await expect(cards.first()).toContainText('Torta de chocolate');
  await expect(cards.first()).toContainText('Estimativa: R$ 39,00'); // 35 + 4, the product's own prices
  await expect(cards.nth(1)).toContainText('Estimativa: R$ 35,00');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect(await serious(page)).toEqual([]);

  // A preset opens the same screen with the answers filled in, and the price follows them.
  await cards.first().click();
  await expect(page.getByRole('radio', {name: 'Chocolate'})).toBeChecked();
  await expect(page.locator('#line-total')).toContainText('39,00');
  await expect(page.locator('#add-line')).toBeEnabled();
  await page.getByRole('radio', {name: 'Tradicional'}).check(); // free to change anything
  await expect(page.locator('#line-total')).toContainText('35,00');

  // What was changed did not touch the preset: the next customer, or this one again, finds it as the shop left it.
  await page.reload();
  await page.locator('#product-torta').click();
  await expect(page.locator('#presets .preset').first()).toContainText('Estimativa: R$ 39,00');

  // From scratch: nothing chosen, nothing to add yet.
  await page.locator('#from-scratch').click();
  await expect(page.getByRole('radio', {name: 'Chocolate'})).not.toBeChecked();
  await expect(page.getByRole('radio', {name: 'Tradicional'})).not.toBeChecked();
  await expect(page.locator('#add-line')).toBeDisabled();
});

test('a cake with a drawing starts from a preset in the same builder, with the drawing and the price', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto(link);
  const product = page.locator('.product').filter({hasNotText: 'Torta'}).first();
  await product.click();
  await expect(page.locator('#from-scratch')).toBeVisible();
  const cards = page.locator('#presets .preset');
  await expect(cards).toHaveCount(2);
  await expect(cards.first()).toContainText('Modelo caprichado');
  expect(await serious(page)).toEqual([]);

  await cards.first().click();
  await expect(page.locator('#app')).toBeVisible();
  // The same builder: the drawing is there and the price was asked of the server with the preset's answers.
  await expect(page.locator('#stage, #cake, .stage').first()).toBeVisible();
  await expect(page.locator('#price')).not.toContainText('Calculando');
  await expect(page.locator('#price')).toContainText('R$');
  // The answers of the preset are checked in the step on screen.
  await expect(page.locator('#app input[type=radio]:checked').first()).toBeVisible();
});

// A solid PNG, written by hand so the test needs no image library.
import {deflateSync} from 'node:zlib';
function png(w, h) {
  const crc = buf => { let c, t = []; for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    let x = 0xffffffff; for (const v of buf) x = t[(x ^ v) & 255] ^ (x >>> 8); return (x ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const body = Buffer.concat([Buffer.from(type), data]);
    const c = Buffer.alloc(4); c.writeUInt32BE(crc(body)); return Buffer.concat([len, body, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  const row = Buffer.concat([Buffer.from([0]), Buffer.from(Array.from({length: w}, () => [200, 120, 130]).flat())]);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(Buffer.concat(Array.from({length: h}, () => row)))), chunk('IEND', Buffer.alloc(0))]);
}

test('the shop creates, duplicates, orders and turns off presets of a product, with photos, and publishes them', async ({page, browser}) => {
  await page.setViewportSize({width: 1280, height: 900});
  await owner(page);
  await page.goto('/painel/modelos-predefinidos?produto=torta');
  await expect(page.getByRole('heading', {name: 'Modelos de Torta de limão'})).toBeVisible();
  await expect(page.locator('#list .pre-card')).toHaveCount(2);
  expect(await serious(page)).toEqual([]);

  // A new preset: only the product's own options to choose from, with the server's estimate beside them.
  await page.getByRole('button', {name: 'Novo modelo'}).click();
  await expect(page.locator('#photos-hint')).toBeVisible(); // photos only after saving
  await page.getByLabel('Nome do modelo').fill('Torta de festa');
  await page.getByLabel('Descrição para o cliente').fill('Ótima para aniversários.');
  await page.getByRole('radio', {name: 'Chocolate'}).check();
  await expect(page.locator('#estimate')).toContainText('Estimativa: R$ 39,00');
  await page.getByLabel('Visível para o cliente').check();
  await page.getByRole('button', {name: 'Concluir modelo'}).click();
  await expect(page.locator('#message')).toContainText('Modelo salvo');

  // Photos: the main one and extras, in the same photo system (plan limit included).
  await page.locator('#ph-1 input[type=file]').setInputFiles({name: 'f.png', mimeType: 'image/png', buffer: png(300, 300)});
  await expect(page.locator('#message')).toContainText('Foto enviada');
  await page.locator('#ph-2 input[type=file]').setInputFiles({name: 'f2.png', mimeType: 'image/png', buffer: png(300, 300)});
  await expect(page.locator('#ph-2 img')).toBeVisible();
  await page.getByRole('button', {name: 'Concluir modelo'}).click();
  await expect(page.locator('#list .pre-card')).toHaveCount(3);

  // Duplicate (starts off, no photos copied), highlight, order.
  await page.getByRole('button', {name: 'Duplicar'}).last().click();
  await expect(page.locator('#list .pre-card')).toHaveCount(4);
  await expect(page.locator('#list .pre-card', {hasText: 'Torta de festa (cópia)'})).toContainText('Desligado');
  const festa = page.locator('#list .pre-card', {hasText: 'Ótima para aniversários.'}).first();
  await festa.getByRole('button', {name: 'Destacar'}).click();
  await expect(festa).toContainText('Destaque');
  await page.locator('#list .pre-card').last().getByRole('button', {name: /^Subir/}).click();
  await page.getByRole('button', {name: 'Salvar rascunho'}).click();
  await expect(page.locator('#message')).toContainText('Rascunho salvo');
  await page.reload();
  await expect(page.locator('#list .pre-card')).toHaveCount(4);

  // Delete the copy (two steps, on purpose).
  const copy = page.locator('#list .pre-card', {hasText: 'Torta de festa (cópia)'});
  await copy.getByRole('button', {name: 'Excluir'}).click();
  await copy.getByRole('button', {name: 'Confirmar exclusão'}).click();
  const saved = page.waitForResponse(r => r.url().endsWith('/catalog') && r.request().method() === 'PUT'); // the revision below is read only after the save
  await page.getByRole('button', {name: 'Salvar rascunho'}).click();
  expect((await saved).ok()).toBeTruthy();
  await expect(page.locator('#list .pre-card')).toHaveCount(3);

  // The draft is private: published, the customer sees the new preset, with its photo.
  const rev = (await (await page.request.get(`${base}/catalog`)).json()).draft.revision;
  expect((await page.request.post(`${base}/catalog/publish`, {data: {revision: rev}})).status()).toBe(200);
  const customer = await browser.newContext({viewport: {width: 390, height: 844}});
  const shop = await customer.newPage();
  await shop.goto(link);
  await shop.locator('#product-torta').click();
  const cards = shop.locator('#presets .preset');
  await expect(cards).toHaveCount(3);
  await expect(shop.locator('#presets .preset', {hasText: 'Torta de festa'})).toContainText('R$ 39,00');
  await expect(shop.locator('#presets .preset', {hasText: 'Torta de festa'}).locator('img.preset-photo')).toBeVisible();
  // Visible is not yet loaded: wait for the picture itself.
  await expect.poll(() => shop.evaluate(() => document.querySelector('img.preset-photo').naturalWidth)).toBeGreaterThan(0);
  await customer.close();
});

test('a preset that points at an option the shop turned off needs review and is not shown to customers', async ({page, browser}) => {
  await owner(page);
  const draft = (await (await page.request.get(`${base}/catalog`)).json()).draft;
  const torta = draft.document.productTypes.find(t => t.id === 'torta');
  torta.attributes.find(a => a.id === 'massa').options.find(o => o.id === 'chocolate').active = false;
  expect((await page.request.put(`${base}/catalog`, {data: {revision: draft.revision, document: draft.document}})).status()).toBe(200);

  await page.goto('/painel/modelos-predefinidos?produto=torta');
  const flagged = page.locator('#list .pre-card', {hasText: 'Torta de chocolate'});
  await expect(flagged).toContainText('Precisa de revisão');
  await expect(page.locator('#list .pre-card', {hasText: 'Torta clássica'})).not.toContainText('Precisa de revisão');
  expect(await serious(page)).toEqual([]);

  // Publishing is not blocked by it, and the customer does not see the broken preset, only the good ones.
  const rev = (await (await page.request.get(`${base}/catalog`)).json()).draft.revision;
  expect((await page.request.post(`${base}/catalog/publish`, {data: {revision: rev}})).status()).toBe(200);
  const customer = await browser.newContext({viewport: {width: 1280, height: 900}});
  const shop = await customer.newPage();
  await shop.goto(link);
  await shop.locator('#product-torta').click();
  await expect(shop.locator('#presets .preset', {hasText: 'Torta de chocolate'})).toHaveCount(0);
  await expect(shop.locator('#presets .preset', {hasText: 'Torta clássica'})).toHaveCount(1);
  expect(await serious(shop)).toEqual([]);
  await customer.close();
});
