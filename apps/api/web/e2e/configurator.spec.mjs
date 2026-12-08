import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';

const link = readFileSync(new URL('../.server/link.txt', import.meta.url), 'utf8').trim();
let problems;

test.beforeEach(async ({page}) => {
  problems = [];
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => {
    if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) problems.push(m.text());
  });
});
test.afterEach(() => expect(problems).toEqual([]));

// Most tests use the drawing, which needs no graphics card.
async function open(page, {renderer = 'svg'} = {}) {
  await page.addInitScript(kind => localStorage.setItem('cake.renderer', kind), renderer);
  await page.goto(link);
  await expect(page.getByRole('heading', {name: 'Tamanho e formato'})).toBeVisible();
}
const radio = (page, name) => page.getByRole('radio', {name});
const box = (page, name) => page.getByRole('checkbox', {name});
const step = (page, name) => page.locator('#steps').getByRole('button', {name});
const price = page => page.locator('#price-value');

async function oneTier(page) {
  await radio(page, /^1 andar/).check();
  await radio(page, 'Redondo').check();
  await step(page, /Sabores/).click();
  await radio(page, /Chocolate/).check();
  await box(page, /Brigadeiro/).check();
  await step(page, /Cobertura/).click();
  await radio(page, /Chantilly/).check();
  await radio(page, /Liso/).check();
}

test('starts with nothing chosen and removes the token from the address', async ({page}) => {
  await open(page);
  expect(page.url()).not.toContain('#');
  await expect(page.locator('#panel input:checked')).toHaveCount(0);
  await expect(price(page)).toHaveText('Escolha o tamanho para começar');
  await step(page, /Revisão/).click();
  await expect(radio(page, 'Vou retirar')).toBeChecked();
  await expect(page.locator('#panel input:checked')).toHaveCount(1);
});

test('prices the cake from the server and keeps the choices after reload', async ({page}) => {
  await open(page);
  await radio(page, /^1 andar/).check();
  await expect(price(page)).toHaveText('Agora escolha o formato');
  await oneTier(page);
  await expect(price(page)).toContainText('127,50');
  await page.reload();
  await expect(price(page)).toContainText('127,50');
  await expect(radio(page, /Chantilly/)).toBeChecked();
});

test('two tiers keep their own flavours', async ({page}) => {
  await open(page);
  await radio(page, /^2 andares/).check();
  await radio(page, 'Quadrado').check();
  await step(page, /Sabores/).click();
  await radio(page, /Chocolate/).check();
  await box(page, /Brigadeiro/).check();
  await radio(page, /De cima/).check();
  await expect(page.locator('#panel input[name=sponge]:checked')).toHaveCount(0);
  await radio(page, /Red velvet/).check();
  await box(page, /Morango/).check();
  await radio(page, /De baixo/).check();
  await expect(radio(page, /Chocolate/)).toBeChecked();
  await expect(page.locator('#viewport')).toHaveAttribute('aria-label', /Andar 1: massa Chocolate.*Andar 2: massa Red velvet, recheio Morango/);
});

test('limits fillings and explains why', async ({page}) => {
  await open(page);
  await radio(page, /^1 andar/).check();
  await step(page, /Sabores/).click();
  await box(page, /Brigadeiro/).check();
  await box(page, /Morango/).check();
  await expect(box(page, /Ninho/)).toBeDisabled();
  await expect(page.getByText('Máximo de 2 recheios')).toBeVisible();
});

test('the optional colour can be taken off', async ({page}) => {
  await open(page);
  await step(page, /Cobertura/).click();
  await radio(page, 'Rosa').check();
  await page.getByRole('button', {name: 'Tirar a cor'}).click();
  await expect(page.locator('#panel input[name=color]:checked')).toHaveCount(0);
});

test('never shows the allergens of another cake when the price fails', async ({page}) => {
  await open(page);
  await oneTier(page);
  await step(page, /Revisão/).click();
  await expect(page.locator('#quote')).toContainText('Contém: leite.');
  await page.route('**/price-preview', route => route.abort());
  await radio(page, /Centro/).check();
  await expect(price(page)).toHaveText('Preço indisponível');
  await expect(page.locator('#quote')).toContainText('Não foi possível confirmar os alergênicos');
  await expect(page.locator('#quote')).not.toContainText('Contém:');
  await page.getByRole('button', {name: 'Alergênicos'}).click();
  await expect(page.locator('#sheet')).not.toContainText('Contém:');
  await page.locator('#sheet').getByRole('button', {name: 'Fechar'}).click();
  await page.unroute('**/price-preview');
  await page.getByRole('button', {name: 'Tentar de novo'}).click();
  await expect(page.locator('#quote')).toContainText('Contém: leite.');
});

test('reloads when the shop publishes again and refuses an old choice', async ({page}) => {
  await open(page);
  await radio(page, /^1 andar/).check();
  await page.route('**/price-preview', route => route.fulfill({status: 422, contentType: 'application/json', body: '{"code":"INVALID_CHOICE"}'}), {times: 1});
  await page.route('**/public/catalog', async route => {
    const response = await route.fetch(), body = await response.json();
    await route.fulfill({response, json: {...body, version: body.version + 1}});
  }, {times: 1});
  const reloaded = page.waitForEvent('load');
  await radio(page, 'Redondo').check();
  await reloaded;
});

test('a draft with unknown choices is cleaned, and kept per shop', async ({page}) => {
  await open(page);
  await oneTier(page);
  await page.evaluate(() => {
    const draft = JSON.parse(sessionStorage.getItem('cake.v3:tela'));
    Object.assign(draft, {frostingId: 'x', decorations: [{id: 'x', quantity: 9}], tiers: [{spongeId: 'x', fillingIds: ['x']}]});
    sessionStorage.setItem('cake.v3:tela', JSON.stringify(draft));
  });
  await page.reload();
  await expect(price(page)).toContainText('Faltam');
});

test('shows a dead link as such', async ({page}) => {
  await page.goto('/tela/a#nao-existe');
  await expect(page.getByRole('heading', {name: 'Link indisponível'})).toBeVisible();
});

test('the drawing has the three views', async ({page}) => {
  await open(page);
  await oneTier(page);
  const markup = () => page.locator('#cake').innerHTML();
  const seen = new Set();
  for (const view of ['Inteiro', 'Corte', 'Camadas']) {
    await radio(page, view).check();
    const svg = await markup();
    expect(svg).not.toMatch(/NaN|undefined|Infinity/);
    seen.add(svg);
  }
  expect(seen.size).toBe(3);
});

test('3D loads under the content policy, draws on demand and can be left', async ({page}) => {
  await page.goto(link);
  await expect(page.locator('#viewport')).toHaveAttribute('data-ready', '3d', {timeout: 30_000});
  await oneTier(page);
  for (const view of ['Corte', 'Camadas', 'Inteiro']) await radio(page, view).check();
  await page.getByRole('button', {name: 'Girar para a direita'}).click();
  const frames = () => page.locator('#viewport canvas').getAttribute('data-frames').then(Number);
  await page.waitForTimeout(1500);
  const before = await frames();
  await page.waitForTimeout(800);
  expect(await frames()).toBe(before); // nothing moves, nothing is drawn
  await page.getByRole('button', {name: 'Ampliar'}).click();
  await expect(page.locator('#viewer canvas')).toBeVisible();
  await page.getByRole('button', {name: 'Aproximar'}).click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#preview canvas')).toBeVisible();
  await page.getByRole('button', {name: 'Vista em 3D'}).click();
  await expect(page.locator('#cake')).toBeVisible();
  await expect(price(page)).toContainText('127,50');
});

test('falls back to the drawing when the 3D context is lost', async ({page}) => {
  await page.goto(link);
  await expect(page.locator('#viewport')).toHaveAttribute('data-ready', '3d', {timeout: 30_000});
  await page.locator('#viewport canvas').evaluate(c => c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
  await expect(page.locator('#viewport')).toHaveAttribute('data-renderer', 'svg');
  await expect(page.getByRole('button', {name: 'Vista em 3D'})).toBeHidden();
});

test('works without WebGL', async ({page}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      return type.startsWith('webgl') ? null : original.call(this, type, ...rest);
    };
  });
  await open(page, {renderer: '3d'});
  await oneTier(page);
  await expect(price(page)).toContainText('127,50');
  await expect(page.locator('#cake')).toBeVisible();
});

test('has no serious accessibility violations in any step', async ({page}) => {
  await open(page);
  await oneTier(page);
  for (const name of [/Tamanho/, /Sabores/, /Cobertura/, /Decoração/, /Revisão/]) {
    await step(page, name).click();
    await expect(price(page)).toContainText('127,50');
    const {violations} = await new AxeBuilder({page}).analyze();
    expect(violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => `${v.id}: ${v.nodes[0].target}`)).toEqual([]);
  }
});

test('fits narrow and wide screens', async ({page}) => {
  await open(page);
  await oneTier(page);
  for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [1440, 900], [844, 390]]) {
    await page.setViewportSize({width, height});
    for (const name of [/Sabores/, /Revisão/]) {
      await step(page, name).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${width}px`).toBeLessThanOrEqual(width);
    }
  }
});
