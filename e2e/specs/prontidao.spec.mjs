// Readiness round: the rights over one's own data (E-V2-08), "já tenho conta" inside a shop and the shop page in
// its hardest states (E-V2-13).
import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';

const password = 'senha-de-teste-e2e';
const TEMPLATES = ['classic', 'atelier', 'gallery', 'essential', 'studio'];
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const sql = command => execFileSync('docker', ['compose', '--env-file', '../.env', '-f', '../infra/compose.yml', 'exec', '-T', 'db', 'psql',
  '-U', 'postgres', '-d', 'mc_e2e', '-v', 'ON_ERROR_STOP=1', '-c', command]);
const sideways = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const serious = async page => (await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact))
  .map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).join(', '));

async function api(request, method, path, data) {
  const res = await request.fetch(`/api/v1/shop${path}`, {method, headers: {'Content-Type': 'application/json'}, data});
  expect(res.ok(), `${method} ${path}: ${res.status()} ${await res.text()}`).toBeTruthy();
  return res.status() === 204 ? null : res.json();
}
const login = (request, slug) => api(request, 'POST', '/auth/login', {email: `${slug}@exemplo.test`, password});

// A menu reviewed and on sale; shape changes the products before it is published.
async function stock(request, slug, shape = types => types) {
  await login(request, slug);
  let {draft} = await api(request, 'GET', '/catalog');
  const doc = draft.document;
  for (const o of doc.productTypes.flatMap(t => t.attributes.flatMap(a => a.options))) {
    if (o.edible) Object.assign(o, {allergensReviewed: true, contains: ['leite'], mayContain: []});
  }
  doc.productTypes = shape(doc.productTypes);
  ({draft} = await api(request, 'PUT', '/catalog', {revision: draft.revision, document: doc}));
  await api(request, 'POST', '/catalog/publish', {revision: draft.revision});
  await api(request, 'PUT', '/settings', {displayName: `Loja ${slug}`, city: 'Recife', whatsapp: '(81) 91234-5678'});
  await api(request, 'PUT', '/schedule', {capacity: [20, 20, 20, 20, 20, 20, 20], windows: ['09:00-12:00'], horizonDays: 45, holdHours: 48});
}
const link = async (request, slug, phone, name) => {
  await login(request, slug);
  const url = new URL((await api(request, 'POST', '/links', {phone, name})).url);
  return url.pathname + url.hash;
};
// A product with nothing to choose, which is added from the menu and goes to the cart.
const plain = (id, name, position) => ({id, name, summary: '', active: true, position, baseCents: 3000, basePerKgCents: null,
  quantity: {min: 1, max: 10, step: 1}, groups: [], attributes: [], rules: []});
const withSweet = types => [...types, plain('docinho', 'Docinho de festa', types.length)];

let problems;
test.beforeEach(async ({page}) => {
  problems = [];
  page.on('pageerror', e => problems.push(e.message));
  await page.addInitScript(() => localStorage.setItem('cake.renderer', 'svg'));
});
test.afterEach(() => expect(problems).toEqual([]));

test('"já tenho conta" keeps the cart of each shop and returns to the step; the account hands over its data', async ({page, request}) => {
  test.setTimeout(180_000);
  await page.setViewportSize({width: 320, height: 700});
  await stock(request, 'prontidao1', withSweet);
  await stock(request, 'prontidao2', withSweet);
  const one = await link(request, 'prontidao1', '(81) 90000-7101', 'Nina');
  const two = await link(request, 'prontidao2', '(81) 90000-7101', 'Nina');
  // The account with a password; the hash is bound to the id, so it takes that of a shop's user.
  sql(`INSERT INTO customer_account (id, phone, name, email, password_hash, email_verified_at)
    SELECT id, '+5581900007101', 'Nina', 'nina@exemplo.test', password_hash, now() FROM app_user WHERE email = 'prontidao1@exemplo.test'`);
  sql(`UPDATE customer_link SET phone_verified = true, account_id = (SELECT id FROM customer_account WHERE phone = '+5581900007101') WHERE phone = '+5581900007101'`);
  sql(`INSERT INTO account_shop (account_id, tenant_id, link_id) SELECT account_id, tenant_id, id FROM customer_link WHERE phone = '+5581900007101'`);

  const enter = async () => {
    await expect(page.getByRole('heading', {name: 'Entrar na minha conta'})).toBeVisible();
    await page.locator('#login-email').fill('nina@exemplo.test');
    await page.locator('#login-password').fill(password);
    await page.getByRole('button', {name: 'Entrar', exact: true}).click();
  };
  const menu = async () => {
    const back = page.locator('#to-menu');
    if (await back.isVisible()) await back.click();
    await expect(page.locator('#home-title')).toBeVisible();
  };
  const addSweet = async () => {
    await menu();
    await page.locator('#product-docinho').click();
    await page.getByRole('button', {name: /Adicionar/}).click();
  };

  // Shop one: a sweet in the cart. Shop two: nothing of it.
  await page.goto(one);
  await addSweet();
  await page.goto(two);
  await expect(page.locator('#home-panel')).toBeVisible();
  await expect(page.locator('#home-panel')).not.toContainText(/no pedido|no seu pedido/);

  // From the cart of shop one, signing in and back to the same cart.
  await page.goto(one);
  await menu();
  await page.getByRole('button', {name: 'Revisar e enviar'}).click();
  await expect(page.locator('#send')).toBeVisible();
  await page.getByRole('link', {name: /Já tenho conta/}).click();
  await expect(page).toHaveURL(/\/conta\?loja=prontidao1&entrar=1$/);
  await enter();
  await expect(page).toHaveURL(/\/prontidao1\/a$/);
  await expect(page.locator('#send')).toBeVisible();
  await expect(page.locator('#home-panel')).toContainText('Docinho de festa');
  // Who entered with a password is not asked again.
  await expect(page.locator('.have-account')).toHaveCount(1);
  await expect(page.locator('.have-account')).toBeHidden();

  // From the builder's review, with a link session again, back to the review.
  await page.context().clearCookies();
  await page.goto(one);
  await menu();
  await page.locator('#home-panel').getByRole('button', {name: /Bolo/}).first().click();
  await expect(page.locator('#steps')).toBeVisible();
  await page.locator('#steps').getByRole('button', {name: /Revisão/}).click();
  await page.getByRole('link', {name: /Já tenho conta/}).click();
  await enter();
  await expect(page).toHaveURL(/\/prontidao1\/a$/);
  await expect(page.getByRole('heading', {name: 'Revise e envie o pedido'})).toBeVisible();
  expect(await sideways(page)).toBeLessThanOrEqual(0);

  // Another shop's address with this session shows nothing of the session's shop, not even its orders.
  await page.goto('/prontidao2/a');
  await expect(page.locator('#shop')).toHaveText('Link indisponível');
  await expect(page.locator('body')).not.toContainText(/Loja prontidao1|Docinho de festa/);
  await expect(page.getByRole('link', {name: /Já tenho conta/})).toHaveAttribute('href', '/conta?loja=prontidao2');

  // The rights over the data: consents and a copy, for who entered with a password.
  await page.goto('/conta#privacidade');
  await expect(page.locator('#rights')).toBeVisible();
  await expect(page.locator('#rights-consents')).toContainText('Nenhuma autorização em vigor.');
  await page.locator('#export-password').fill('senha-que-nao-e');
  await page.getByRole('button', {name: 'Baixar meus dados'}).click();
  await expect(page.locator('#rights-message')).toContainText('A senha não confere.');
  await page.locator('#export-password').fill(password);
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', {name: 'Baixar meus dados'}).click()]);
  const copy = JSON.parse(readFileSync(await download.path(), 'utf8'));
  expect(copy.account.email).toBe('nina@exemplo.test');
  expect(copy.shops.map(s => s.slug).sort()).toEqual(['prontidao1', 'prontidao2']);
  expect(copy.notIncluded.length).toBeGreaterThan(0);
  expect(await sideways(page)).toBeLessThanOrEqual(0);
  expect(await serious(page)).toEqual([]);

  // By the link alone, the same page asks for the password instead.
  await page.context().clearCookies();
  await page.goto(one);
  await expect(page.locator('#home-panel')).toBeVisible();
  await page.goto('/conta#privacidade');
  await expect(page.locator('#visitor')).toBeVisible();
  await expect(page.locator('#rights')).toBeHidden();
  expect((await page.request.get('/api/v1/account/privacy')).status()).toBe(409);
});

test('five arrangements with a logo: a full menu, none, and a frozen shop, at 320 px', async ({page, request}) => {
  test.setTimeout(180_000);
  await page.setViewportSize({width: 320, height: 640});
  await stock(request, 'lotada', () => Array.from({length: 100}, (_, i) => plain(`item-${i}`, `Doce número ${String(i).padStart(3, '0')} com um nome comprido`, i)));
  const dress = async (slug, template) => {
    await login(request, slug);
    const logo = await request.post('/api/v1/shop/branding/assets?kind=logo', {headers: {'Content-Type': 'image/png'}, data: Buffer.from(PNG, 'base64')});
    const {assetId} = await logo.json();
    const view = await api(request, 'GET', '/branding');
    const config = {...view.draft.config, storefrontTemplate: template};
    config.identity = {...config.identity, displayName: `Loja ${slug}`, ...(assetId ? {logoAssetId: assetId} : {})};
    const saved = await api(request, 'PUT', '/branding/draft', {revision: view.draft.revision, config});
    await api(request, 'POST', '/branding/publish', {revision: saved.draft.revision});
    return assetId;
  };

  for (const template of TEMPLATES) {
    const logo = await dress('lotada', template);
    await page.goto('/lotada');
    await expect(page.locator('#grid .sf-tile').first()).toBeVisible();
    await expect(page.locator('#count')).toContainText('100 produtos');
    await expect(page.locator('#more')).toBeVisible(); // not all at once
    if (logo) await expect(page.locator('img[src*="/branding/assets/"]').first()).toBeVisible();
    expect(await sideways(page), `${template}, many`).toBeLessThanOrEqual(0);
    await page.locator('#search').fill('número 099');
    await expect(page.locator('#grid .sf-tile')).toHaveCount(1);

    await dress('vazia', template);
    await page.goto('/vazia');
    await expect(page.locator('#grid .sf-tile')).toHaveCount(0);
    await expect(page.locator('#hero-build')).toBeHidden();
    await expect(page.locator('#lead')).toBeVisible();
    expect(await sideways(page), `${template}, empty`).toBeLessThanOrEqual(0);
    expect(await serious(page), `${template}, empty`).toEqual([]);
  }

  // The menu of the link also takes them all without leaving the screen.
  const url = await link(request, 'lotada', '(81) 90000-7102', 'Rui');
  await page.goto(url);
  await expect(page.locator('#product-item-99')).toBeVisible();
  expect(await sideways(page)).toBeLessThanOrEqual(0);

  await login(request, 'lotada');
  await api(request, 'POST', '/lifecycle', {action: 'freeze'});
  await page.goto('/lotada');
  await expect(page.locator('.faixa-loja')).toContainText('não está recebendo encomendas');
  expect(await sideways(page)).toBeLessThanOrEqual(0);
  await page.goto(url);
  await page.reload();
  await expect(page.getByRole('status').first()).toBeVisible();
  expect(await sideways(page)).toBeLessThanOrEqual(0);
  await api(request, 'POST', '/lifecycle', {action: 'resume'});
});
