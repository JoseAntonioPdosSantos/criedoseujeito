// The templates of the shop page (decision 0056): chosen in "Aparência e marca" with a draft and a preview,
// four arrangements of the same page, the builder offered only where there is one.
import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const password = 'senha-de-teste-e2e';
const TEMPLATES = ['atelier', 'gallery', 'essential', 'studio'];
const serious = async page => (await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact))
  .map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).join(', '));
const sideways = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const shot = async (page, name, full = true) => { if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/${name}.png`, fullPage: full}); };

async function api(request, method, path, data, ok = true) {
  const res = await request.fetch(`/api/v1/shop${path}`, {method, headers: {'Content-Type': 'application/json'}, data});
  if (ok) expect(res.ok(), `${method} ${path}: ${res.status()} ${await res.text()}`).toBeTruthy();
  return res.status() === 204 ? null : res.json();
}
const login = (request, slug) => api(request, 'POST', '/auth/login', {email: `${slug}@exemplo.test`, password});

// Made-up pictures, drawn here: flat shapes, so no photograph of anyone's is in the tests.
async function picture(browser, hue) {
  const page = await browser.newPage({viewport: {width: 800, height: 600}});
  await page.setContent(`<body style="margin:0;background:hsl(${hue} 45% 82%)"><svg width="800" height="600">
    <ellipse cx="400" cy="470" rx="260" ry="40" fill="hsl(${hue} 30% 62%)"/><rect x="220" y="230" width="360" height="240" rx="30" fill="hsl(${hue} 50% 45%)"/>
    <circle cx="400" cy="200" r="70" fill="hsl(${(hue + 60) % 360} 60% 55%)"/></svg></body>`);
  const buffer = await page.screenshot({type: 'jpeg', quality: 80});
  await page.close();
  return buffer;
}

// A menu of the shop's own: every product on, with a heading and a picture.
async function stock(browser, request, slug, settings, shape) {
  await login(request, slug);
  let {draft} = await api(request, 'GET', '/catalog');
  const doc = draft.document;
  for (const o of doc.productTypes.flatMap(t => t.attributes.flatMap(a => a.options))) {
    if (o.edible) Object.assign(o, {allergensReviewed: true, contains: ['leite'], mayContain: []});
  }
  doc.productTypes = shape(doc.productTypes);
  ({draft} = await api(request, 'PUT', '/catalog', {revision: draft.revision, document: doc}));
  await api(request, 'POST', '/catalog/publish', {revision: draft.revision});
  for (const [i, t] of doc.productTypes.entries()) {
    const res = await request.put(`/api/v1/shop/products/${t.id}/photo`, {headers: {'Content-Type': 'image/jpeg'}, data: await picture(browser, (i * 67 + 10) % 360)});
    expect(res.ok()).toBeTruthy();
  }
  const cat = await api(request, 'GET', '/catalog');
  await api(request, 'POST', '/catalog/publish', {revision: cat.draft.revision});
  await api(request, 'PUT', '/settings', settings);
  await api(request, 'PUT', '/schedule', {capacity: [20, 20, 20, 20, 20, 20, 20], windows: ['09:00-12:00'], horizonDays: 45, holdHours: 48});
}

const copies = (from, list) => list.map(([id, name, category, extra], i) => ({...structuredClone(from), id, name, category, position: i, active: true,
  featured: i < 3, summary: 'Feito sob encomenda, do seu jeito.', baseCents: 4500 + i * 900, ...extra}));

const BAKERY = {displayName: 'Ateliê Moldes', city: 'Recife', aboutText: 'Encomendas feitas uma a uma, para a sua comemoração.', whatsapp: '(81) 91234-5678'};
const JEWELS = {displayName: 'Fio & Conta', city: 'Olinda', aboutText: 'Peças artesanais de contas, montadas à mão.', whatsapp: '(81) 98888-1234'};

const publish = async (request, template, colors = {primary: '', secondary: '', accent: '', background: ''}) => {
  const view = await api(request, 'GET', '/branding');
  const config = {...view.draft.config, storefrontTemplate: template, shared: {colors}};
  config.identity.displayName ||= 'Ateliê Moldes';
  const saved = await api(request, 'PUT', '/branding/draft', {revision: view.draft.revision, config});
  await api(request, 'POST', '/branding/publish', {revision: saved.draft.revision});
};

test.describe.configure({mode: 'serial'});

test.beforeAll(async ({browser}) => {
  test.setTimeout(180_000);
  const context = await browser.newContext({baseURL: 'http://127.0.0.1:8099'});
  const drawn = t => t.attributes.some(a => a.visual === 'sponge' || a.visual === 'frosting');
  // A product with nothing to choose: no drawing, so it never opens in the builder.
  const simple = t => ({id: t.id, name: t.name, summary: '', active: true, position: 0, baseCents: 3000, basePerKgCents: null,
    quantity: {min: 1, max: 10, step: 1}, groups: [], attributes: [], rules: []});
  await stock(browser, context.request, 'moldes', BAKERY, types => {
    const cake = types.find(drawn);
    return [...copies(cake, [['festa', 'Bolo de festa', 'Bolos', {drawing: 'cake'}]]),
      ...copies(simple(cake), [['docinhos', 'Docinhos sortidos', 'Doces'], ['trufas', 'Trufas artesanais', 'Doces'], ['torta', 'Torta de limão', 'Sobremesas'],
        ['pudim', 'Pudim de leite', 'Sobremesas'], ['presente', 'Caixa presente com um nome bastante longo para testar a quebra de linha', '']])];
  });
  await context.clearCookies();
  await stock(browser, context.request, 'joias', JEWELS, types =>
    copies(simple(types[0]), [['colar', 'Colar de contas', 'Colares'], ['pulseira', 'Pulseira trançada', 'Pulseiras'], ['brinco', 'Brincos de argola', 'Brincos'], ['anel', 'Anel de fio', '']]));
  await context.close();
});

let problems;
test.beforeEach(async ({page}) => {
  problems = [];
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) problems.push(m.text()); });
});
test.afterEach(async ({page}) => {
  await page.unrouteAll({behavior: 'ignoreErrors'}); // a request still on its way is not the test's business
  expect(problems).toEqual([]);
});

// The shop's WhatsApp is off on the test server; this answers as if it were on.
const online = async (page, slug) => page.route(url => url.pathname === `/api/v1/public/shops/${slug}`, async route => {
  const res = await route.fetch();
  await route.fulfill({response: res, json: {...(await res.json()), online: true}});
});

test('the shop chooses a template as a draft, sees it on computer and phone, and publishes', async ({page, browser}) => {
  await login(page.request, 'moldes');
  const visitor = await (await browser.newContext()).newPage();
  await visitor.goto('/moldes');
  await expect(visitor.locator('body')).toHaveAttribute('data-tpl', 'atelier'); // a new shop

  await page.setViewportSize({width: 1280, height: 900});
  await page.goto('/painel/aparencia');
  const cards = page.locator('#tpl-pick .tpl-card');
  await expect(cards).toHaveCount(5);
  await expect(page.locator('#tpl-atelier')).toBeChecked();
  await expect(cards.filter({hasText: 'Atelier'})).toContainText('Publicado');
  await expect(cards.filter({hasText: 'Gallery'}).locator('img').first()).toBeAttached(); // the shop's own pictures
  await page.locator('#name').fill('Ateliê Moldes');
  await page.locator('#tpl-gallery').check();
  await expect(cards.filter({hasText: 'Gallery'})).toContainText('No rascunho');
  await expect(page.locator('#state')).toHaveText('Alterações não salvas');

  // Discarding goes back without touching the shop.
  await page.getByRole('button', {name: 'Descartar alterações'}).click();
  await expect(page.locator('#tpl-atelier')).toBeChecked();
  await page.locator('#name').fill('Ateliê Moldes');
  await page.locator('#tpl-gallery').check();
  await page.getByRole('button', {name: 'Salvar rascunho'}).click();
  await expect(page.locator('#message')).toContainText('Rascunho salvo');
  await shot(page, 'painel-aparencia');
  expect(await serious(page)).toEqual([]);

  // The preview is the real page with the draft, in a frame that cannot send forms or open windows.
  await page.getByRole('button', {name: 'Ver prévia do modelo Studio'}).click();
  const frame = page.frameLocator('#sp-frame');
  await expect(frame.locator('body')).toHaveAttribute('data-tpl', 'studio');
  await expect(frame.locator('#preview-note')).toContainText('nada é publicado');
  await expect(frame.locator('#name')).toHaveText('Ateliê Moldes');
  await expect(frame.locator('#owner')).toBeHidden();
  await expect(page.locator('#sp-frame')).toHaveAttribute('sandbox', 'allow-scripts allow-same-origin');
  const writes = [];
  page.on('request', r => { if (r.method() !== 'GET') writes.push(`${r.method()} ${r.url()}`); });
  await frame.locator('#grid .sf-go').first().click();
  await expect(frame.locator('#preview-note')).toContainText('nada é pedido nem enviado');
  await expect(frame.locator('#verify')).toBeHidden();
  await shot(page, 'painel-previa-computador', false);
  await page.getByRole('button', {name: 'Celular', exact: true}).click();
  await expect(page.locator('#sp-frame')).toHaveCSS('width', '390px');
  await shot(page, 'painel-previa-celular', false);
  await page.locator('#sp-close').click();
  expect(writes).toEqual([]);

  await visitor.reload();
  await expect(visitor.locator('body')).toHaveAttribute('data-tpl', 'atelier'); // still a draft
  await page.getByRole('button', {name: 'Publicar', exact: true}).click();
  await page.getByRole('button', {name: 'Confirmar: publicar para os clientes'}).click();
  await expect(page.locator('#message')).toContainText('Publicado');
  await visitor.reload();
  await expect(visitor.locator('body')).toHaveAttribute('data-tpl', 'gallery');

  // On a phone the panel still fits.
  await page.setViewportSize({width: 320, height: 700});
  await page.reload();
  await expect(cards).toHaveCount(5);
  expect(await sideways(page)).toBeLessThanOrEqual(0);
  await shot(page, 'painel-aparencia-320');
  await visitor.context().close();
});

const PALETTES = {
  atelier: {primary: '#6B3A2A', secondary: '#8A5A44', accent: '#C58B68', background: '#FFFBF6'},
  gallery: {primary: '', secondary: '', accent: '', background: ''},
  essential: {primary: '#285B45', secondary: '#396852', accent: '#D6A455', background: '#F6FAF7'},
  studio: {primary: '#5B2A55', secondary: '#713453', accent: '#C58B68', background: '#FBF7FA'},
  classic: {primary: '', secondary: '', accent: '', background: ''},
};

for (const template of [...TEMPLATES, 'classic']) {
  test(`${template}: the same page, its own arrangement, from 320 to 1440 px`, async ({page, request}) => {
    test.setTimeout(120_000);
    await login(request, 'moldes');
    await publish(request, template, PALETTES[template]);
    await online(page, 'moldes');
    for (const [width, height] of [[320, 640], [390, 844], [768, 1000], [1024, 800], [1440, 900]]) {
      await page.setViewportSize({width, height});
      await page.goto('/moldes');
      await expect(page.locator('body')).toHaveAttribute('data-tpl', template);
      await expect(page.locator('#grid .sf-tile')).toHaveCount(6);
      await expect(page.locator('#mosaic .sf-tile-f')).toHaveCount(3);
      expect(await sideways(page), `horizontal overflow at ${width}px`).toBeLessThanOrEqual(0);
      const build = page.locator('#hero-build');
      if (template === 'classic') await expect(page.locator('#hero-actions')).toBeHidden();
      else await expect(build).toHaveText('Montar meu bolo');
      await expect(page.locator('#hero-art img')).toHaveCount(['atelier', 'gallery', 'studio'].includes(template) ? 1 : 0);
      if (width === 390 || width === 1440) {
        await page.evaluate(async () => { for (const i of document.images) i.loading = 'eager'; await Promise.all([...document.images].filter(i => i.src).map(i => i.decode().catch(() => {}))); });
        await shot(page, `vitrine-${template}-${width}`);
      }
      const small = await page.evaluate(() => [...document.querySelectorAll('button, a[href], select, input')]
        .filter(e => e.offsetParent !== null && !e.classList.contains('skip'))
        .map(e => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width > 0 && r.height < 43.5)
        .map(([e, r]) => `${e.tagName} ${e.id || e.textContent.trim().slice(0, 20)} ${Math.round(r.height)}`));
      expect(small, `small targets at ${width}px`).toEqual([]);
    }
    expect(await serious(page)).toEqual([]);

    // Everything the page did before is still there.
    await expect(page.locator('#account')).toHaveAttribute('href', '/conta?loja=moldes');
    await expect(page.getByRole('button', {name: 'Meus pedidos'}).first()).toBeAttached();
    await expect(page.getByRole('button', {name: 'Avaliar a loja'})).toBeVisible();
    await expect(page.getByRole('button', {name: 'Denunciar esta loja'})).toBeVisible();
    await expect(page.locator('#whatsapp')).toBeVisible();
    await page.getByRole('button', {name: /^Doces/}).click();
    await expect(page).toHaveURL(/categoria=Doces/);
    await expect(page.locator('#count')).toHaveText('2 produtos');
    if (template !== 'classic') await expect(page.locator('#hero-art')).toBeHidden(); // the results come first
    await page.goBack();
    await expect(page.locator('#count')).toHaveText('6 produtos');
    await page.locator('#search').fill('limao');
    await expect(page.locator('#grid .sf-tile h3')).toHaveText(['Torta de limão']);
    await page.goto('/moldes?ordem=nome');
    await expect(page.locator('#grid .sf-tile h3').first()).toHaveText('Bolo de festa');
    await expect(page.getByRole('button', {name: 'Filtros'})).toBeVisible();

    // The builder is the one there was: without a session the page asks for the phone first.
    await page.goto('/moldes');
    if (template !== 'classic') {
      await page.locator('#hero-build').click();
      await expect(page.getByRole('heading', {name: /confirme o seu WhatsApp/})).toBeVisible();
    }
  });
}

test('with a session the button opens the existing builder, and the way back keeps the filter', async ({page, request}) => {
  await login(request, 'moldes');
  await publish(request, 'studio');
  const link = await api(request, 'POST', '/links', {phone: '(81) 90000-0077', name: 'Cliente dos Modelos'});
  const url = new URL(link.url);
  await online(page, 'moldes');
  await page.goto(url.pathname + url.hash);
  await expect(page.locator('#home-title')).toBeVisible();
  await expect(page.getByRole('link', {name: '← Voltar à vitrine'})).toHaveCount(0); // not from the shop page
  await page.goto('/moldes?categoria=Bolos');
  await page.locator('#hero-build').click();
  await expect(page).toHaveURL(/\/moldes\/a/);
  await expect(page.locator('#app')).toBeVisible();
  await expect(page.locator('#cake')).toBeAttached();
  await page.getByRole('link', {name: '← Voltar à vitrine'}).click();
  await expect(page).toHaveURL(/\/moldes\?categoria=Bolos$/);
  await expect(page.locator('#grid .sf-tile')).toHaveCount(1);
});

test('with several products to build the page asks which, and without photos it draws none', async ({page}) => {
  await page.route(url => url.pathname === '/api/v1/public/shops/moldes', async route => {
    const res = await route.fetch();
    const shop = await res.json();
    delete shop.heroPhotoUrl;
    shop.template = 'atelier';
    shop.online = true;
    shop.builders = [{id: 'festa', name: 'Bolo de festa', cake: true}, {id: 'outro', name: 'Arranjo de mesa'}];
    await route.fulfill({response: res, json: shop});
  });
  await page.goto('/moldes');
  await expect(page.locator('#hero-build')).toHaveText('Começar minha criação'); // not every one is a cake
  await expect(page.locator('#hero-art')).toBeHidden();
  await page.locator('#hero-build').click();
  await expect(page.locator('#choose-list button')).toHaveText(['Bolo de festa', 'Arranjo de mesa']);
  expect(await serious(page)).toEqual([]);
  await page.locator('#choose-list').getByRole('button', {name: 'Arranjo de mesa'}).click();
  await expect(page.getByRole('heading', {name: /confirme o seu WhatsApp/})).toBeVisible();
});

test('a shop of another niche reads nothing about cakes, and offers its catalogue', async ({page, request}) => {
  await login(request, 'joias');
  await online(page, 'joias');
  for (const template of TEMPLATES) {
    await publish(request, template);
    for (const [width, height] of [[320, 640], [1440, 900]]) {
      await page.setViewportSize({width, height});
      await page.goto('/joias');
      await expect(page.locator('body')).toHaveAttribute('data-tpl', template);
      await expect(page.locator('#grid .sf-tile')).toHaveCount(4);
      await expect(page.locator('#hero-build')).toBeHidden();
      await expect(page.locator('#hero-browse')).toHaveText('Explorar catálogo');
      expect(await page.locator('body').innerText()).not.toMatch(/bolo|confeit/i);
      expect(await sideways(page), `${template} at ${width}px`).toBeLessThanOrEqual(0);
    }
    await shot(page, `vitrine-joias-${template}`, false);
  }
  await page.locator('#hero-browse').click();
  await expect(page.locator('#cat-title')).toBeInViewport();
  expect(await serious(page)).toEqual([]);
});
