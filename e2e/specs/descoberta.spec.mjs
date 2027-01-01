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
    MC_ADDR: '127.0.0.1:8094', MC_PUBLIC_URL: ON, MC_RUN_DIR: `${work}/run-busca`};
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
function png(width, height) {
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
  const line = Buffer.concat([Buffer.from([0]), Buffer.from(Array.from({length: width}, () => [190, 90, 70]).flat())]);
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
    await page.getByLabel('Cidade').fill('olinda');
    await page.getByRole('button', {name: 'Buscar'}).click();
    await expect(page.getByRole('link', {name: 'Confeitaria da Busca'})).toBeVisible();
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
