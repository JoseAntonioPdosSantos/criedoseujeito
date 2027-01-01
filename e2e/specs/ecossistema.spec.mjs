// The whole way across the ecosystem: two shops of different brands and one customer of both. From the shop page to
// the builder, the order, the shop accepting it, the customer's own space, and a shop that stops taking orders.
// Everything is made up, in the database the suite drops at the end.
import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {execFileSync} from 'node:child_process';

const password = 'senha-de-teste-e2e';
const WIDTHS = [320, 360, 390, 430, 768, 1024, 1280, 1440];
const sql = command => execFileSync('docker', ['compose', '--env-file', '../.env', '-f', '../infra/compose.yml', 'exec', '-T', 'db', 'psql',
  '-U', 'postgres', '-d', 'mc_e2e', '-v', 'ON_ERROR_STOP=1', '-c', command]);
const shot = async (page, name, full = true) => { if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/eco-${name}.png`, fullPage: full}); };
const serious = async page => (await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact))
  .map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).join(', '));
const sideways = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

async function api(page, method, path, data) {
  const res = await page.request.fetch(`/api/v1/shop${path}`, {method, headers: {'Content-Type': 'application/json'}, data});
  expect(res.ok(), `${method} ${path}: ${res.status()} ${await res.text()}`).toBeTruthy();
  return res.status() === 204 ? null : res.json();
}
const login = (page, slug) => api(page, 'POST', '/auth/login', {email: `${slug}@exemplo.test`, password});

const SHOPS = {
  jornada1: {template: 'studio', colors: {primary: '#5B2A55', secondary: '#713453', accent: '#C58B68', background: '#FBF7FA'},
    settings: {displayName: 'Ateliê Ameixa', city: 'Recife', aboutText: 'Bolos feitos um a um, para a sua comemoração.', whatsapp: '(81) 91234-0001'}},
  jornada2: {template: 'gallery', colors: {primary: '#285B45', secondary: '#396852', accent: '#D6A455', background: '#F6FAF7'},
    settings: {displayName: 'Horta Doce Confeitaria Artesanal de Olinda e Região Metropolitana', city: 'Olinda', aboutText: 'Doces de fruta da estação.', whatsapp: '(81) 91234-0002'}},
};

// A menu with a product to build and one with nothing to choose, reviewed allergens, an agenda and the brand.
async function prepare(page, slug) {
  await login(page, slug);
  let {draft} = await api(page, 'GET', '/catalog');
  const doc = draft.document;
  for (const o of doc.productTypes.flatMap(t => t.attributes.flatMap(a => a.options))) {
    if (o.edible) Object.assign(o, {allergensReviewed: true, contains: ['leite'], mayContain: ['castanhas']});
  }
  doc.productTypes.push({id: 'docinhos', name: 'Docinhos sortidos', summary: 'Vendidos por quantidade.', active: true, position: 60, baseCents: 300,
    basePerKgCents: null, quantity: {min: 10, max: 200, step: 10}, groups: [], attributes: [], rules: []});
  ({draft} = await api(page, 'PUT', '/catalog', {revision: draft.revision, document: doc}));
  await api(page, 'POST', '/catalog/publish', {revision: draft.revision});
  const {template, colors, settings} = SHOPS[slug];
  await api(page, 'PUT', '/settings', settings);
  await api(page, 'PUT', '/schedule', {capacity: [20, 20, 20, 20, 20, 20, 20], windows: ['09:00-12:00'], horizonDays: 45, holdHours: 48});
  const view = await api(page, 'GET', '/branding');
  const config = {...view.draft.config, storefrontTemplate: template, shared: {colors}};
  config.identity.displayName = settings.displayName.slice(0, 40);
  const saved = await api(page, 'PUT', '/branding/draft', {revision: view.draft.revision, config});
  await api(page, 'POST', '/branding/publish', {revision: saved.draft.revision});
}

// A link in each shop for one phone, made verified and tied to one account, as the shops' bots would.
async function customer(page, phone, name) {
  const links = {};
  for (const slug of Object.keys(SHOPS)) {
    await login(page, slug);
    const made = new URL((await api(page, 'POST', '/links', {phone, name})).url);
    links[slug] = made.pathname + made.hash;
  }
  const digits = '+55' + phone.replace(/\D/g, '');
  sql(`INSERT INTO customer_account (phone, name) VALUES ('${digits}', '${name}') ON CONFLICT (phone) DO NOTHING`);
  sql(`UPDATE customer_link SET phone_verified = true, account_id = (SELECT id FROM customer_account WHERE phone = '${digits}') WHERE phone = '${digits}'`);
  sql(`INSERT INTO account_shop (account_id, tenant_id, link_id) SELECT account_id, tenant_id, id FROM customer_link WHERE phone = '${digits}' ON CONFLICT DO NOTHING`);
  await page.context().clearCookies();
  return links;
}

const radio = (page, name) => page.getByRole('radio', {name});
const step = (page, name) => page.locator('#steps').getByRole('button', {name});

// By a link the builder opens on the menu of the shop; from the shop page's button, on the product already chosen.
async function build(page, message) {
  const product = page.getByRole('button', {name: /^Bolo Confeitado/}), first = page.getByRole('heading', {name: 'Tamanho e formato'});
  await expect(product.or(first)).toBeVisible();
  if (await product.isVisible()) await product.click();
  await expect(page.getByRole('heading', {name: 'Tamanho e formato'})).toBeVisible();
  await radio(page, /^1 andar/).check();
  await page.locator('#weight-more').click();
  await page.locator('#weight-more').click();
  await radio(page, 'Redondo').check();
  for (const [kind, name] of [['radio', /Chocolate/], ['checkbox', /Brigadeiro/], ['radio', /Chantilly/], ['radio', /Liso/]]) {
    await step(page, /Montagem/).click();
    await page.getByRole(kind, {name}).check();
  }
  await step(page, /Data/).click();
  await page.locator('.day input:enabled').first().check();
  await radio(page, '09:00 às 12:00').check();
  await step(page, /Revisão/).click();
  await page.getByLabel('Frase no bolo (opcional)').fill(message);
  await page.getByRole('checkbox', {name: /Li o resumo/}).check();
}

// Sends and returns the protocol. A second press while the first is on its way must not make a second order.
async function send(page) {
  await page.getByRole('button', {name: 'Enviar pedido'}).dblclick();
  await expect(page.getByRole('heading', {name: 'Pedido enviado com sucesso!'})).toBeVisible();
  return (await page.locator('.protocol').textContent()).trim();
}

test.describe.configure({mode: 'serial'});

let problems;
const watch = page => {
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) problems.push(m.text()); });
};
test.beforeEach(({page}) => { problems = []; watch(page); });
test.afterEach(() => expect(problems).toEqual([]));

test('one customer, two shops: from the shop page to the accepted order and the personal space', async ({page, browser}) => {
  test.setTimeout(240_000);
  await page.addInitScript(() => localStorage.setItem('cake.renderer', 'svg'));
  for (const slug of Object.keys(SHOPS)) {
    await page.context().clearCookies();
    await prepare(page, slug);
  }
  await page.context().clearCookies();
  const links = await customer(page, '(81) 90000-4001', 'Dora');

  // Nobody is signed in: the page asks for the phone, and closing gives the focus back to the button.
  await page.route('**/api/v1/public/shops/jornada1', async route => {
    const res = await route.fetch();
    await route.fulfill({response: res, json: {...(await res.json()), online: true}});
  });
  await page.goto('/jornada1');
  await expect(page.locator('body')).toHaveAttribute('data-tpl', 'studio');
  const hero = page.locator('#hero-build');
  // The button is hidden until the products arrive; focus on a hidden one does nothing.
  await expect(hero).toBeVisible();
  await hero.focus();
  await page.keyboard.press('Enter');
  const choose = page.locator('#choose-list button');
  if (await choose.first().isVisible()) await choose.first().click();
  await expect(page.getByRole('heading', {name: /confirme o seu WhatsApp/})).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading', {name: /confirme o seu WhatsApp/})).toBeHidden();

  // With the link of the shop, the button of the shop page opens the builder there is.
  await page.goto(links.jornada1);
  await expect(page.getByRole('heading', {name: 'Faça seu pedido'})).toBeVisible();
  await page.goto('/jornada1');
  await page.locator('#hero-build').click();
  if (await choose.first().isVisible()) await choose.first().click();
  await expect(page).toHaveURL(/\/jornada1\/a/);
  await build(page, 'Parabéns, Dora');
  await shot(page, 'montador-revisao-390', false);
  expect(await serious(page)).toEqual([]);
  const first = await send(page);

  // The second shop, by its own link.
  await page.goto(links.jornada2);
  await build(page, 'Viva a primavera');
  const second = await send(page);

  // Each shop sees only its own, and accepts.
  const staff = await (await browser.newContext({viewport: {width: 1280, height: 900}})).newPage();
  watch(staff);
  for (const [slug, mine, other] of [['jornada1', first, second], ['jornada2', second, first]]) {
    await staff.context().clearCookies();
    await login(staff, slug);
    await staff.goto('/painel/pedidos');
    const order = staff.locator('fieldset.order', {hasText: mine});
    await expect(order).toHaveCount(1); // pressed twice, made once
    await expect(staff.locator('body')).not.toContainText(other);
    await order.getByRole('button', {name: 'Confirmar'}).click();
    await expect(order).toContainText('Confirmado');
  }
  expect((await api(staff, 'GET', '/orders')).orders.map(o => o.protocol)).toEqual([second]);

  // The personal space, entered by a link: one shop until the code.
  await page.goto('/conta#pedidos');
  await expect(page.locator('#orders .order-row')).toHaveCount(1);
  await expect(page.locator('#orders')).toContainText(second);
  await expect(page.locator('body')).not.toContainText(first);
  sql(`INSERT INTO phone_code (tenant_id, phone, code_hash, expires_at)
    SELECT id, '+5581900004001', sha256(convert_to(id || '|account|+5581900004001|654321', 'UTF8')), now() + interval '5 minutes'
    FROM tenant WHERE slug = 'jornada2'`);
  await page.route('**/api/v1/account/code', route => route.fulfill({json: {shop: 'jornada2', name: 'Horta Doce'}}));
  await page.getByRole('button', {name: 'Enviar código de confirmação'}).click();
  await page.getByLabel('Código de confirmação').fill('654321');
  await page.getByRole('button', {name: 'Confirmar'}).click();
  await expect(page.locator('#orders .order-row')).toHaveCount(2);
  await expect(page.locator('#orders')).toContainText('Confirmado');
  await expect(page.locator('#orders')).not.toContainText(/pago/i);

  // Every width: the shop pages, the builder and the space, without sideways scrolling.
  for (const width of WIDTHS) {
    await page.setViewportSize({width, height: width < 768 ? 740 : 900});
    for (const [name, path, ready] of [['vitrine1', '/jornada1', '#grid .sf-tile'], ['vitrine2', '/jornada2', '#grid .sf-tile'],
      ['montador', '/jornada2/a', '#home-title'], ['conta-visao', '/conta#visao', '#recent .order-row'], ['conta-pedidos', '/conta#pedidos', '#orders .order-row'],
      ['conta-lojas', '/conta#lojas', '#shops .shop'], ['conta-perfil', '/conta#perfil', '#name'], ['conta-seguranca', '/conta#seguranca', '#sessions li']]) {
      await page.goto(path);
      await expect(page.locator(ready).first()).toBeVisible();
      await page.evaluate(() => Promise.all([...document.images].filter(i => i.src).map(i => { i.loading = 'eager'; return i.decode().catch(() => {}); })));
      expect(await sideways(page), `${name} at ${width}px`).toBeLessThanOrEqual(0);
      await shot(page, `${name}-${width}`);
      if (width === 320 || width === 1440) expect(await serious(page), `${name} at ${width}px`).toEqual([]);
    }
  }

  // The link of the second shop no longer narrows what the code showed.
  await page.setViewportSize({width: 390, height: 844});

  // The second shop freezes: the shop page says so and offers nothing to build.
  await login(staff, 'jornada2');
  await api(staff, 'POST', '/lifecycle', {action: 'freeze'});
  const visitor = await (await browser.newContext({viewport: {width: 390, height: 844}})).newPage();
  watch(visitor);
  await visitor.goto('/jornada2');
  await expect(visitor.locator('.faixa-loja')).toContainText('não está recebendo encomendas');
  await expect(visitor.locator('#hero-build')).toBeHidden();
  await shot(visitor, 'loja-congelada-390', false);
  expect(await serious(visitor)).toEqual([]);

  // Deactivated: the page is gone, the order stays in the person's space and cannot be repeated.
  await api(staff, 'POST', '/lifecycle', {action: 'deactivate'});
  await visitor.reload();
  await expect(visitor.locator('#missing')).toBeVisible();
  await page.goto(`/conta#pedido/jornada2/${second}`);
  await expect(page.locator('#order')).toContainText('A loja não está recebendo pedidos por aqui.');
  await expect(page.getByRole('button', {name: 'Pedir de novo'})).toHaveCount(0);
  await expect(page.getByRole('link', {name: 'Ver a loja'})).toHaveCount(0);
  // A link in the text is the platform's colour, not the browser's blue.
  await expect(page.getByRole('link', {name: '← Todos os pedidos'})).not.toHaveCSS('color', 'rgb(0, 0, 238)');
  await shot(page, 'pedido-loja-desativada-390');
  await api(staff, 'POST', '/lifecycle', {action: 'resume'});
});

// A screen zoomed to 200% has half the CSS pixels: 1280x900 reads as 640x450, 768 as 384.
test('at 200% zoom, with reduced motion and by the keyboard', async ({browser}) => {
  test.setTimeout(120_000);
  for (const [width, height] of [[640, 450], [384, 500]]) {
    const context = await browser.newContext({viewport: {width, height}, deviceScaleFactor: 2, reducedMotion: 'reduce'});
    const page = await context.newPage();
    watch(page);
    await page.addInitScript(() => localStorage.setItem('cake.renderer', 'svg'));
    for (const path of ['/jornada1', '/jornada2', '/conta']) {
      await page.goto(path);
      await expect(page.locator(path === '/conta' ? '#login' : '#shop')).toBeVisible();
      expect(await sideways(page), `${path} at ${width}x${height}`).toBeLessThanOrEqual(0);
      await shot(page, `zoom200-${path.slice(1)}-${width}`, false);
      // No animation runs for who asked for none.
      expect(await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length), path).toBe(0);
    }
    // The keyboard reaches the skip link first, then moves on with a visible outline.
    await page.goto('/jornada1');
    await expect(page.locator('#shop')).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(page.locator('.skip')).toBeFocused();
    await expect(page.locator('.skip')).toBeInViewport();
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => {
        const s = getComputedStyle(document.activeElement);
        return document.activeElement !== document.body && (s.outlineStyle !== 'none' || s.boxShadow !== 'none');
      }), `focus ${i} at ${width}`).toBeTruthy();
    }
    await context.close();
  }
});
