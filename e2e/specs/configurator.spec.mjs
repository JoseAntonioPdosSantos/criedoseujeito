import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';
import {openMenu} from './menu-helper.mjs';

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
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const image = name => ({name, mimeType: 'image/png', buffer: Buffer.from(PNG, 'base64')});
const radio = (page, name) => page.getByRole('radio', {name});
const box = (page, name) => page.getByRole('checkbox', {name});
const step = (page, name) => page.locator('#steps').getByRole('button', {name});
const price = page => page.locator('#price-value');

// Weight and tiers are chosen apart: the stepper moves in half kilos.
async function size(page, grams, tiers) {
  await radio(page, tiers === 1 ? /^1 andar/ : new RegExp(`^${tiers} andares`)).check();
  const want = `${(grams / 1000).toLocaleString('pt-BR')} kg`;
  const grams_ = async () => {
    const text = await page.locator('#weight').textContent();
    return /\d/.test(text) ? Math.round(parseFloat(text.replace(',', '.')) * 1000) : 0;
  };
  for (let i = 0; i < 30 && (await grams_()) !== grams; i++) await page.locator((await grams_()) > grams ? '#weight-less' : '#weight-more').click();
  await expect(page.locator('#weight')).toHaveText(want);
}

async function oneTier(page) {
  await size(page, 1500, 1);
  await radio(page, 'Redondo').check();
  await step(page, /Montagem/).click();
  await radio(page, /Chocolate/).check();
  await step(page, /Montagem/).click();
  await box(page, /Brigadeiro/).check();
  await step(page, /Montagem/).click();
  await radio(page, /Chantilly/).check();
  await step(page, /Montagem/).click();
  await radio(page, /Liso/).check();
}

test('starts with nothing chosen and removes the token from the address', async ({page}) => {
  await open(page);
  expect(page.url()).not.toContain('#');
  await expect(page.locator('#panel fieldset:not(.mini) input:checked')).toHaveCount(0);
  await expect(price(page)).toHaveText('Escolha o tamanho para começar');
  await step(page, /Data/).click();
  await expect(radio(page, 'Vou retirar')).toBeChecked();
  await expect(page.locator('#panel input:checked')).toHaveCount(1);
});

test('guides the weight by the number of guests', async ({page}) => {
  await open(page);
  // folded until the customer wants it
  await expect(page.locator('#guests')).toBeHidden();
  await page.locator('#helper > summary').click();
  await expect(page.locator('#guests')).toBeVisible();
  const result = page.locator('#helper-result');
  await expect(result).toContainText('Informe o número de pessoas');
  await page.locator('#guests').fill('4');
  await expect(result).toContainText('O menor bolo desta confeitaria é de 1 kg');
  await page.locator('#guests').fill('10');
  await expect(result).toContainText('10 pessoas × 100 g = 1 kg de bolo pronto');
  await expect(result).toContainText('Sugestão: 1 kg');
  await expect(page.locator('#plates .plate')).toHaveCount(10);
  await page.locator('#quick-30').click();
  await expect(page.locator('#guests')).toHaveValue('30');
  await expect(result).toContainText('Sugestão: 3 kg');
  // other sweets on the table, children and a smaller slice move the portion
  await page.locator('#adjust summary').click();
  await page.getByText('Só o bolo').click();
  await expect(result).toContainText('30 pessoas × 150 g = 4,5 kg');
  await page.getByText('A maioria são crianças').click();
  await expect(result).toContainText('× 120 g');
  await expect(result).toContainText('Sugestão: 4 kg');
  await page.getByText('Mesa farta').click();
  await page.getByText('Pequena').click();
  await expect(result).toContainText('× 38 g');
  await expect(result).toContainText('Sugestão: 1,5 kg');
  // nothing is chosen until the customer says so
  await expect(page.locator('#weight')).toHaveText('Escolha');
  await page.locator('#guests-more').click();
  await expect(page.locator('#guests')).toHaveValue('31');
  await page.getByText('Só o bolo').click();
  await page.getByText('Generosa').click();
  await page.locator('#quick-80').click();
  await expect(result).toContainText('Passa do maior bolo');
  await expect(page.locator('#use-size')).toHaveText('Usar 6 kg');
  await page.locator('#guests').fill('30');
  await page.getByText('Bolo e docinhos').click();
  await page.locator('label.option', {hasText: /^Normal/}).click();
  await page.getByText('A maioria são crianças').click();
  await page.locator('#use-size').click();
  await expect(page.locator('#weight')).toHaveText('3 kg');
  await expect(radio(page, /^1 andar/)).toBeChecked();
  await expect(radio(page, 'Redondo')).toBeChecked();
  await expect(page.locator('#weight-hint')).toContainText('3 kg serve cerca de 30 pessoas');
  await expect(page.locator('#weight-hint')).toContainText('o que a calculadora sugeriu');
  await expect(page.locator('#use-size')).toBeDisabled();
  await page.reload();
  await expect(page.locator('#guests')).toHaveValue('30');
  await expect(page.locator('#weight')).toHaveText('3 kg');
  const results = await new AxeBuilder({page}).analyze();
  expect(results.violations.map(v => v.id)).toEqual([]);
});

test('weight and tiers are chosen apart, inside the shop limits', async ({page}) => {
  await open(page);
  await expect(page.locator('#weight')).toHaveText('Escolha');
  await expect(page.locator('#weight-less')).toBeDisabled();
  await page.locator('#weight-more').click();
  await expect(page.locator('#weight')).toHaveText('1 kg');
  await expect(page.locator('#weight-less')).toBeDisabled();
  await page.locator('#weight-more').click();
  await expect(page.locator('#weight')).toHaveText('1,5 kg');
  await page.locator('#weight-less').click();
  await expect(page.locator('#weight')).toHaveText('1 kg');
  // a bigger number of tiers needs a minimum weight: the weight follows, with a notice
  await radio(page, /^2 andares/).check();
  await expect(page.locator('#weight')).toHaveText('2,5 kg');
  await expect(page.getByText('Para 2 andares o mínimo é 2,5 kg')).toBeVisible();
  await expect(page.locator('#weight-less')).toBeDisabled();
  await radio(page, /^1 andar/).check();
  await expect(page.locator('#weight-less')).toBeEnabled();
  // the same 1 tier cake can be heavy: kilos do not decide the tiers
  for (let i = 0; i < 20; i++) if (await page.locator('#weight-more').isEnabled()) await page.locator('#weight-more').click();
  await expect(page.locator('#weight')).toHaveText('6 kg');
  await expect(radio(page, /^1 andar/)).toBeChecked();
  await expect(page.locator('#weight-more')).toBeDisabled();
  await radio(page, 'Redondo').check();
  await expect(price(page)).toContainText('Faltam');
});

test('prices the cake from the server and keeps the choices after reload', async ({page}) => {
  await open(page);
  await size(page, 1500, 1);
  await expect(radio(page, 'Redondo')).toBeChecked();
  await radio(page, 'Quadrado').check();
  await expect(radio(page, 'Quadrado')).toBeChecked();
  await size(page, 3500, 2);
  await expect(radio(page, 'Quadrado')).toBeChecked();
  await size(page, 1500, 1);
  await radio(page, 'Redondo').check();
  await oneTier(page);
  await expect(price(page)).toContainText('127,50');
  await page.reload();
  await expect(price(page)).toContainText('127,50');
  await step(page, /Montagem/).click();
  await expect(radio(page, /Chantilly/)).toBeChecked();
});

test('two tiers keep their own flavours', async ({page}) => {
  await open(page);
  await size(page, 3500, 2);
  await radio(page, 'Quadrado').check();
  await step(page, /Montagem/).click();
  await radio(page, /Chocolate/).check();
  await radio(page, /De cima/).check();
  await expect(page.locator('#panel input[name=sponge]:checked')).toHaveCount(0);
  await radio(page, /Red velvet/).check();
  await step(page, /Montagem/).click();
  await expect(page.getByRole('radio', {name: /De cima/})).toBeChecked();
  await box(page, /Morango/).check();
  await radio(page, /De baixo/).check();
  await box(page, /Brigadeiro/).check();
  await step(page, /Montagem/).click();
  await expect(radio(page, /Chocolate/)).toBeChecked();
  await expect(page.locator('#viewport')).toHaveAttribute('aria-label', /Andar 1: massa Chocolate.*Andar 2: massa Red velvet, recheio Morango/);
});

test('limits fillings and explains why', async ({page}) => {
  await open(page);
  await size(page, 1500, 1);
  await step(page, /Montagem/).click();
  await box(page, /Brigadeiro/).check();
  await box(page, /Morango/).check();
  await expect(box(page, /Ninho/)).toBeDisabled();
  await expect(page.getByText('Máximo de 2: desmarque')).toBeVisible();
});

test('the optional colour can be taken off', async ({page}) => {
  await open(page);
  await size(page, 1500, 1);
  await step(page, /Montagem/).click();
  await radio(page, 'Rosa').check();
  await page.getByRole('button', {name: 'Tirar a cor'}).click();
  await expect(page.locator('#panel input[name=color]:checked')).toHaveCount(0);
});

test('never shows the allergens of another cake when the price fails', async ({page}) => {
  await open(page);
  await oneTier(page);
  await step(page, /Revisão/).click();
  await expect(page.locator('#quote')).toContainText('ALÉRGICOS: CONTÉM LEITE.');
  await expect(page.locator('#quote')).toContainText('ALÉRGICOS: PODE CONTER CASTANHAS E NOZES.');
  await expect(page.locator('#quote .allergen-warning')).toBeVisible();
  await page.route('**/price-preview', route => route.abort());
  await step(page, /Data/).click();
  await radio(page, /Centro/).check();
  await step(page, /Revisão/).click();
  await expect(price(page)).toHaveText('Preço indisponível');
  await expect(page.locator('#quote')).toContainText('Não foi possível confirmar os alergênicos');
  await expect(page.locator('#quote')).not.toContainText('CONTÉM');
  await page.getByRole('button', {name: 'Alergênicos'}).click();
  await expect(page.locator('#sheet')).not.toContainText('CONTÉM');
  await page.locator('#sheet').getByRole('button', {name: 'Fechar'}).click();
  await page.unroute('**/price-preview');
  await page.getByRole('button', {name: 'Tentar de novo'}).click();
  await expect(page.locator('#quote')).toContainText('ALÉRGICOS: CONTÉM LEITE.');
});

test('reloads when the shop publishes again and refuses an old choice', async ({page}) => {
  await open(page);
  await size(page, 1500, 1);
  await page.route('**/price-preview', route => route.fulfill({status: 422, contentType: 'application/json', body: '{"code":"INVALID_CHOICE"}'}), {times: 1});
  await page.route('**/public/catalog', async route => {
    const response = await route.fetch(), body = await response.json();
    await route.fulfill({response, json: {...body, version: body.version + 1}});
  }, {times: 1});
  const reloaded = page.waitForEvent('load');
  await radio(page, 'Quadrado').check();
  await reloaded;
});

test('a draft with unknown choices is cleaned, and kept per shop', async ({page}) => {
  await open(page);
  await oneTier(page);
  await page.evaluate(() => {
    const draft = JSON.parse(sessionStorage.getItem('cake.v8:tela:bolo-confeitado'));
    draft.config.answers = draft.config.answers.map(a => a.attr === 'tamanho' || a.attr === 'formato' ? a : {...a, options: [{id: 'x'}]});
    sessionStorage.setItem('cake.v8:tela:bolo-confeitado', JSON.stringify(draft));
  });
  await page.reload();
  await expect(price(page)).toContainText('Faltam');
});

async function chooseDate(page) {
  await step(page, /Data/).click();
  await page.locator('.day input:enabled').first().check();
  await radio(page, '09:00 às 12:00').check();
}

test('sends an order once and shows it afterwards', async ({page}) => {
  await open(page);
  await oneTier(page);
  await step(page, /Revisão/).click();
  await expect(page.getByRole('button', {name: 'Continuar'})).toBeHidden();
  await page.getByRole('button', {name: 'Enviar pedido'}).click();
  await expect(page.locator('#trouble')).toContainText('a data e o horário');
  await chooseDate(page);
  await step(page, /Revisão/).click();
  await expect(price(page)).toContainText('127,50');
  await page.getByLabel('Seu nome').fill('Cliente Teste');
  await page.getByLabel('Frase no bolo (opcional)').fill('Parabéns');
  // Reference photos: a file that is not a picture is explained, a picture can be taken back.
  await page.setInputFiles('#photo-input', [{name: 'nota.txt', mimeType: 'text/plain', buffer: Buffer.from('olá')}]);
  await expect(page.locator('.photos-field .warning')).toContainText('Não foi possível usar esta foto');
  await page.setInputFiles('#photo-input', [image('a.png'), image('b.png')]);
  await expect(page.locator('.thumbs img')).toHaveCount(2);
  await page.getByRole('button', {name: 'Remover foto 2'}).click();
  await expect(page.locator('.thumbs img')).toHaveCount(1);
  await page.getByRole('checkbox', {name: /Li o resumo/}).check();
  const {violations} = await new AxeBuilder({page}).analyze();
  expect(violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id)).toEqual([]);

  // The answer is lost on the way: sending again must not make a second order.
  const keys = [];
  await page.route('**/public/orders', async route => {
    keys.push(route.request().headers()['idempotency-key']);
    await route.fetch();
    await route.abort();
  }, {times: 1});
  await page.getByRole('button', {name: 'Enviar pedido'}).click();
  await expect(page.locator('#trouble')).toContainText('não será duplicado');
  await page.getByRole('button', {name: 'Enviar pedido'}).click();
  await expect(page.getByRole('heading', {name: 'Pedido enviado com sucesso!'})).toBeVisible();
  await expect(page.getByText('Ainda não está confirmado')).toBeVisible();
  // The page goes to the top, so the message and the number are in view without scrolling.
  await expect(page.locator('.protocol')).toBeInViewport({ratio: 1});
  await expect(page.getByRole('heading', {name: 'Pedido enviado com sucesso!'})).toBeInViewport({ratio: 1});
  expect(await page.evaluate(() => scrollY)).toBe(0);
  const protocol = await page.locator('.protocol').textContent();

  await page.reload();
  await page.getByText('Seus pedidos (1)').click();
  await expect(page.locator('.orders')).toContainText(protocol);
  await expect(page.locator('.orders')).toContainText('aguardando a confeitaria');
  // Nothing personal stays in the browser.
  const kept = await page.evaluate(() => JSON.stringify([{...sessionStorage}, {...localStorage}]));
  expect(kept).not.toMatch(/Cliente Teste|Parabéns/);
});

test('screenshots of the new steps', async ({page}) => {
  test.skip(!process.env.SHOTS);
  await open(page);
  await oneTier(page);
  await chooseDate(page);
  await page.screenshot({path: `${process.env.SHOTS}/data.png`, fullPage: true});
  await page.setViewportSize({width: 320, height: 568});
  await page.screenshot({path: `${process.env.SHOTS}/data-320.png`});
  await page.setViewportSize({width: 390, height: 844});
  await step(page, /Revisão/).click();
  await expect(price(page)).toContainText('127,50');
  await page.screenshot({path: `${process.env.SHOTS}/revisao.png`, fullPage: true});
  await page.setViewportSize({width: 320, height: 568});
  await page.screenshot({path: `${process.env.SHOTS}/revisao-320.png`});
});

test('the shop sees the order, confirms it and keeps its agenda', async ({page}) => {
  await page.goto('/painel');
  await page.getByLabel('E-mail').fill('tela@exemplo.test');
  await page.getByLabel('Senha', {exact: true}).fill('senha-de-teste-e2e');
  await page.getByRole('button', {name: 'Entrar'}).click();
  await openMenu(page);
  await page.getByRole('link', {name: 'Pedidos', exact: true}).click();
  const order = page.locator('fieldset.order').first();
  await expect(order).toContainText('Aguardando sua resposta');
  await expect(order).toContainText('Frase no bolo: Parabéns');
  const photo = order.getByRole('img', {name: /Foto de referência 1/});
  await expect(photo).toBeVisible();
  expect(await photo.evaluate(img => img.complete && img.naturalWidth)).toBeGreaterThan(0);
  await expect(order).toContainText('Contém: leite');
  await order.getByRole('button', {name: 'Confirmar'}).click();
  await expect(page.locator('#orders')).toContainText('Confirmado');
  // No WhatsApp is connected here, so the message is offered by hand.
  await expect(page.getByRole('link', {name: 'enviar à mão'})).toHaveAttribute('href', /^https:\/\/wa\.me\/5581900000001\?text=/);
  // Erasing a customer's data asks twice, and waits while their order is in progress.
  const person = page.locator('.customer').first();
  await person.getByRole('button', {name: 'Apagar dados'}).click();
  await person.getByRole('button', {name: /Tocar de novo/}).click();
  await expect(page.locator('#message')).toContainText('pedido em andamento');
  await expect(person).toContainText('Cliente Teste');
  await openMenu(page);
  await page.getByRole('link', {name: 'Agenda', exact: true}).click();
  await page.getByLabel('Data a fechar').fill('2030-12-24');
  await page.getByRole('button', {name: 'Fechar data'}).click();
  await page.getByRole('button', {name: 'Salvar agenda'}).click();
  await expect(page.locator('#message')).toHaveText('Agenda salva.');
  await expect(page.getByRole('button', {name: 'Reabrir 24/12/2030'})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/painel.png`, fullPage: true});
});

test('explains why it cannot send when the shop has no agenda yet', async ({page}) => {
  await page.route('**/public/availability', route => route.fulfill({json: {open: false, days: [], windows: []}}));
  await open(page);
  await oneTier(page);
  await step(page, /Revisão/).click();
  await expect(price(page)).toContainText('127,50');
  await expect(page.getByText('ainda não recebe pedidos por aqui')).toBeVisible();
  await page.getByRole('button', {name: 'Enviar pedido'}).click();
  await expect(page.locator('#trouble')).toContainText('ainda não abriu a agenda');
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
  await step(page, /Tamanho/).click();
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
  for (const name of [/Data/, /Tamanho/, /Montagem/, /Decoração/, /Revisão/]) {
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
    for (const name of [/Data/, /Montagem/, /Revisão/]) {
      await step(page, name).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${width}px`).toBeLessThanOrEqual(width);
    }
  }
});
