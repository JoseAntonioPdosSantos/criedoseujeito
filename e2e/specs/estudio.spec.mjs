// "Ver como cliente" uses the whole working area of the panel, at every width,
// and the customer's page answers to the width of the screen it is given.
import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const shots = process.env.SHOTS;
const shot = async (target, name, options) => { if (shots) await target.screenshot({path: `${shots}/${name}.png`, ...options}); };
const serious = async page => (await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact))
  .map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(', ')}`);
const sideways = frame => frame.evaluate(() => document.documentElement.scrollWidth - innerWidth);

// A shop of its own, created empty by run.sh.
async function enter(page) {
  await page.goto('/painel');
  await page.getByLabel('E-mail').fill('estudio@exemplo.test');
  await page.getByLabel('Senha', {exact: true}).fill('senha-de-teste-e2e');
  await page.getByRole('button', {name: 'Entrar'}).click();
  await expect(page.locator('#panel')).toBeVisible();
  await page.evaluate(async () => {
    const keys = ['bolo-confeitado', 'bolo-caseiro'];
    for (const key of keys) await fetch(`/api/v1/shop/library/${key}/add`, {method: 'POST'});
    const {draft} = await (await fetch('/api/v1/shop/catalog')).json();
    for (const t of draft.document.productTypes) {
      if (!keys.includes(t.id)) continue;
      t.active = true;
      // Made-up prices, so the estimate shows.
      t.baseCents ??= 6000;
      for (const o of t.attributes.flatMap(a => a.options ?? [])) if (o.charge !== 'on_request') o.priceCents ??= 500;
    }
    await fetch('/api/v1/shop/catalog', {method: 'PUT', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({revision: draft.revision, document: draft.document})});
  });
}

// The page inside a frame of the simulator.
const inside = async (page, selector) => (await page.locator(selector).elementHandle()).contentFrame();
const widthInside = async (page, selector = '#screen') => (await inside(page, selector)).evaluate(() => innerWidth);

test('the simulator fills the working area and shows each screen size', async ({page}) => {
  test.setTimeout(150_000);
  const problems = [];
  page.on('pageerror', e => problems.push(e.message));
  await page.setViewportSize({width: 1920, height: 1080});
  await enter(page);
  await page.goto('/painel/simulador');
  const main = page.frameLocator('#screen'), side = page.frameLocator('#screen-side');

  // A large monitor opens comparing: the computer on the left, the phone on the right.
  await expect(page.getByRole('radio', {name: 'Comparar'})).toBeChecked();
  await expect(main.locator('#product-bolo-confeitado')).toBeVisible();
  await expect(side.locator('#product-bolo-confeitado')).toBeVisible();
  expect(await widthInside(page)).toBeGreaterThanOrEqual(1440);
  expect(await widthInside(page, '#screen-side')).toBe(390);
  await shot(page, 'painel-1920-comparar');

  // Switching the screen keeps the page and what was chosen in it.
  await page.getByRole('radio', {name: 'Celular'}).check();
  await expect.poll(() => widthInside(page)).toBe(390);
  await main.locator('#product-bolo-confeitado').click();
  await main.getByRole('radio', {name: 'Redondo'}).check();
  await page.getByRole('radio', {name: 'Tablet'}).check();
  await expect.poll(() => widthInside(page)).toBe(768);
  await expect(main.getByRole('radio', {name: 'Redondo'})).toBeChecked();
  await shot(page, 'painel-1920-tablet');
  await page.getByRole('button', {name: 'Girar tela'}).click();
  await expect.poll(() => widthInside(page)).toBe(1024);
  await page.getByRole('button', {name: 'Tamanho padrão'}).click();
  await expect.poll(() => widthInside(page)).toBe(768);
  await page.getByLabel('Largura da tela, em pixels').fill('500');
  await page.getByLabel('Largura da tela, em pixels').press('Enter');
  await expect.poll(() => widthInside(page)).toBe(500);
  await page.getByRole('button', {name: 'Tamanho padrão'}).click();

  // Zoom only changes the presentation; fit goes back to the room.
  const shown = () => page.locator('#zoom').textContent().then(parseFloat);
  const fitted = await shown();
  await page.getByRole('button', {name: 'Aumentar o zoom'}).click();
  expect(await shown()).toBeGreaterThan(fitted);
  expect(await widthInside(page)).toBe(768);
  // Zoomed in, the screen is scrolled: it has to be reachable from the keyboard.
  const stage = page.locator('#pane-main .stage');
  for (let i = 0; i < 6; i++) await page.getByRole('button', {name: 'Aumentar o zoom'}).click();
  expect(await stage.evaluate(s => s.scrollWidth > s.clientWidth || s.scrollHeight > s.clientHeight)).toBe(true);
  expect(await serious(page)).toEqual([]);
  await page.getByRole('button', {name: 'Ajustar à área'}).click();
  expect(await shown()).toBe(fitted);

  // Compare again: the phone starts with what was chosen.
  await page.getByRole('radio', {name: 'Comparar'}).check();
  await expect(side.locator('#home, #app').first()).toBeAttached();
  await expect.poll(() => widthInside(page, '#screen-side')).toBe(390);
  await side.locator('#product-bolo-confeitado').click();
  await expect(side.getByRole('radio', {name: 'Redondo'})).toBeChecked();
  await page.getByRole('slider', {name: /Espaço do celular/}).fill('40');
  await shot(page, 'painel-1920-comparar-montando');

  // Nothing sticks out, and on wide screens the workspace ends inside the window.
  const sizes = [[2560, 1440], [1920, 1080], [1440, 900], [1280, 768], [1024, 600], [768, 1024], [390, 844]];
  for (const closed of [false, true]) {
    for (const [width, height] of sizes) {
      await page.setViewportSize({width, height});
      const toggle = page.locator('#nav-toggle');
      if ((await toggle.getAttribute('aria-pressed')) !== String(closed)) await toggle.click();
      const label = `${width}x${height}${closed ? ' menu recolhido' : ''}`;
      // The screen is laid out again after the room changes: wait for that, not for a length of time.
      await expect.poll(() => page.evaluate(() => {
        const box = document.getElementById('workspace').getBoundingClientRect(), device = document.querySelector('#pane-main .device').getBoundingClientRect();
        return device.left >= box.left - 1 && device.right <= box.right + 1;
      }), label).toBe(true);
      expect(await sideways(page.mainFrame()), label).toBeLessThanOrEqual(0);
      const box = await page.locator('#workspace').boundingBox();
      if (width >= 1024) expect(box.y + box.height, label).toBeLessThanOrEqual(height + 1);
      expect(box.width, label).toBeGreaterThan((width >= 1024 && !closed ? width - 230 : width) - 40);
      const device = await page.locator('#pane-main .device').boundingBox();
      expect(device.x, label).toBeGreaterThanOrEqual(box.x - 1);
      expect(device.x + device.width, label).toBeLessThanOrEqual(box.x + box.width + 1);
      await shot(page, `painel-${width}${closed ? '-recolhido' : ''}`);
    }
  }
  // Narrow: one screen at a time, and the other tools behind a button.
  await expect(page.getByRole('radio', {name: 'Comparar'})).toBeDisabled();
  await expect(page.locator('#pane-side')).toBeHidden();
  await expect(page.getByRole('button', {name: 'Girar tela'})).toBeHidden();
  await page.getByRole('button', {name: 'Ajustes'}).click();
  await expect(page.getByRole('button', {name: 'Girar tela'})).toBeVisible();
  expect(await sideways(page.mainFrame())).toBeLessThanOrEqual(0);

  await page.setViewportSize({width: 1440, height: 900});
  await page.locator('#nav-toggle').click(); // back to the menu on screen
  await page.getByRole('button', {name: 'Tela cheia'}).click();
  await expect(page.getByRole('button', {name: 'Sair da tela cheia'})).toBeVisible();
  await page.getByRole('button', {name: 'Sair da tela cheia'}).click();
  expect(await serious(page)).toEqual([]);

  // Nothing sent from the preview becomes an order: a broken one is refused as
  // any customer's would be.
  const screen = await inside(page, '#screen');
  const refused = await screen.evaluate(async () => {
    const res = await fetch('/api/v1/public/orders', {method: 'POST', headers: {'Content-Type': 'application/json',
      'Idempotency-Key': 'previa-envio-000001'}, body: '{}'});
    return res.status;
  });
  expect(refused).toBe(422);
  const orders = await page.evaluate(async () => (await fetch('/api/v1/shop/orders')).json());
  expect(orders.orders ?? []).toEqual([]);
  expect(problems).toEqual([]);
});

test('the customer page on phones, tablets and computers, in two identities', async ({page}) => {
  test.setTimeout(150_000);
  const problems = [];
  page.on('pageerror', e => problems.push(e.message));
  await page.setViewportSize({width: 1280, height: 900});
  await enter(page);
  const url = await page.evaluate(async () => {
    const u = new URL((await (await fetch('/api/v1/shop/preview', {method: 'POST'})).json()).url);
    return u.pathname + u.hash;
  });

  await page.setViewportSize({width: 390, height: 844});
  await page.goto(url);
  await expect(page.locator('.greeting')).toContainText('Olá, Prévia!');
  await page.locator('#product-bolo-confeitado').click();
  await expect(page.locator('.greeting')).toContainText('Monte o bolo do seu jeito.');
  await expect(page.locator('#viewport')).toHaveAttribute('data-ready', '3d');
  await page.getByRole('radio', {name: /^Médio/}).check();
  await page.locator('#steps').getByRole('button', {name: /Montagem/}).click();

  // One category for each question on the step; all of them stay on the page.
  const cats = page.getByRole('navigation', {name: 'Categorias'}).getByRole('button');
  const questions = page.locator('#panel [data-question]');
  expect(await cats.count()).toBeGreaterThan(1);
  await expect(questions).toHaveCount(await cats.count());
  await expect(cats.first()).toHaveAttribute('aria-current', 'true');
  await cats.last().click();
  await expect(cats.last()).toHaveAttribute('aria-current', 'true');
  await expect(questions.last()).toBeInViewport();
  await cats.first().click();
  await questions.first().getByRole('radio').first().check();
  await expect(cats.first()).toContainText('(feito)');
  await questions.nth(1).locator('input').first().check();
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(900);

  for (const [width, height] of [[320, 568], [360, 800], [390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]]) {
    await page.setViewportSize({width, height});
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(500);
    expect(await sideways(page.mainFrame()), `${width}px`).toBeLessThanOrEqual(0);
    // The way on is always on screen.
    if (width < 900) await expect(page.locator('#next')).toBeInViewport({ratio: 1});
    await shot(page, `cliente-${width}`);
  }
  await page.setViewportSize({width: 390, height: 844});
  expect(await serious(page)).toEqual([]);

  // A product that is not built in steps, on a computer: drawing and questions side by side.
  await page.setViewportSize({width: 1440, height: 900});
  await page.locator('#to-menu').click();
  await shot(page, 'cliente-1440-menu');
  await page.locator('#product-bolo-caseiro').click();
  await expect(page.locator('.preview3d canvas')).toHaveAttribute('data-frames', /[1-9]/);
  const drawing = await page.locator('.preview3d').boundingBox(), field = await page.locator('#home-panel fieldset').first().boundingBox();
  expect(field.x).toBeGreaterThan(drawing.x + drawing.width);
  expect(await sideways(page.mainFrame())).toBeLessThanOrEqual(0);
  await shot(page, 'cliente-1440-caseiro');

  // Another identity: the same page in other colours.
  await page.goto('/painel/aparencia');
  await page.getByLabel('Nome da loja').fill('Casa de Bolos');
  await page.locator('#t-primary').fill('#14503C');
  await page.locator('#t-secondary').fill('#0F3D2E');
  await page.locator('#t-accent').fill('#C9A227');
  await page.locator('#t-background').fill('#F6FAF7');
  await page.locator('#save').click();
  await expect(page.locator('#message')).toContainText('Rascunho salvo');
  await page.locator('#publish').click();
  await expect(page.locator('#publish')).toContainText('Confirmar');
  await page.locator('#publish').click();
  await expect(page.locator('#message')).toContainText('Publicado');
  await page.goto('/painel/simulador');
  await shot(page, 'painel-tema-verde');
  await page.setViewportSize({width: 390, height: 844});
  await page.goto(url);
  await page.locator('#product-bolo-confeitado').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-ready', '3d');
  await page.locator('#steps').getByRole('button', {name: /Montagem/}).click();
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(900);
  await shot(page, 'cliente-390-tema-verde');
  expect(problems).toEqual([]);
});
