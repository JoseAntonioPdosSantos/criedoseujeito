// The search between shops, buying through an assistant and an approved change (decision 0067). All off by default:
// the first test shows the suite's own programs answer nothing of it; the other runs a second set with it on and
// walks from the owner's opt-in to the quote reviewed and a change approved, on a phone and on a wide screen.
import {test, expect} from './base.mjs';
import AxeBuilder from '@axe-core/playwright';
import {execFileSync, spawn} from 'node:child_process';
import {createHash, randomBytes} from 'node:crypto';
import {createServer} from 'node:http';
import {mkdirSync, openSync} from 'node:fs';
import {resolve} from 'node:path';
import {deflateSync, crc32} from 'node:zlib';
import {createAccount} from './account-helper.mjs';

const password = 'senha-de-teste-e2e';
const ON = 'http://127.0.0.1:8094';
const BACK = 'http://127.0.0.1:8093/callback';
const work = resolve('.server');
const sql = command => execFileSync('docker', ['compose', '--env-file', '../.env', '-f', '../infra/compose.yml', 'exec', '-T', 'db', 'psql',
  '-U', 'postgres', '-d', 'mc_e2e', '-v', 'ON_ERROR_STOP=1', '-tA', '-c', command]).toString().trim();

let programs = [];
let application;
let client;
test.beforeAll(async () => {
  mkdirSync(`${work}/run-busca`, {recursive: true});
  const env = {...process.env, MC_FEATURE_DISCOVER: 'on', MC_FEATURE_COMMERCE: 'on', MC_FEATURE_MCP: 'on', MC_FEATURE_MCP_WRITE: 'on',
    MC_FEATURE_PERSONAL: 'on', MC_ADDR: '127.0.0.1:8094', MC_PUBLIC_URL: ON, MC_RUN_DIR: `${work}/run-busca`};
  programs = ['usuario', 'loja', 'painel', 'admin', 'proxy'].map(name => {
    const log = openSync(`${work}/${name}-busca.log`, 'w');
    return spawn(`${work}/bin/${name}`, [], {env, stdio: ['ignore', log, log]});
  });
  application = createServer((_, res) => res.end('<!doctype html><title>Aplicativo</title><p>Conectado</p>'));
  await new Promise(done => application.listen(8093, '127.0.0.1', done));
  client = execFileSync(`${work}/bin/ferramentas`, ['mcp-client', 'add', '-name', 'Assistente da busca', '-redirect', 'http://127.0.0.1/callback'])
    .toString().trim().split(' ').pop();
  sql(`INSERT INTO account_identity (user_id, email_verified_at) SELECT id, now() FROM app_user WHERE email = 'busca@exemplo.test'
    ON CONFLICT (user_id) DO UPDATE SET email_verified_at = now()`);
  await expect.poll(async () => (await fetch(`${ON}/readyz`).catch(() => null))?.status, {timeout: 20_000}).toBe(204);
});
// Only what this spec started.
test.afterAll(() => {
  for (const p of programs) p.kill();
  application?.close();
});

async function checked(page, what) {
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/busca-${what.replace(/ /g, '-')}.png`, fullPage: true});
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, `horizontal overflow: ${what}`).toBeLessThanOrEqual(0);
  const results = await new AxeBuilder({page}).analyze();
  expect(results.violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).join(', ')), what).toEqual([]);
}

// A plain picture, made here so the suite carries no file.
function png(width, height, colour = [190, 90, 70]) {
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length);
    body.copy(out, 4);
    out.writeUInt32BE(crc32(body), body.length + 4);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width);
  head.writeUInt32BE(height, 4);
  head.set([8, 2, 0, 0, 0], 8);
  const line = Buffer.concat([Buffer.from([0]), Buffer.from(Array.from({length: width}, () => colour).flat())]);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head),
    chunk('IDAT', deflateSync(Buffer.concat(Array(height).fill(line)))), chunk('IEND', Buffer.alloc(0))]);
}

const rpc = async (path, token, name, args) => (await (await fetch(`${ON}${path}`, {
  method: 'POST',
  headers: {'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'Mcp-Protocol-Version': '2025-11-25',
    ...(token && {Authorization: `Bearer ${token}`})},
  body: JSON.stringify({jsonrpc: '2.0', id: 1, method: 'tools/call', params: {name, arguments: args}}),
})).json()).result.structuredContent;

// The smallest choice of everything a product asks for.
const choose = product => ({produto: product.id, quantidade: 1, andares: 1, escolhas: product.attributes
  .filter(a => a.required || a.min > 0).filter(a => a.options?.length)
  .map(a => ({atributo: a.id, andar: 0, opcoes: a.options.slice(0, Math.max(a.min || 1, 1)).map(o => ({id: o.id}))}))});

// The path of a link the shop sends to a customer, on the programs with the search on.
async function customerLink(api, phone) {
  const res = await api.post(`${ON}/api/v1/shop/links`, {data: {phone, name: 'Cliente da Vitrine'}});
  expect(res.ok(), await res.text()).toBeTruthy();
  const url = new URL((await res.json()).url);
  return ON + url.pathname + url.hash;
}

test('off by default: nothing answers', async ({request}) => {
  for (const path of ['/encontre', '/api/v1/public/discover?cidade=x', '/encontre/cotacao/x.y', '/painel/descoberta']) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
  expect((await request.post('/mcp/commerce', {data: {}})).status()).toBe(404);
});

test('opt in, be found, review a quote and approve a change', async ({page, browser}) => {
  test.setTimeout(120_000);
  const api = page.context().request;
  expect((await api.post(`${ON}/api/v1/shop/auth/login`, {data: {email: 'busca@exemplo.test', password}})).ok()).toBeTruthy();
  const catalog = await (await api.get(`${ON}/api/v1/shop/catalog`)).json();
  const document = catalog.draft.document;
  for (const t of document.productTypes) for (const a of t.attributes) for (const o of a.options) if (o.edible) o.allergensReviewed = true;
  const saved = await api.put(`${ON}/api/v1/shop/catalog`, {data: {revision: catalog.draft.revision, document}});
  expect(saved.ok(), await saved.text()).toBeTruthy();
  const published = await api.post(`${ON}/api/v1/shop/catalog/publish`, {data: {revision: (await saved.json()).draft.revision}});
  expect(published.ok(), await published.text()).toBeTruthy();
  expect((await api.put(`${ON}/api/v1/shop/schedule`, {data: {capacity: [9, 9, 9, 9, 9, 9, 9], windows: ['09:00-12:00'], horizonDays: 30, holdHours: 48}})).ok()).toBeTruthy();
  const first = document.productTypes.find(t => t.active).id;
  expect((await api.put(`${ON}/api/v1/shop/products/${first}/photo`, {data: png(320, 240), headers: {'Content-Type': 'image/png'}})).status()).toBe(204);
  sql(`UPDATE product_image SET state = 'published' WHERE tenant_id = (SELECT id FROM tenant WHERE slug = 'busca')`);
  sql(`UPDATE store_profile SET city = 'Olinda', address_state = 'PE', address_district = 'Carmo' WHERE tenant_id = (SELECT id FROM tenant WHERE slug = 'busca')`);

  for (const [size, viewport] of [['telefone', {width: 390, height: 844}], ['tela larga', {width: 1280, height: 800}]]) {
    await page.setViewportSize(viewport);
    await page.goto(`${ON}/painel/descoberta`);
    await page.getByLabel('Retirada').check();
    await checked(page, `adesao ${size}`);
    await page.getByRole('button', {name: /Aderir à busca|Salvar/}).click();
    await expect(page.getByText('Aparece na busca')).toBeVisible();
    await page.goto(`${ON}/encontre`);
    await page.locator('.onde > summary').click();
    await page.getByLabel('Cidade').fill('olinda');
    await page.getByRole('button', {name: 'Ver nesta região'}).click();
    await expect(page.getByRole('link', {name: 'Confeitaria da Busca', exact: true}).first()).toBeVisible();
    await checked(page, `busca ${size}`);
  }

  const shop = (await rpc('/mcp/commerce', null, 'commerce_buscar_lojas', {cidade: 'Olinda'})).data.resultados[0].loja.loja;
  const products = (await rpc('/mcp/commerce', null, 'commerce_ver_produtos', {loja: shop})).data.produtos;
  let item, day, link;
  const from = new Date(Date.now() + 14 * 86_400_000).toISOString().slice(0, 10);
  for (const p of products) {
    const options = await rpc('/mcp/commerce', null, 'commerce_obter_opcoes_personalizacao', {loja: shop, produto: p.produto});
    const tried = await rpc('/mcp/commerce', null, 'commerce_simular_pedido', {loja: shop, itens: [choose(options.data.produto)], data: from});
    if (tried.status === 'ok' && tried.data.simulacao.completo && tried.data.simulacao.data_disponivel) {
      item = choose(options.data.produto);
      day = from;
      break;
    }
  }
  expect(item, 'a product whose required choices are enough').toBeTruthy();
  link = await rpc('/mcp/commerce', null, 'commerce_gerar_link_de_confirmacao', {loja: shop, itens: [item], data: day, chave: 'e2e-pedido-0001'});
  expect(link.status, JSON.stringify(link.error)).toBe('ok');
  // The visitor of a link is someone else: a browser with no session of the shop.
  for (const [size, viewport] of [['telefone', {width: 390, height: 844}], ['tela larga', {width: 1280, height: 800}]]) {
    const visitor = await browser.newContext({viewport});
    const review = await visitor.newPage();
    await review.goto(link.data.endereco);
    await expect(review.getByRole('heading', {name: 'Revise antes de pedir'})).toBeVisible();
    await checked(review, `cotacao ${size}`);
    await review.getByRole('link', {name: 'Continuar na loja'}).click();
    await expect(review).toHaveURL(`${ON}/busca`);
    const kept = await review.evaluate(() => sessionStorage.getItem('extras.v2:busca'));
    expect(JSON.parse(kept).lines[0].productId).toBe(item.produto);
    // Identifying in another tab, as with the link that arrives by message: the cart goes along, once.
    const other = await visitor.newPage();
    await other.goto(await customerLink(api, '(81) 90000-7701'));
    await expect(other.getByRole('button', {name: 'Revisar e enviar'})).toBeVisible();
    expect(await other.evaluate(() => localStorage.getItem('mc_cotacao:busca'))).toBeNull();
    await review.goto(`${ON}/encontre/cotacao/lj_X.nada`);
    await expect(review.getByRole('heading', {name: 'Este link não vale mais'})).toBeVisible();
    await checked(review, `cotacao vencida ${size}`);
    await visitor.close();
  }

  const verifier = randomBytes(32).toString('base64url');
  const query = new URLSearchParams({response_type: 'code', client_id: client, redirect_uri: BACK, scope: 'schedule:read schedule:write',
    resource: `${ON}/mcp/business`, code_challenge_method: 'S256', code_challenge: createHash('sha256').update(verifier).digest('base64url')});
  await page.setViewportSize({width: 390, height: 844});
  await page.goto(`${ON}/oauth/authorize?${query}`);
  await expect(page.getByRole('checkbox', {name: /fechar e reabrir datas/})).not.toBeChecked();
  await page.getByRole('checkbox', {name: /fechar e reabrir datas/}).check();
  await checked(page, 'autorizar mudancas');
  await page.getByLabel('Confirme sua senha').fill(password);
  await page.getByRole('button', {name: 'Autorizar'}).click();
  await page.waitForURL(url => url.href.startsWith(BACK));
  const token = await (await fetch(`${ON}/oauth/token`, {method: 'POST', body: new URLSearchParams({grant_type: 'authorization_code',
    code: new URL(page.url()).searchParams.get('code'), client_id: client, redirect_uri: BACK, code_verifier: verifier, resource: `${ON}/mcp/business`})})).json();
  const prepared = await rpc('/mcp/business', token.access_token, 'business_fechar_data', {data: day, aberta: false});
  for (const [size, viewport] of [['tela larga', {width: 1280, height: 800}], ['telefone', {width: 390, height: 844}]]) {
    await page.setViewportSize(viewport);
    await page.goto(prepared.data.aprovar_em);
    await expect(page.getByRole('heading', {name: 'Aprovar mudança'})).toBeVisible();
    await checked(page, `aprovar ${size}`);
  }
  await page.getByLabel('Confirme sua senha').fill(password);
  await page.getByRole('button', {name: 'Aprovar'}).click();
  await expect(page.getByText('Aprovada.')).toBeVisible();
  const done = await rpc('/mcp/business', token.access_token, 'business_executar_acao', {acao: prepared.data.acao, chave: 'e2e-chave-0001'});
  expect(done.status, JSON.stringify(done.error)).toBe('ok');

  await page.goto(`${ON}/painel/descoberta`);
  await page.getByRole('button', {name: 'Sair da busca'}).click();
  await expect(page.getByText('Fora da busca')).toBeVisible();
});

// A shop of the window, ready and opted in, with two headings and photos of made-up colours.
async function windowShop(browser, slug, district, colour, headings) {
  const owner = await browser.newContext();
  const api = owner.request;
  expect((await api.post(`${ON}/api/v1/shop/auth/login`, {data: {email: `${slug}@exemplo.test`, password}})).ok()).toBeTruthy();
  const catalog = await (await api.get(`${ON}/api/v1/shop/catalog`)).json();
  const doc = catalog.draft.document;
  for (const t of doc.productTypes) for (const a of t.attributes) for (const o of a.options) if (o.edible) o.allergensReviewed = true;
  // The fictitious menu offers one cake: a second product, with nothing to choose and a fixed price, is added.
  const cake = doc.productTypes.find(t => t.active);
  cake.category = headings[0];
  doc.productTypes.push({id: 'caixa', name: 'Caixa de Doces', summary: 'Doces sortidos para presentear.', active: true, position: 99,
    category: headings[1], baseCents: 4800, basePerKgCents: null, quantity: {min: 1, max: 20, step: 1}, attributes: []});
  const active = [cake, doc.productTypes.at(-1)];
  const saved = await api.put(`${ON}/api/v1/shop/catalog`, {data: {revision: catalog.draft.revision, document: doc}});
  expect(saved.ok(), await saved.text()).toBeTruthy();
  expect((await api.post(`${ON}/api/v1/shop/catalog/publish`, {data: {revision: (await saved.json()).draft.revision}})).ok()).toBeTruthy();
  expect((await api.put(`${ON}/api/v1/shop/schedule`, {data: {capacity: [9, 9, 9, 9, 9, 9, 9], windows: ['09:00-12:00'], horizonDays: 30, holdHours: 48}})).ok()).toBeTruthy();
  // Without a number the shop's page takes no order at all.
  const settings = await api.put(`${ON}/api/v1/shop/settings`, {data: {displayName: `Loja ${slug}`, city: 'Garanhuns', whatsapp: '(81) 91234-5678'}});
  expect(settings.ok(), await settings.text()).toBeTruthy();
  for (const [i, t] of active.entries()) {
    const photo = await api.put(`${ON}/api/v1/shop/products/${t.id}/photo`,
      {data: png(400, 320, colour.map(c => Math.max(0, c - i * 18))), headers: {'Content-Type': 'image/png'}});
    expect(photo.status(), await photo.text()).toBe(204);
  }
  sql(`UPDATE product_image SET state = 'published' WHERE tenant_id = (SELECT id FROM tenant WHERE slug = '${slug}')`);
  sql(`UPDATE store_profile SET city = 'Garanhuns', address_state = 'PE', address_district = '${district}' WHERE tenant_id = (SELECT id FROM tenant WHERE slug = '${slug}')`);
  const joined = await api.put(`${ON}/api/v1/shop/discovery`,
    {data: {optedIn: true, pickup: true, delivery: false, radiusKm: 0, latitude: null, longitude: null, ibgeCode: ''}});
  expect((await joined.json()).status.state).toBe('ELIGIBLE');
  return owner;
}

// The shop's WhatsApp as if connected, as the tests of the shop's page do: no number exists here.
const online = context => context.route(/\/api\/v1\/public\/shops\/vitrine\d$/, async route => {
  const res = await route.fetch();
  await route.fulfill({response: res, json: {...(await res.json()), online: true}});
});

// Axe, no sideways scroll and targets a finger hits.
async function usable(page, what) {
  await checked(page, what);
  const small = await page.locator('.btn:visible, .fav:visible, .abas a, .categorias-nav a, .acao, .onde > summary, .busca input[type=search]')
    .evaluateAll(all => all.filter(e => e.getBoundingClientRect().height && e.getBoundingClientRect().height < 43.5).map(e => e.outerHTML.slice(0, 80)));
  expect(small, `small targets: ${what}`).toEqual([]);
}

const shot = async (page, name, fullPage = true) => {
  if (!process.env.VITRINE_SHOTS) return;
  // Pictures below the fold are asked for only when scrolled to.
  await page.evaluate(() => Promise.all([...document.images].map(i => { i.loading = 'eager'; return i.decode().catch(() => {}); })));
  await page.screenshot({path: `${process.env.VITRINE_SHOTS}/${name}.png`, fullPage});
};

test('the central shop window: sizes, keyboard, favorites and the way to the shop', async ({browser}) => {
  test.setTimeout(180_000);
  const owner = await windowShop(browser, 'vitrine1', 'Centro', [190, 90, 70], ['Bolos', 'Presentes']);
  await windowShop(browser, 'vitrine2', 'Boa Vista', [90, 120, 150], ['Bolos', 'Doces']);
  const find = `${ON}/encontre?cidade=Garanhuns`;

  for (const [size, viewport] of [['320', {width: 320, height: 640}], ['390', {width: 390, height: 844}], ['768', {width: 768, height: 900}], ['1280', {width: 1280, height: 800}], ['1920', {width: 1920, height: 1000}]]) {
    const context = await browser.newContext({viewport});
    const page = await context.newPage();
    await page.goto(`${ON}/encontre`);
    await expect(page.getByRole('heading', {level: 1, name: /do seu jeito/})).toBeVisible();
    await expect(page.locator('.cartao').first()).toBeVisible();
    await usable(page, `vitrine ${size}`);
    await shot(page, `inicio-${size}`, size !== '1920');
    await page.getByRole('link', {name: 'Lojas', exact: true}).click();
    await expect(page.getByRole('link', {name: /Ver vitrine de Loja vitrine1/})).toBeVisible();
    await usable(page, `vitrine lojas ${size}`);
    await shot(page, `lojas-${size}`);
    await page.goto(find);
    const toggle = page.getByRole('button', {name: 'Filtros', exact: true});
    if (viewport.width < 768) {
      await expect(page.getByLabel('Como receber')).toBeHidden();
      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    } else await expect(toggle).toBeHidden();
    await expect(page.getByLabel('Como receber')).toBeVisible();
    await page.getByText('Evitar alergênicos').click();
    await usable(page, `vitrine filtros ${size}`);
    await shot(page, `filtros-${size}`);
    await page.goto(`${ON}/encontre?texto=nada+disso`);
    await expect(page.getByRole('heading', {name: 'Nenhum produto encontrado'})).toBeVisible();
    await usable(page, `vitrine vazia ${size}`);
    await context.close();
  }

  // Keyboard only: skip to the results, choose the region, search and filter by category.
  const keys = await browser.newContext({viewport: {width: 1280, height: 800}});
  const typed = await keys.newPage();
  await typed.goto(`${ON}/encontre`);
  await typed.keyboard.press('Tab');
  await expect(typed.getByRole('link', {name: 'Ir para os resultados'})).toBeFocused();
  await typed.keyboard.press('Enter');
  await expect(typed.locator('#resultados')).toBeFocused();
  await typed.locator('.onde > summary').focus();
  await typed.keyboard.press('Enter');
  await typed.keyboard.press('Tab');
  await expect(typed.getByLabel('Cidade')).toBeFocused();
  await typed.keyboard.type('garanhuns');
  await typed.keyboard.press('Enter');
  await expect(typed).toHaveURL(/cidade=garanhuns/);
  const category = typed.getByRole('navigation', {name: 'Categorias'}).getByRole('link', {name: 'Doces'});
  await category.focus();
  await typed.keyboard.press('Enter');
  await expect(typed.getByRole('heading', {level: 1, name: 'Doces'})).toBeVisible();
  await expect(typed).toHaveURL(/cidade=garanhuns.*categoria=Doces|categoria=Doces.*cidade=garanhuns/);
  await keys.close();

  // Without script the page still searches, filters and leads to the shop.
  const plain = await browser.newContext({javaScriptEnabled: false, viewport: {width: 390, height: 844}});
  const bare = await plain.newPage();
  await bare.goto(find);
  await bare.getByLabel('Como receber').selectOption('retirada');
  await bare.getByRole('button', {name: 'Aplicar filtros'}).click();
  await expect(bare).toHaveURL(/modalidade=retirada/);
  await expect(bare.locator('.cartao').first()).toBeVisible();
  await expect(bare.locator('.fav').first()).toBeHidden();
  await plain.close();

  // Favorites: anyone searches; saving asks for the account that already exists.
  const person = await browser.newContext({viewport: {width: 390, height: 844}});
  const search = await person.newPage();
  await search.goto(find);
  const heart = search.locator('.cartao .fav').first();
  const wanted = await heart.evaluate(b => ({slug: b.dataset.slug, product: b.dataset.produto}));
  await heart.click();
  await expect(search.getByRole('link', {name: 'Entrar na conta'})).toBeVisible();
  await expect(heart).toHaveAttribute('aria-pressed', 'false');
  await usable(search, 'vitrine favorito sem conta');
  const shopOwner = await browser.newContext();
  expect((await shopOwner.request.post(`${ON}/api/v1/shop/auth/login`, {data: {email: `${wanted.slug}@exemplo.test`, password}})).ok()).toBeTruthy();
  const link = await customerLink(shopOwner.request, '(81) 90000-7702');
  // The shop's WhatsApp stands as it does in the other specs: the link is of a phone the person showed to hold.
  sql(`INSERT INTO customer_account (phone, name) VALUES ('+5581900007702', 'Cliente da Vitrine')`);
  sql(`UPDATE customer_link SET phone_verified = true, account_id = (SELECT id FROM customer_account WHERE phone = '+5581900007702') WHERE phone = '+5581900007702'`);
  sql(`INSERT INTO account_shop (account_id, tenant_id, link_id) SELECT account_id, tenant_id, id FROM customer_link WHERE phone = '+5581900007702'`);
  const tab = await person.newPage();
  const opened = tab.waitForResponse(r => r.url().endsWith('/api/v1/public/sessions'));
  await tab.goto(link);
  expect((await opened).ok()).toBeTruthy();
  await createAccount(tab, {shop: wanted.slug, phone: '+5581900007702', email: 'vitrine@cliente.test'});
  await heart.click();
  await expect(search.getByRole('link', {name: 'Abrir favoritos'})).toBeVisible();
  await tab.goto(`${ON}/conta#favoritos`);
  await tab.getByRole('button', {name: 'Autorizar: Guardar meu espaço'}).click();
  await expect(tab.getByText('Autorizado por você.')).toBeVisible();
  await heart.click();
  await expect(heart).toHaveAttribute('aria-pressed', 'true');
  await usable(search, 'vitrine favorito salvo');
  await shot(search, 'favorito-390', false);
  await search.reload();
  await expect(heart).toHaveAttribute('aria-pressed', 'true');
  await tab.reload();
  await expect(tab.getByRole('link', {name: /Ver .* na loja/})).toHaveAttribute('href', `/${wanted.slug}?produto=${wanted.product}`);
  await heart.click();
  await expect(heart).toHaveAttribute('aria-pressed', 'false');

  await person.close();

  // With the shop's session in this browser, the choice opens in the shop's own configurator.
  const known = await browser.newContext({viewport: {width: 390, height: 844}});
  const inside = await known.newPage();
  const entered = inside.waitForResponse(r => r.url().endsWith('/api/v1/public/sessions'));
  await inside.goto(await customerLink(shopOwner.request, '(81) 90000-7704'));
  expect((await entered).ok()).toBeTruthy();
  await online(known);
  await inside.goto(find);
  await inside.locator(`.cta[href="/${wanted.slug}?produto=${wanted.product}"]`).click();
  await expect(inside).toHaveURL(`${ON}/${wanted.slug}/a`);
  await expect(inside.locator('#app:visible, #home:visible').first()).toBeVisible();
  await usable(inside, 'configurador vindo da vitrine');
  await shot(inside, 'configurador-390', false);
  await inside.goBack();
  await inside.goBack();
  await expect(inside).toHaveURL(find);
  await known.close();

  // Without one, the shop's page opens and the choice waits for the link, opened in another tab.
  const later = await browser.newContext({viewport: {width: 390, height: 844}});
  await online(later);
  const first = await later.newPage();
  await first.goto(find);
  const chosen = await first.locator('.cartao .fav').first().evaluate(b => ({slug: b.dataset.slug, product: b.dataset.produto}));
  await first.locator('.cartao .cta').first().click();
  await expect(first).toHaveURL(`${ON}/${chosen.slug}`);
  // The shop's own way in, asking for the phone.
  await expect(first.locator('#verify')).toBeVisible();
  await expect.poll(() => first.evaluate(s => localStorage.getItem(`mc_escolha:${s}`), chosen.slug)).toContain(chosen.product);
  expect((await shopOwner.request.post(`${ON}/api/v1/shop/auth/login`, {data: {email: `${chosen.slug}@exemplo.test`, password}})).ok()).toBeTruthy();
  const second = await later.newPage();
  await second.goto(await customerLink(shopOwner.request, '(81) 90000-7703'));
  await expect(second.locator('#app')).toBeVisible();
  expect(await second.evaluate(s => localStorage.getItem(`mc_escolha:${s}`), chosen.slug)).toBeNull();
  await later.close();
  await shopOwner.close();

  // Leaving the search is seen at once.
  expect((await owner.request.put(`${ON}/api/v1/shop/discovery`,
    {data: {optedIn: false, pickup: true, delivery: false, radiusKm: 0, latitude: null, longitude: null, ibgeCode: ''}})).ok()).toBeTruthy();
  const gone = await browser.newPage();
  await gone.goto(find);
  await expect(gone.locator('.cartao').first()).toBeVisible();
  expect(await gone.content()).not.toContain('/vitrine1');
  await gone.close();
});
